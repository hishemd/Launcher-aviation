package com.hishemd.avi1launcher.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

@Composable
fun PfdCanvas(
    pitch: Float,
    roll: Float,
    heading: Float,
    speedKt: Float,
    altFt: Float,
    onSlew: (dPitch: Float, dRoll: Float) -> Unit,
    modifier: Modifier = Modifier
) {
    Canvas(
        modifier = modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectDragGestures { change, drag ->
                    change.consume()
                    val dPitch = -drag.y / size.height * 40f
                    val dRoll = drag.x / size.width * 50f
                    onSlew(dPitch, dRoll)
                }
            }
    ) {
        val w = size.width
        val h = size.height
        val cx = w / 2f
        val cy = h / 2f
        val r = min(w, h) * 0.42f

        // Bezel
        drawCircle(color = Bezel, radius = r + 12.dp.toPx(), center = Offset(cx, cy))
        drawCircle(color = Edge, radius = r + 4.dp.toPx(), center = Offset(cx, cy), style = Stroke(3.dp.toPx()))

        clipRect(cx - r, cy - r, cx + r, cy + r) {
            withTransform({
                rotate(degrees = -roll, pivot = Offset(cx, cy))
                val pitchPx = pitch / 25f * r
                translate(left = 0f, top = pitchPx)
            }) {
                // Sky / ground
                drawRect(Sky, topLeft = Offset(cx - r * 2, cy - r * 4), size = Size(r * 4, r * 4))
                drawRect(Ground, topLeft = Offset(cx - r * 2, cy), size = Size(r * 4, r * 4))
                // Horizon line
                drawLine(Amber, Offset(cx - r * 2, cy), Offset(cx + r * 2, cy), strokeWidth = 3.dp.toPx())

                // Pitch ladder
                for (p in -20..20 step 5) {
                    if (p == 0) continue
                    val y = cy - (p / 25f) * r
                    val half = if (p % 10 == 0) r * 0.22f else r * 0.12f
                    drawLine(Ink.copy(alpha = 0.85f), Offset(cx - half, y), Offset(cx + half, y), 2.dp.toPx())
                    if (p % 10 == 0) {
                        drawContext.canvas.nativeCanvas.apply {
                            val paint = android.graphics.Paint().apply {
                                color = android.graphics.Color.WHITE
                                textSize = 11.dp.toPx()
                                isAntiAlias = true
                            }
                            drawText("$p", cx - half - 18.dp.toPx(), y + 4.dp.toPx(), paint)
                            drawText("$p", cx + half + 6.dp.toPx(), y + 4.dp.toPx(), paint)
                        }
                    }
                }
            }
        }

        // Bank ticks
        for (a in listOf(-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60)) {
            val rad = Math.toRadians((a - 90).toDouble())
            val outer = r + 2.dp.toPx()
            val inner = if (a % 30 == 0) outer - 12.dp.toPx() else outer - 7.dp.toPx()
            val ox = cx + cos(rad).toFloat() * outer
            val oy = cy + sin(rad).toFloat() * outer
            val ix = cx + cos(rad).toFloat() * inner
            val iy = cy + sin(rad).toFloat() * inner
            drawLine(Amber.copy(alpha = 0.9f), Offset(ix, iy), Offset(ox, oy), 2.dp.toPx())
        }
        // Bank pointer
        run {
            val rad = Math.toRadians((-roll - 90).toDouble())
            val tip = r - 4.dp.toPx()
            val path = Path().apply {
                moveTo(cx + cos(rad).toFloat() * tip, cy + sin(rad).toFloat() * tip)
                val left = Math.toRadians((-roll - 90 - 8).toDouble())
                val right = Math.toRadians((-roll - 90 + 8).toDouble())
                lineTo(cx + cos(left).toFloat() * (tip - 14.dp.toPx()), cy + sin(left).toFloat() * (tip - 14.dp.toPx()))
                lineTo(cx + cos(right).toFloat() * (tip - 14.dp.toPx()), cy + sin(right).toFloat() * (tip - 14.dp.toPx()))
                close()
            }
            drawPath(path, Amber)
        }

        // Aircraft symbol (fixed)
        val wing = r * 0.28f
        drawLine(Amber, Offset(cx - wing, cy), Offset(cx - 8.dp.toPx(), cy), 3.dp.toPx(), StrokeCap.Round)
        drawLine(Amber, Offset(cx + 8.dp.toPx(), cy), Offset(cx + wing, cy), 3.dp.toPx(), StrokeCap.Round)
        drawCircle(Amber, 5.dp.toPx(), Offset(cx, cy))
        drawLine(Amber, Offset(cx, cy), Offset(cx, cy + 14.dp.toPx()), 3.dp.toPx())

        // Speed tape (left)
        drawTape(
            x = cx - r - 36.dp.toPx(),
            cy = cy,
            height = r * 1.6f,
            value = speedKt,
            step = 10f,
            label = "KT",
            left = true
        )
        // Alt tape (right)
        drawTape(
            x = cx + r + 8.dp.toPx(),
            cy = cy,
            height = r * 1.6f,
            value = altFt,
            step = 100f,
            label = "FT",
            left = false
        )

        // Heading ribbon
        val bandY = cy + r + 22.dp.toPx()
        drawRect(Panel, Offset(cx - r, bandY - 14.dp.toPx()), Size(r * 2, 28.dp.toPx()))
        val hdg = heading
        for (i in -3..3) {
            val h = ((hdg / 10).toInt() * 10 + i * 10 + 360) % 360
            val x = cx + i * (r * 0.28f) - ((hdg % 10f) / 10f) * (r * 0.28f)
            if (x in (cx - r)..(cx + r)) {
                drawContext.canvas.nativeCanvas.apply {
                    val paint = android.graphics.Paint().apply {
                        color = if (h % 30 == 0) android.graphics.Color.parseColor("#F5A623")
                        else android.graphics.Color.WHITE
                        textSize = 12.dp.toPx()
                        textAlign = android.graphics.Paint.Align.CENTER
                        isAntiAlias = true
                        isFakeBoldText = h % 30 == 0
                    }
                    val text = when (h) {
                        0, 360 -> "N"
                        90 -> "E"
                        180 -> "S"
                        270 -> "W"
                        else -> "%03d".format(h)
                    }
                    drawText(text, x, bandY + 4.dp.toPx(), paint)
                }
            }
        }
        // HDG bug
        drawLine(Amber, Offset(cx, bandY - 16.dp.toPx()), Offset(cx, bandY - 6.dp.toPx()), 3.dp.toPx())
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawTape(
    x: Float,
    cy: Float,
    height: Float,
    value: Float,
    step: Float,
    label: String,
    left: Boolean
) {
    val top = cy - height / 2
    drawRect(Panel.copy(alpha = 0.92f), Offset(x, top), Size(32.dp.toPx(), height))
    drawRect(
        Amber.copy(alpha = 0.15f),
        Offset(x, cy - 12.dp.toPx()),
        Size(32.dp.toPx(), 24.dp.toPx())
    )
    val centerVal = (value / step).toInt() * step
    for (i in -6..6) {
        val v = centerVal + i * step
        if (v < 0) continue
        val y = cy - ((v - value) / step) * (height / 12f)
        if (y < top || y > top + height) continue
        drawLine(
            Ink.copy(alpha = 0.7f),
            Offset(if (left) x + 22.dp.toPx() else x, y),
            Offset(if (left) x + 32.dp.toPx() else x + 10.dp.toPx(), y),
            1.5.dp.toPx()
        )
        drawContext.canvas.nativeCanvas.apply {
            val paint = android.graphics.Paint().apply {
                color = android.graphics.Color.WHITE
                textSize = 10.dp.toPx()
                isAntiAlias = true
                textAlign = if (left) android.graphics.Paint.Align.RIGHT else android.graphics.Paint.Align.LEFT
            }
            val tx = if (left) x + 20.dp.toPx() else x + 12.dp.toPx()
            drawText(v.toInt().toString(), tx, y + 3.dp.toPx(), paint)
        }
    }
    drawContext.canvas.nativeCanvas.apply {
        val paint = android.graphics.Paint().apply {
            color = android.graphics.Color.parseColor("#F5A623")
            textSize = 13.dp.toPx()
            isFakeBoldText = true
            isAntiAlias = true
            textAlign = android.graphics.Paint.Align.CENTER
        }
        drawText(value.toInt().toString(), x + 16.dp.toPx(), cy + 5.dp.toPx(), paint)
        paint.textSize = 8.dp.toPx()
        paint.color = android.graphics.Color.GRAY
        drawText(label, x + 16.dp.toPx(), top + 12.dp.toPx(), paint)
    }
}
