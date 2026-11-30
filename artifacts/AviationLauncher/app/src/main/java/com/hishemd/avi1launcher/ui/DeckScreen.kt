package com.hishemd.avi1launcher.ui

import android.graphics.drawable.Drawable
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.drawable.toBitmap
import com.hishemd.avi1launcher.data.MetarData
import com.hishemd.avi1launcher.sensors.ShipState
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

@Composable
fun DeckScreen(
    ship: ShipState,
    icao: String,
    onIcaoChange: (String) -> Unit,
    metar: MetarData?,
    metarError: String?,
    metarLoading: Boolean,
    onFetchMetar: () -> Unit,
    fuelPct: Float,
    onFuelChange: (Float) -> Unit,
    panel: String?,
    onPanel: (String?) -> Unit,
    onArmSensors: () -> Unit,
    onCage: () -> Unit,
    onSlew: (Float, Float) -> Unit,
    onLaunchApp: (String) -> Unit,
    onDial: () -> Unit,
    onMap: () -> Unit,
    onSms: () -> Unit,
    onSettings: () -> Unit,
    installedApps: List<Triple<String, String, Drawable>>
) {
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) {
        while (true) {
            now = System.currentTimeMillis()
            delay(1000)
        }
    }
    val zulu = remember(now) {
        SimpleDateFormat("HH:mm:ss", Locale.US).apply { timeZone = TimeZone.getTimeZone("UTC") }.format(Date(now))
    }
    val local = remember(now) {
        SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date(now))
    }

    Box(
        Modifier
            .fillMaxSize()
            .background(Void)
    ) {
        Column(Modifier.fillMaxSize()) {
            // Top strip: clocks + lamps + fuel
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(Panel)
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                ClockBlock("ZULU", zulu)
                Spacer(Modifier.width(10.dp))
                ClockBlock("LCL", local)
                Spacer(Modifier.weight(1f))
                Lamp("SENS", if (ship.sensorsArmed) Vfr else Dim)
                Spacer(Modifier.width(6.dp))
                Lamp("DEMO", if (ship.usingDemo) Amber else Dim)
                Spacer(Modifier.width(6.dp))
                Lamp("BAT", if (ship.batteryPct in 0..20) Ifr else if (ship.batteryPct >= 0) Vfr else Dim)
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (ship.batteryPct >= 0) "${ship.batteryPct}%" else "—",
                    color = Ink,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    text = "FUEL ${fuelPct.toInt()}%",
                    color = Amber,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.clickable { onPanel("fuel") }
                )
            }

            // Weather strip
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(Bezel)
                    .clickable { onPanel("wx") }
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                val cat = metar?.fltCat ?: "—"
                Box(
                    Modifier
                        .background(catColor(cat), RoundedCornerShape(4.dp))
                        .padding(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text(cat, color = Void, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.width(8.dp))
                Text(
                    metar?.icao ?: icao,
                    color = Amber,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    when {
                        metarLoading -> "LOADING…"
                        metarError != null -> metarError
                        metar != null -> {
                            val w = buildString {
                                if (metar.windDir != null && metar.windSpd != null)
                                    append("%03d/%02dKT ".format(metar.windDir, metar.windSpd))
                                metar.visibility?.let { append("${it}SM ") }
                                if (metar.tempC != null) append("%.0f/%.0f°C ".format(metar.tempC, metar.dewC ?: metar.tempC))
                                metar.altimInHg?.let { append("Q%.0f ".format(it)) }
                                append(metar.clouds)
                            }
                            w.trim()
                        }
                        else -> "TAP FOR METAR"
                    },
                    color = Ink,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
            }

            // PFD + side controls
            Box(
                Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(8.dp)
            ) {
                PfdCanvas(
                    pitch = ship.pitch,
                    roll = ship.roll,
                    heading = ship.heading,
                    speedKt = ship.groundSpeedKt,
                    altFt = ship.altitudeFt,
                    onSlew = onSlew,
                    modifier = Modifier.fillMaxSize()
                )

                // Overlay buttons
                Column(
                    Modifier
                        .align(Alignment.TopStart)
                        .padding(4.dp)
                ) {
                    SmallBtn(if (ship.sensorsArmed) "ARMED" else "ENABLE GYRO", onArmSensors)
                    Spacer(Modifier.height(6.dp))
                    SmallBtn("CAGE", onCage)
                }
                Text(
                    "HDG %03.0f  P %+04.1f  R %+05.1f".format(ship.heading, ship.pitch, ship.roll),
                    color = Dim,
                    fontSize = 10.sp,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = 4.dp)
                )
            }

            // Dock
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(Panel)
                    .padding(8.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                DockKey("CALL", onDial)
                DockKey("MAP", onMap)
                DockKey("MSG", onSms)
                DockKey("WX") { onPanel("wx") }
                DockKey("APPS") { onPanel("apps") }
                DockKey("MENU", onSettings)
            }
        }

        // Panels
        when (panel) {
            "wx" -> WeatherPanel(
                icao = icao,
                onIcaoChange = onIcaoChange,
                metar = metar,
                loading = metarLoading,
                error = metarError,
                onFetch = onFetchMetar,
                onClose = { onPanel(null) }
            )
            "apps" -> AppsPanel(
                apps = installedApps,
                onLaunch = onLaunchApp,
                onClose = { onPanel(null) }
            )
            "fuel" -> FuelPanel(
                fuelPct = fuelPct,
                onFuelChange = onFuelChange,
                onClose = { onPanel(null) }
            )
        }
    }
}

@Composable
private fun ClockBlock(label: String, value: String) {
    Column {
        Text(label, color = Dim, fontSize = 9.sp, fontFamily = FontFamily.Monospace)
        Text(value, color = Amber, fontSize = 14.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun Lamp(label: String, color: Color) {
    Box(
        Modifier
            .background(color.copy(alpha = 0.25f), RoundedCornerShape(3.dp))
            .border(1.dp, color, RoundedCornerShape(3.dp))
            .padding(horizontal = 6.dp, vertical = 2.dp)
    ) {
        Text(label, color = color, fontSize = 9.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun SmallBtn(text: String, onClick: () -> Unit) {
    Box(
        Modifier
            .background(Bezel, RoundedCornerShape(4.dp))
            .border(1.dp, Edge, RoundedCornerShape(4.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 5.dp)
    ) {
        Text(text, color = Amber, fontSize = 10.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun DockKey(label: String, onClick: () -> Unit) {
    Box(
        Modifier
            .width(52.dp)
            .height(40.dp)
            .background(Bezel, RoundedCornerShape(6.dp))
            .border(1.dp, Edge, RoundedCornerShape(6.dp))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(label, color = Ink, fontSize = 11.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun SheetScaffold(title: String, onClose: () -> Unit, content: @Composable () -> Unit) {
    Box(
        Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.55f))
            .clickable(onClick = onClose)
    ) {
        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .fillMaxHeight(0.72f)
                .background(Panel, RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp))
                .clickable(enabled = false) {}
                .padding(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(title, color = Amber, fontSize = 16.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                Text("CLOSE", color = Dim, fontSize = 12.sp, modifier = Modifier.clickable(onClick = onClose))
            }
            Spacer(Modifier.height(12.dp))
            content()
        }
    }
}

@Composable
private fun WeatherPanel(
    icao: String,
    onIcaoChange: (String) -> Unit,
    metar: MetarData?,
    loading: Boolean,
    error: String?,
    onFetch: () -> Unit,
    onClose: () -> Unit
) {
    SheetScaffold("METAR / WEATHER", onClose) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            BasicTextField(
                value = icao,
                onValueChange = onIcaoChange,
                singleLine = true,
                textStyle = TextStyle(color = Amber, fontSize = 18.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold),
                cursorBrush = SolidColor(Amber),
                keyboardOptions = KeyboardOptions(
                    capitalization = KeyboardCapitalization.Characters,
                    imeAction = ImeAction.Go
                ),
                keyboardActions = KeyboardActions(onGo = { onFetch() }),
                modifier = Modifier
                    .weight(1f)
                    .background(Bezel, RoundedCornerShape(6.dp))
                    .border(1.dp, Edge, RoundedCornerShape(6.dp))
                    .padding(12.dp)
            )
            Spacer(Modifier.width(8.dp))
            Box(
                Modifier
                    .background(Amber, RoundedCornerShape(6.dp))
                    .clickable(onClick = onFetch)
                    .padding(horizontal = 14.dp, vertical = 12.dp)
            ) {
                Text(if (loading) "…" else "FETCH", color = Void, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            }
        }
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("OEJN", "OERK", "HECA", "EGLL", "KJFK").forEach { code ->
                Box(
                    Modifier
                        .background(Bezel, RoundedCornerShape(4.dp))
                        .clickable { onIcaoChange(code); onFetch() }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                ) {
                    Text(code, color = Ink, fontSize = 12.sp, fontFamily = FontFamily.Monospace)
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        if (error != null) {
            Text(error, color = Ifr, fontSize = 13.sp)
        }
        metar?.let { m ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .background(catColor(m.fltCat), RoundedCornerShape(4.dp))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(m.fltCat, color = Void, fontWeight = FontWeight.Bold)
                }
                Spacer(Modifier.width(10.dp))
                Text(m.icao, color = Amber, fontSize = 18.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
                Spacer(Modifier.weight(1f))
                m.ageMin?.let {
                    Text("${it}m ago", color = Dim, fontSize = 12.sp, fontFamily = FontFamily.Monospace)
                }
            }
            Spacer(Modifier.height(10.dp))
            LazyColumn {
                item {
                    MetarRow("WIND", if (m.windDir != null) "%03d° / %d kt".format(m.windDir, m.windSpd ?: 0) else "—")
                    MetarRow("VIS", m.visibility?.let { "$it SM" } ?: "—")
                    MetarRow("TEMP/DEW", if (m.tempC != null) "%.1f / %.1f °C".format(m.tempC, m.dewC ?: 0.0) else "—")
                    MetarRow("ALTIM", m.altimInHg?.let { "%.0f hPa".format(it) } ?: "—")
                    MetarRow("CLOUDS", m.clouds)
                    MetarRow("WX", m.wx)
                    Spacer(Modifier.height(8.dp))
                    Text("RAW", color = Dim, fontSize = 10.sp)
                    Text(m.raw, color = Ink, fontSize = 12.sp, fontFamily = FontFamily.Monospace)
                }
            }
        }
    }
}

@Composable
private fun MetarRow(k: String, v: String) {
    Row(Modifier.padding(vertical = 3.dp)) {
        Text(k, color = Dim, fontSize = 12.sp, modifier = Modifier.width(72.dp), fontFamily = FontFamily.Monospace)
        Text(v, color = Ink, fontSize = 13.sp, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun AppsPanel(
    apps: List<Triple<String, String, Drawable>>,
    onLaunch: (String) -> Unit,
    onClose: () -> Unit
) {
    SheetScaffold("APPLICATIONS", onClose) {
        LazyVerticalGrid(columns = GridCells.Fixed(4), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(apps, key = { it.first + it.second }) { (pkg, label, icon) ->
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .clickable { onLaunch(pkg); onClose() }
                        .padding(4.dp)
                ) {
                    val bmp = remember(pkg) {
                        runCatching { icon.toBitmap(96, 96).asImageBitmap() }.getOrNull()
                    }
                    if (bmp != null) {
                        androidx.compose.foundation.Image(
                            bitmap = bmp,
                            contentDescription = label,
                            modifier = Modifier.size(48.dp)
                        )
                    } else {
                        Box(Modifier.size(48.dp).background(Bezel, RoundedCornerShape(10.dp)))
                    }
                    Text(
                        label,
                        color = Ink,
                        fontSize = 10.sp,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.width(64.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun FuelPanel(fuelPct: Float, onFuelChange: (Float) -> Unit, onClose: () -> Unit) {
    SheetScaffold("FUEL", onClose) {
        Text("${fuelPct.toInt()}%", color = Amber, fontSize = 36.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
        Spacer(Modifier.height(12.dp))
        Slider(
            value = fuelPct,
            onValueChange = onFuelChange,
            valueRange = 0f..100f,
            colors = SliderDefaults.colors(thumbColor = Amber, activeTrackColor = Amber, inactiveTrackColor = Edge)
        )
        Text("Simulated fuel quantity (visual only)", color = Dim, fontSize = 12.sp)
    }
}
