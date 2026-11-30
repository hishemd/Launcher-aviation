package com.hishemd.avi1launcher.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import java.util.concurrent.TimeUnit

data class MetarData(
    val icao: String,
    val raw: String,
    val fltCat: String,
    val windDir: Int?,
    val windSpd: Int?,
    val visibility: String?,
    val tempC: Double?,
    val dewC: Double?,
    val altimInHg: Double?,
    val clouds: String,
    val wx: String,
    val obsTime: String?,
    val ageMin: Long?
)

object MetarRepository {
    private val client = OkHttpClient.Builder()
        .connectTimeout(12, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    private var cache: Pair<String, Pair<Long, MetarData?>>? = null
    private const val CACHE_MS = 5 * 60 * 1000L

    suspend fun fetch(icao: String): Result<MetarData> = withContext(Dispatchers.IO) {
        val id = icao.trim().uppercase()
        if (id.length !in 3..4) return@withContext Result.failure(IllegalArgumentException("Invalid ICAO"))

        cache?.let { (cIcao, pair) ->
            if (cIcao == id && System.currentTimeMillis() - pair.first < CACHE_MS && pair.second != null) {
                return@withContext Result.success(pair.second!!)
            }
        }

        try {
            val url =
                "https://aviationweather.gov/api/data/metar?ids=$id&format=json"
            val req = Request.Builder().url(url).header("User-Agent", "FlightDeck/2.0").get().build()
            client.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) {
                    return@withContext Result.failure(Exception("HTTP ${resp.code}"))
                }
                val body = resp.body?.string().orEmpty()
                val arr = JSONArray(body)
                if (arr.length() == 0) {
                    return@withContext Result.failure(Exception("No METAR for $id"))
                }
                val o = arr.getJSONObject(0)
                val cloudsArr = o.optJSONArray("clouds")
                val cloudStr = buildString {
                    if (cloudsArr != null && cloudsArr.length() > 0) {
                        for (i in 0 until cloudsArr.length()) {
                            val c = cloudsArr.getJSONObject(i)
                            if (i > 0) append(" ")
                            append(c.optString("cover", ""))
                            val base = c.optInt("base", -1)
                            if (base > 0) append(String.format("%03d", base / 100))
                        }
                    } else {
                        append(o.optString("clouds", "CLR").ifBlank { "CLR" })
                    }
                }
                val obsEpoch = o.optLong("obsTime", 0L)
                val age = if (obsEpoch > 0) (System.currentTimeMillis() / 1000 - obsEpoch) / 60 else null
                val data = MetarData(
                    icao = o.optString("icaoId", id),
                    raw = o.optString("rawOb", ""),
                    fltCat = o.optString("fltCat", "VFR").ifBlank { "VFR" },
                    windDir = o.optInt("wdir").takeIf { o.has("wdir") && !o.isNull("wdir") },
                    windSpd = o.optInt("wspd").takeIf { o.has("wspd") && !o.isNull("wspd") },
                    visibility = o.opt("visib")?.toString(),
                    tempC = o.optDouble("temp").takeIf { o.has("temp") && !o.isNull("temp") },
                    dewC = o.optDouble("dewp").takeIf { o.has("dewp") && !o.isNull("dewp") },
                    altimInHg = o.optDouble("altim").takeIf { o.has("altim") && !o.isNull("altim") },
                    clouds = cloudStr,
                    wx = o.optString("wxString", "").ifBlank { "—" },
                    obsTime = o.optString("reportTime", null),
                    ageMin = age
                )
                cache = id to (System.currentTimeMillis() to data)
                Result.success(data)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
