package com.hishemd.avi1launcher

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import com.hishemd.avi1launcher.data.MetarData
import com.hishemd.avi1launcher.data.MetarRepository
import com.hishemd.avi1launcher.sensors.ShipSensors
import com.hishemd.avi1launcher.ui.DeckScreen
import com.hishemd.avi1launcher.ui.FlightDeckTheme
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private lateinit var ship: ShipSensors

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        if (result.values.any { it }) {
            ship.arm()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ship = ShipSensors(this)

        setContent {
            FlightDeckTheme {
                val shipState by ship.state.collectAsState()
                var icao by remember { mutableStateOf("OEJN") }
                var metar by remember { mutableStateOf<MetarData?>(null) }
                var metarError by remember { mutableStateOf<String?>(null) }
                var metarLoading by remember { mutableStateOf(false) }
                var fuelPct by remember { mutableFloatStateOf(78f) }
                var panel by remember { mutableStateOf<String?>(null) }
                val scope = rememberCoroutineScope()

                fun loadMetar(code: String) {
                    scope.launch {
                        metarLoading = true
                        metarError = null
                        MetarRepository.fetch(code)
                            .onSuccess { metar = it; icao = it.icao }
                            .onFailure { metarError = it.message ?: "METAR failed" }
                        metarLoading = false
                    }
                }

                LaunchedEffect(Unit) {
                    loadMetar(icao)
                    while (isActive) {
                        ship.tickDemo()
                        delay(32)
                    }
                }

                DisposableEffect(Unit) {
                    onDispose { ship.release() }
                }

                DeckScreen(
                    ship = shipState,
                    icao = icao,
                    onIcaoChange = { icao = it.uppercase().take(4) },
                    metar = metar,
                    metarError = metarError,
                    metarLoading = metarLoading,
                    onFetchMetar = { loadMetar(icao) },
                    fuelPct = fuelPct,
                    onFuelChange = { fuelPct = it },
                    panel = panel,
                    onPanel = { panel = it },
                    onArmSensors = {
                        val need = arrayOf(
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION
                        )
                        val missing = need.filter {
                            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
                        }
                        if (missing.isEmpty()) ship.arm() else permissionLauncher.launch(need)
                    },
                    onCage = { ship.cage() },
                    onSlew = { dp, dr -> ship.applySlew(dp, dr) },
                    onLaunchApp = { pkg ->
                        packageManager.getLaunchIntentForPackage(pkg)?.let {
                            it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            startActivity(it)
                        }
                    },
                    onDial = {
                        startActivity(Intent(Intent.ACTION_DIAL).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                    },
                    onMap = {
                        startActivity(
                            Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        )
                    },
                    onSms = {
                        startActivity(
                            Intent(Intent.ACTION_VIEW, Uri.parse("sms:")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        )
                    },
                    onSettings = {
                        startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                    },
                    installedApps = remember {
                        packageManager.queryIntentActivities(
                            Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),
                            PackageManager.MATCH_ALL
                        ).map {
                            Triple(
                                it.activityInfo.packageName,
                                it.loadLabel(packageManager).toString(),
                                it.loadIcon(packageManager)
                            )
                        }.sortedBy { it.second.lowercase() }
                    }
                )
            }
        }
    }

    override fun onDestroy() {
        if (::ship.isInitialized) ship.release()
        super.onDestroy()
    }
}
