package com.angnative.app

import android.Manifest.permission.*
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.location.Location
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.activity.result.contract.ActivityResultContracts
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.google.android.gms.location.*
import com.google.android.gms.tasks.CancellationTokenSource
import org.json.JSONObject
import java.util.UUID

internal fun failure(code: String, message: String) =
  JSONObject().put("success", false).put("errorCode", code).put("error", message)

class CapabilityManager(
  private val context: Context,
  private val activity: FragmentActivity,
  private val jniBridge: JniBridge
) {
  private val main = Handler(Looper.getMainLooper())
  private val pending = mutableMapOf<Int, CapabilityCallback>()
  private val captures = DeviceCapture(activity, ::completeCallback)
  private val positions = LocationServices.getFusedLocationProviderClient(context)
  private val watches = mutableMapOf<Int, LocationCallback>()
  private val fixes = mutableMapOf<Int, CancellationTokenSource>()
  private var prompt: BiometricPrompt? = null
  private var closed = false
  private var permissionId: Int? = null
  private val permissionLauncher = activity.activityResultRegistry.register(
    UUID.randomUUID().toString(), ActivityResultContracts.RequestMultiplePermissions()
  ) {
    val id = permissionId ?: return@register
    permissionId = null
    pending[id]?.let { completeCallback(id, permissions(it.capability)) }
  }
  private val NOTIFICATION_CHANNEL_ID = "angnative_default"
  private var notificationChannelCreated = false
  var afterResult: (() -> Unit)? = null
  private val unsubscribe = PushService.listen { event ->
    deliver("na_onPushEvent(JSON.parse(${JSONObject.quote(event.toString())})); 0;")
  }

  private fun deliver(script: String) {
    main.post {
      if (!closed && jniBridge.loadScript(script) == 0) afterResult?.invoke()
    }
  }

  private fun completeCallback(requestId: Int, result: JSONObject) {
    val cb = pending.remove(requestId) ?: return
    deliver("na_onCapabilityResult($requestId, ${JSONObject.quote(cb.capability)}, ${JSONObject.quote(result.toString())}); 0;")
  }

  private fun granted(permission: String) =
    ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED

  private fun permissions(capability: String): JSONObject {
    val allowed = when (capability) {
      "camera" -> granted(CAMERA)
      "location" -> granted(ACCESS_FINE_LOCATION) || granted(ACCESS_COARSE_LOCATION)
      else -> NotificationManagerCompat.from(context).areNotificationsEnabled()
    }
    val result = JSONObject().put("success", true).put("granted", allowed)
      .put("permission", if (allowed) "granted" else "prompt")
    when (capability) {
      "camera" -> result.put("available", context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY))
      "location" -> result.put("fineGranted", granted(ACCESS_FINE_LOCATION))
        .put("coarseGranted", granted(ACCESS_COARSE_LOCATION))
      else -> result.put("canAskAgain", !allowed && Build.VERSION.SDK_INT >= 33)
    }
    return result
  }

  private fun request(id: Int, capability: String) {
    if (permissionId != null) return completeCallback(id, failure("busy", "Permission prompt active"))
    val names = when (capability) {
      "camera" -> arrayOf(CAMERA)
      "location" -> arrayOf(ACCESS_COARSE_LOCATION, ACCESS_FINE_LOCATION)
      else -> if (Build.VERSION.SDK_INT >= 33) arrayOf(POST_NOTIFICATIONS) else emptyArray()
    }
    if (names.isEmpty() || permissions(capability).getBoolean("granted")) {
      return completeCallback(id, permissions(capability))
    }
    permissionId = id
    permissionLauncher.launch(names)
  }

  fun executeCapability(requestId: Int, capability: String, optionsJson: String?, callback: CapabilityCallback) {
    main.post {
      if (closed) return@post
      pending[requestId] = callback
      try {
        val options = JSONObject(optionsJson ?: "{}")
        val action = options.optString("action", "check")
        when {
          capability == "biometric" -> biometric(requestId, action, options)
          capability == "push" -> PushService.execute(context, options) { completeCallback(requestId, it) }
          capability !in setOf("camera", "location", "notification") ->
            completeCallback(requestId, failure("unsupported", "Unknown capability"))
          action in setOf("check", "checkPermission", "checkPermissions") ->
            completeCallback(requestId, permissions(capability))
          action in setOf("request", "requestPermission", "requestPermissions") -> request(requestId, capability)
          capability == "camera" && action == "getInfo" -> completeCallback(requestId, captures.info())
          capability == "location" && action == "clearWatch" -> {
            watches.remove(options.getInt("watchId"))?.let { positions.removeLocationUpdates(it) }
            completeCallback(requestId, JSONObject().put("success", true))
          }
          capability == "notification" && action == "cancel" -> cancelNotification(requestId, options)
          capability == "notification" && action == "cancelAll" -> cancelAllNotifications(requestId)
          !permissions(capability).getBoolean("granted") ->
            completeCallback(requestId, failure("permission_denied", "$capability permission not granted"))
          capability == "camera" && action in setOf("takePhoto", "startRecording") ->
            captures.launch(requestId, action == "startRecording")
          capability == "location" && action == "getCurrentPosition" -> locate(requestId, options)
          capability == "location" && action == "watchPosition" -> watch(requestId, options)
          capability == "notification" && action == "show" -> showNotification(requestId, options)
          else -> completeCallback(requestId, failure("unsupported", "Unsupported $capability action: $action"))
        }
      } catch (e: Exception) {
        if (permissionId == requestId) permissionId = null
        completeCallback(requestId, failure("request_failed", e.message ?: "Device request failed"))
      }
    }
  }

  private fun biometric(id: Int, action: String, options: JSONObject) {
    if (action == "cancel") {
      prompt?.cancelAuthentication()
      return completeCallback(id, JSONObject().put("success", true))
    }
    val strength = BiometricManager.Authenticators.BIOMETRIC_STRONG
    val status = BiometricManager.from(activity).canAuthenticate(strength)
    val available = status == BiometricManager.BIOMETRIC_SUCCESS
    if (action == "isAvailable" || action == "checkAvailability") {
      return completeCallback(id, JSONObject().put("success", true).put("available", available)
        .put("enrolled", available).put("status", status)
        .put("fingerprintHardware", context.packageManager.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)))
    }
    if (action != "authenticate") return completeCallback(id, failure("unsupported", "Unknown biometric action"))
    if (!available) return completeCallback(id, failure("unavailable", "Biometric status $status"))
    if (prompt != null) return completeCallback(id, failure("busy", "Authentication active"))
    val info = BiometricPrompt.PromptInfo.Builder()
      .setTitle(options.optString("title", "Authenticate"))
      .setDescription(options.optString("description", "Confirm your identity"))
      .setNegativeButtonText(options.optString("negativeButtonText", "Cancel"))
      .setAllowedAuthenticators(strength).build()
    prompt = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity),
      object : BiometricPrompt.AuthenticationCallback() {
        override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
          prompt = null
          completeCallback(id, JSONObject().put("success", true))
        }
        override fun onAuthenticationError(code: Int, message: CharSequence) {
          prompt = null
          completeCallback(id, failure("biometric_$code", message.toString()))
        }
        // A failed scan is retryable. Android owns the prompt until a terminal callback.
      })
    prompt?.authenticate(info)
  }

  private fun priority(options: JSONObject) = when (options.optString("priority")) {
    "low_power" -> Priority.PRIORITY_LOW_POWER
    "balanced" -> Priority.PRIORITY_BALANCED_POWER_ACCURACY
    else -> Priority.PRIORITY_HIGH_ACCURACY
  }

  @android.annotation.SuppressLint("MissingPermission")
  private fun locate(id: Int, options: JSONObject) {
    val token = CancellationTokenSource()
    fixes[id] = token
    val timeout = Runnable {
      if (fixes.remove(id) != null) {
        token.cancel()
        completeCallback(id, failure("timeout", "Location timed out"))
      }
    }
    positions.getCurrentLocation(priority(options), token.token).addOnCompleteListener { task ->
      if (fixes.remove(id) == null) return@addOnCompleteListener
      main.removeCallbacks(timeout)
      val location = if (task.isSuccessful) task.result else null
      completeCallback(id, if (location != null) JSONObject().put("success", true)
        .put("position", locationToJson(location)) else failure("position_unavailable", "No location fix"))
    }
    main.postDelayed(timeout, options.optLong("timeout", 10000).coerceIn(1L, 120000L))
  }

  @android.annotation.SuppressLint("MissingPermission")
  private fun watch(id: Int, options: JSONObject) {
    val request = LocationRequest.Builder(priority(options), options.optLong("interval", 5000).coerceAtLeast(1000)).build()
    val listener = object : LocationCallback() {
      override fun onLocationResult(result: LocationResult) {
        val location = result.lastLocation ?: return
        if (watches.containsKey(id) && !pending.containsKey(id)) {
          deliver("na_onLocationUpdate($id, ${locationToJson(location)}); 0;")
        }
      }
    }
    watches[id] = listener
    positions.requestLocationUpdates(request, listener, Looper.getMainLooper()).addOnCompleteListener {
      if (it.isSuccessful) completeCallback(id, JSONObject().put("success", true).put("watchId", id))
      else {
        watches.remove(id)
        completeCallback(id, failure("position_unavailable", "Could not start location updates"))
      }
    }
  }
  private fun locationToJson(location: Location): JSONObject {
    return JSONObject().apply {
      put("latitude", location.latitude)
      put("longitude", location.longitude)
      if (location.hasAltitude()) put("altitude", location.altitude)
      put("accuracy", location.accuracy)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && location.hasVerticalAccuracy()) put("altitudeAccuracy", location.verticalAccuracyMeters)
      if (location.hasBearing()) put("heading", location.bearing)
      if (location.hasSpeed()) put("speed", location.speed)
      put("timestamp", location.time)
    }
  }

  private fun showNotification(requestId: Int, options: JSONObject) {
    createNotificationChannel()
    val id = options.optInt("id", System.currentTimeMillis().toInt())
    val title = options.optString("title", "AngNative")
    val body = options.optString("body", "")
    val color = options.optString("color", "#2563EB")
    val sound = options.optString("sound", "default")
    val vibration = options.optBoolean("vibration", true)
    val priority = when (options.optString("priority", "default")) {
      "min" -> NotificationCompat.PRIORITY_MIN
      "low" -> NotificationCompat.PRIORITY_LOW
      "default" -> NotificationCompat.PRIORITY_DEFAULT
      "high" -> NotificationCompat.PRIORITY_HIGH
      "max" -> NotificationCompat.PRIORITY_MAX
      else -> NotificationCompat.PRIORITY_DEFAULT
    }
    val category = options.optString("category", NotificationCompat.CATEGORY_MESSAGE)
    val autoCancel = options.optBoolean("autoCancel", true)
    val ongoing = options.optBoolean("ongoing", false)
    val builder = NotificationCompat.Builder(context, NOTIFICATION_CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_dialog_info)
      .setContentTitle(title)
      .setContentText(body)
      .setPriority(priority)
      .setCategory(category)
      .setAutoCancel(autoCancel)
      .setOngoing(ongoing)
      .setColor(Color.parseColor(color))
    if (vibration) builder.setVibrate(longArrayOf(0, 250, 250, 250))
    if (sound == "default") builder.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION))
    else if (sound == "none") builder.setSound(null)
    else {
      try {
        val uri = Uri.parse(sound)
        builder.setSound(uri)
      } catch (_: Exception) {
        builder.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION))
      }
    }
    val actionsArray = options.optJSONArray("actions")
    if (actionsArray != null) {
      for (i in 0 until actionsArray.length()) {
        val action = actionsArray.optJSONObject(i) ?: continue
        val actionId = action.optString("id", "action_$i")
        val actionTitle = action.optString("title", "Action")
        val actionIcon = action.optString("icon", "").let { if (it.isBlank()) android.R.drawable.ic_menu_info_details else it.toIntOrNull() ?: android.R.drawable.ic_menu_info_details }
        val intent = Intent(context, NotificationActionReceiver::class.java)
          .putExtra("action_id", actionId)
          .putExtra("notification_id", id)
        val pendingIntent = PendingIntent.getBroadcast(context, 31 * id + i, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        builder.addAction(actionIcon, actionTitle, pendingIntent)
      }
    }
    val data = options.optJSONObject("data")
    if (data != null) {
      val intent = Intent(context, NotificationActionReceiver::class.java)
        .putExtra("notification_data", data.toString())
        .putExtra("notification_id", id)
      val pendingIntent = PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
      builder.setContentIntent(pendingIntent)
    }
    NotificationManagerCompat.from(context).notify(id, builder.build())
    completeCallback(requestId, JSONObject().apply { put("success", true); put("id", id) })
  }

  private fun cancelNotification(requestId: Int, options: JSONObject) {
    val id = options.optInt("id", -1)
    if (id != -1) NotificationManagerCompat.from(context).cancel(id)
    completeCallback(requestId, JSONObject().put("success", true))
  }

  private fun cancelAllNotifications(requestId: Int) {
    NotificationManagerCompat.from(context).cancelAll()
    completeCallback(requestId, JSONObject().put("success", true))
  }

  private fun createNotificationChannel() {
    if (notificationChannelCreated || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val channel = android.app.NotificationChannel(NOTIFICATION_CHANNEL_ID, "AngNative Notifications", android.app.NotificationManager.IMPORTANCE_DEFAULT).apply {
      description = "Notifications from AngNative apps"
      enableVibration(true)
      vibrationPattern = longArrayOf(0, 250, 250, 250)
    }
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
    manager.createNotificationChannel(channel)
    notificationChannelCreated = true
  }

  fun destroy() {
    closed = true
    main.removeCallbacksAndMessages(null)
    afterResult = null
    unsubscribe()
    captures.close()
    permissionLauncher.unregister()
    prompt?.cancelAuthentication()
    fixes.values.forEach { it.cancel() }
    fixes.clear()
    watches.values.forEach { positions.removeLocationUpdates(it) }
    watches.clear()
    pending.clear()
  }
}
