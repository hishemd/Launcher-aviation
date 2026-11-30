package com.hishemd.avi1launcher.sensors

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.BatteryManager
import android.os.Bundle
import android.os.SystemClock
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.sin

data class ShipState(
    val pitch: Float = 0f,
    val roll: Float = 0f,
    val heading: Float = 0f,
    val groundSpeedKt: Float = 0f,
    val altitudeFt: Float = 0f,
    val batteryPct: Int = -1,
    val sensorsArmed: Boolean = false,
    val usingDemo: Boolean = true
)

class ShipSensors(private val context: Context) : SensorEventListener, LocationListener {

    private val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    private val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager

    private val rotation = FloatArray(9)
    private val orientation = FloatArray(3)
    private var lastGravity: FloatArray? = null
    private var lastMag: FloatArray? = null

    private val _state = MutableStateFlow(ShipState())
    val state: StateFlow<ShipState> = _state.asStateFlow()

    private var armed = false
    private var demoRunning = true
    private var demoStart = SystemClock.elapsedRealtime()
    private var slewPitch = 0f
    private var slewRoll = 0f

    fun arm() {
        if (armed) return
        armed = true
        demoRunning = false
        val accel = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        val mag = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)
        val rot = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        if (rot != null) {
            sm.registerListener(this, rot, SensorManager.SENSOR_DELAY_GAME)
        } else {
            accel?.let { sm.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
            mag?.let { sm.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
        }
        try {
            val provider = when {
                lm.isProviderEnabled(LocationManager.GPS_PROVIDER) -> LocationManager.GPS_PROVIDER
                lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) -> LocationManager.NETWORK_PROVIDER
                else -> null
            }
            if (provider != null) {
                lm.requestLocationUpdates(provider, 1000L, 1f, this)
            }
        } catch (_: SecurityException) {
        }
        pushBattery()
        _state.value = _state.value.copy(sensorsArmed = true, usingDemo = false)
    }

    fun cage() {
        slewPitch = 0f
        slewRoll = 0f
        if (!armed) {
            demoStart = SystemClock.elapsedRealtime()
        }
        emitAttitude(_state.value.pitch * 0f, 0f, _state.value.heading)
    }

    fun applySlew(dPitch: Float, dRoll: Float) {
        slewPitch = (slewPitch + dPitch).coerceIn(-30f, 30f)
        slewRoll = (slewRoll + dRoll).coerceIn(-45f, 45f)
        val base = _state.value
        emitAttitude(base.pitch + dPitch, base.roll + dRoll, base.heading)
    }

    fun tickDemo() {
        if (!demoRunning || armed) return
        val t = (SystemClock.elapsedRealtime() - demoStart) / 1000f
        val pitch = (sin(t * 0.35) * 8).toFloat() + slewPitch
        val roll = (sin(t * 0.22) * 18).toFloat() + slewRoll
        val hdg = ((t * 4) % 360f)
        emitAttitude(pitch, roll, hdg)
        pushBattery()
    }

    fun release() {
        sm.unregisterListener(this)
        try {
            lm.removeUpdates(this)
        } catch (_: Exception) {
        }
        armed = false
        demoRunning = true
        demoStart = SystemClock.elapsedRealtime()
        _state.value = _state.value.copy(sensorsArmed = false, usingDemo = true)
    }

    private fun emitAttitude(pitch: Float, roll: Float, heading: Float) {
        _state.value = _state.value.copy(
            pitch = pitch.coerceIn(-90f, 90f),
            roll = roll.coerceIn(-180f, 180f),
            heading = ((heading % 360f) + 360f) % 360f
        )
    }

    private fun pushBattery() {
        val pct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        if (pct in 0..100) {
            _state.value = _state.value.copy(batteryPct = pct)
        }
    }

    override fun onSensorChanged(event: SensorEvent) {
        when (event.sensor.type) {
            Sensor.TYPE_ROTATION_VECTOR -> {
                SensorManager.getRotationMatrixFromVector(rotation, event.values)
                SensorManager.getOrientation(rotation, orientation)
                val pitch = Math.toDegrees(orientation[1].toDouble()).toFloat()
                val roll = Math.toDegrees(orientation[2].toDouble()).toFloat()
                val hdg = ((Math.toDegrees(orientation[0].toDouble()).toFloat() + 360f) % 360f)
                emitAttitude(pitch + slewPitch, roll + slewRoll, hdg)
            }
            Sensor.TYPE_ACCELEROMETER -> lastGravity = event.values.clone()
            Sensor.TYPE_MAGNETIC_FIELD -> lastMag = event.values.clone()
        }
        val g = lastGravity
        val m = lastMag
        if (g != null && m != null && event.sensor.type != Sensor.TYPE_ROTATION_VECTOR) {
            if (SensorManager.getRotationMatrix(rotation, null, g, m)) {
                SensorManager.getOrientation(rotation, orientation)
                val pitch = Math.toDegrees(orientation[1].toDouble()).toFloat()
                val roll = Math.toDegrees(orientation[2].toDouble()).toFloat()
                val hdg = ((Math.toDegrees(orientation[0].toDouble()).toFloat() + 360f) % 360f)
                emitAttitude(pitch + slewPitch, roll + slewRoll, hdg)
            }
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

    override fun onLocationChanged(location: Location) {
        val kt = (location.speed * 1.94384f).coerceAtLeast(0f)
        val ft = (location.altitude * 3.28084).toFloat()
        _state.value = _state.value.copy(groundSpeedKt = kt, altitudeFt = ft)
    }

    @Deprecated("Deprecated in Java")
    override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
    override fun onProviderEnabled(provider: String) {}
    override fun onProviderDisabled(provider: String) {}
}
