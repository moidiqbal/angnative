/**
 * Geolocation Plugin for Android
 *
 * Provides location services using Android's FusedLocationProviderClient.
 */
package com.angnative.plugin.geolocation

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.os.Looper
import androidx.core.content.ContextCompat
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.angnative.plugin.BasePlugin
import com.angnative.plugin.GeolocationCapability
import com.angnative.plugin.NativePlugin
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import java.util.concurrent.ConcurrentHashMap

class GeolocationPlugin : BasePlugin(
    id = "angnative.geolocation",
    version = "1.0.0",
    capabilities = listOf("geolocation")
), GeolocationCapability {

    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private val locationCallbacks = ConcurrentHashMap<Int, LocationCallback>()
    private var nextWatchId = 1

    override fun onInitialize(config: Map<String, Any>) {
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(context)
    }

    override fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any> = when (method) {
        "getCurrentPosition" -> getCurrentPosition(args)
        "watchPosition" -> watchPosition(args)
        "clearWatch" -> clearWatch(args)
        "checkPermissions" -> checkPermissions()
        "requestPermissions" -> requestPermissions(args)
        else -> CompletableDeferred().apply { completeExceptionally(IllegalArgumentException("Unknown method: $method")) }
    }

    override fun getCurrentPosition(args: Map<String, Any>): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        val enableHighAccuracy = (args["enableHighAccuracy"] as? Boolean) ?: true
        val timeout = (args["timeout"] as? Long) ?: 10000
        val maximumAge = (args["maximumAge"] as? Long) ?: 0

        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) != 
            android.content.pm.PackageManager.PERMISSION_GRANTED) {
            return errorResult("Location permission not granted")
        }

        val request = LocationRequest.Builder(
            if (enableHighAccuracy) Priority.PRIORITY_HIGH_ACCURACY else Priority.PRIORITY_BALANCED_POWER_ACCURACY
        ).apply {
            intervalMillis = maximumAge
        }.build()

        val resultFuture = CompletableDeferred<Map<String, Any>>()

        fusedLocationClient.getCurrentLocation(
            if (enableHighAccuracy) Priority.PRIORITY_HIGH_ACCURACY else Priority.PRIORITY_BALANCED_POWER_ACCURACY,
            null
        ).addOnSuccessListener { location: Location? ->
            location?.let {
                val result = mapOf(
                    "latitude" to it.latitude,
                    "longitude" to it.longitude,
                    "altitude" to it.altitude,
                    "accuracy" to it.accuracy,
                    "altitudeAccuracy" to it.altitude,
                    "heading" to if (it.hasBearing()) it.bearing else 0.0,
                    "speed" to if (it.hasSpeed()) it.speed else 0.0,
                    "timestamp" to it.time
                )
                resultFuture.complete(successResult(result))
            } ?: resultFuture.complete(errorResult("Location not available"))
        }.addOnFailureListener { e ->
            resultFuture.complete(errorResult("Failed to get location: ${e.message}"))
        }

        resultFuture.await()
    }

    override fun watchPosition(args: Map<String, Any>): Deferred<Map<String, Int>> = Dispatchers.IO.async {
        val enableHighAccuracy = (args["enableHighAccuracy"] as? Boolean) ?: true
        val distanceFilter = (args["distanceFilter"] as? Float) ?: 10f

        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) != 
            android.content.pm.PackageManager.PERMISSION_GRANTED) {
            return errorResult("Location permission not granted")
        }

        val watchId = nextWatchId++
        val request = LocationRequest.Builder(
            if (enableHighAccuracy) Priority.PRIORITY_HIGH_ACCURACY else Priority.PRIORITY_BALANCED_POWER_ACCURACY
        ).apply {
            minUpdateDistanceMeters = distanceFilter
        }.build()

        val callback = object : LocationCallback() {
            override fun onLocationResult(locationResult: LocationResult) {
                val location = locationResult.lastLocation ?: return
                emitPositionChanged(watchId, location)
            }
        }

        fusedLocationClient.requestLocationUpdates(request, callback, Looper.getMainLooper())
        locationCallbacks[watchId] = callback

        successResult(mapOf("watchId" to watchId))
    }

    private fun emitPositionChanged(watchId: Int, location: Location) {
        val payload = mapOf(
            "latitude" to location.latitude,
            "longitude" to location.longitude,
            "altitude" to location.altitude,
            "accuracy" to location.accuracy,
            "altitudeAccuracy" to location.altitude,
            "heading" to if (location.hasBearing()) location.bearing else 0.0,
            "speed" to if (location.hasSpeed()) location.speed else 0.0,
            "timestamp" to location.time
        )
        // In real implementation, this would emit to JS event system
        // For now, just log
        android.util.Log.d("GeolocationPlugin", "Position changed for watchId $watchId: $payload")
    }

    override fun clearWatch(args: Map<String, Any>): Map<String, Any> {
        val watchId = (args["watchId"] as? Int) ?: return errorResult("watchId required")
        val callback = locationCallbacks.remove(watchId)
        callback?.let {
            fusedLocationClient.removeLocationUpdates(it)
        }
        successResult(emptyMap())
    }

    override fun checkPermissions(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        val location = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
            android.content.pm.PackageManager.PERMISSION_GRANTED
        val locationBackground = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_BACKGROUND_LOCATION) ==
            android.content.pm.PackageManager.PERMISSION_GRANTED
        successResult(mapOf("location" to location, "locationBackground" to locationBackground))
    }

    override fun requestPermissions(args: Map<String, Any>): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        // In real implementation, this would use ActivityCompat.requestPermissions
        // For now, just check current permissions
        checkPermissions().await()
    }
}