package com.angnative.app

import org.json.JSONObject

/**
 * CapabilityCallback — Callback interface for capability operations.
 */
interface CapabilityCallback {
  val requestId: Int
  val capability: String
}

/**
 * LocationPosition — Data class for location updates.
 */
data class LocationPosition(
  val latitude: Double,
  val longitude: Double,
  val altitude: Double? = null,
  val accuracy: Float,
  val altitudeAccuracy: Float? = null,
  val heading: Float? = null,
  val speed: Float? = null,
  val timestamp: Long
) {
  fun toJson(): JSONObject {
    val json = JSONObject().apply {
      put("latitude", latitude)
      put("longitude", longitude)
      altitude?.let { put("altitude", it) }
      put("accuracy", accuracy)
      altitudeAccuracy?.let { put("altitudeAccuracy", it) }
      heading?.let { put("heading", it) }
      speed?.let { put("speed", it) }
      put("timestamp", timestamp)
    }
    return json
  }
}