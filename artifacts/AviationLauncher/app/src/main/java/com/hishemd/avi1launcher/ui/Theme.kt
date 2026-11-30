package com.hishemd.avi1launcher.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Void = Color(0xFF0A0C10)
val Panel = Color(0xFF141820)
val Bezel = Color(0xFF1E2430)
val Edge = Color(0xFF2A3344)
val Amber = Color(0xFFF5A623)
val Sky = Color(0xFF2A6FBF)
val Ground = Color(0xFF8B5A2B)
val Ink = Color(0xFFE8ECF0)
val Dim = Color(0xFF8A93A3)
val Vfr = Color(0xFF2ECC71)
val Mvfr = Color(0xFF3498DB)
val Ifr = Color(0xFFE74C3C)
val Lifr = Color(0xFF9B59B6)

private val scheme = darkColorScheme(
    primary = Amber,
    onPrimary = Void,
    background = Void,
    onBackground = Ink,
    surface = Panel,
    onSurface = Ink
)

@Composable
fun FlightDeckTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = scheme, content = content)
}

fun catColor(cat: String): Color = when (cat.uppercase()) {
    "VFR" -> Vfr
    "MVFR" -> Mvfr
    "IFR" -> Ifr
    "LIFR" -> Lifr
    else -> Dim
}
