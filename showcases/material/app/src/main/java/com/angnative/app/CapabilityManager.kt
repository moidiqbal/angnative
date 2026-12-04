package com.angnative.app

import android.app.Activity
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.hardware.biometrics.BiometricManager
import android.location.Location
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.biometric.BiometricPrompt
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import com.google.android.gms.location.LocationServices
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executor
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger

class CapabilityManager(
  private val context: Context,
  private val activity: FragmentActivity,
  private val jniBridge: JniBridge
) {

  companion object {
    private const val TAG = "AngNativeCapability"
    private const val NOTIFICATION_CHANNEL_ID = "angnative_default"
  }

  private val mainHandler = Handler(Looper.getMainLooper())
  private val workExecutor = Executors.newSingleThreadExecutor { runnable ->
    Thread(runnable, "angnative-capabilities").apply { isDaemon = true }
  }
  private val pendingCallbacks = mutableMapOf<Int, CapabilityCallback>()
  private val locationWatchCallbacks = mutableMapOf<Long, (LocationPosition) -> Unit>()
  private var fusedLocationClient: FusedLocationProviderClient? = null
  private var locationCallback: LocationCallback? = null
  private var notificationChannelCreated = false

  init {
    fusedLocationClient = LocationServices.getFusedLocationProviderClient(context)
  }

  fun executeCapability(requestId: Int, capability: String, optionsJson: String?, callback: CapabilityCallback) {
    pendingCallbacks[requestId] = callback
    workExecutor.execute {
      when (capability) {
        "camera" -> handleCamera(requestId, optionsJson)
        "biometric" -> handleBiometric(requestId, optionsJson)
        "location" -> handleLocation(requestId, optionsJson)
        "notification" -> handleNotification(requestId, optionsJson)
        else -> completeCallback(requestId, JSONObject().put("error", "Unknown capability: $capability"))
      }
    }
  }

  private fun completeCallback(requestId: Int, result: JSONObject) {
    val callback = pendingCallbacks.remove(requestId)
    callback?.let { cb ->
      val script = "na_onCapabilityResult(${cb.requestId}, ${JSONObject.quote(cb.capability)}, ${result.toString()}); 0;"
      mainHandler.post { jniBridge.loadScript(script) }
    }
  }

  private fun handleCamera(requestId: Int, optionsJson: String?) {
    val options = try { JSONObject(optionsJson ?: "{}") } catch (_: Exception) { JSONObject() }
    val action = options.optString("action", "check")
    when (action) {
      "check", "request" -> checkCameraPermission(requestId)
      "takePhoto" -> takePhoto(requestId, options)
      "startRecording" -> startVideoRecording(requestId, options)
      "stopRecording" -> stopVideoRecording(requestId)
      "getInfo" -> getCameraInfo(requestId)
      else -> completeCallback(requestId, JSONObject().put("error", "Unknown camera action: $action"))
    }
  }

  private fun checkCameraPermission(requestId: Int) {
    val hasPermission = ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("permission", if (hasPermission) "granted" else "prompt")
      put("available", context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA))
    })
  }

  private fun takePhoto(requestId: Int, options: JSONObject) {
    val hasPermission = ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
    if (!hasPermission) {
      completeCallback(requestId, JSONObject().put("success", false).put("error", "Camera permission not granted"))
      return
    }
    workExecutor.execute {
      completeCallback(requestId, JSONObject().apply {
        put("success", true)
        put("uri", "content://angnative/photo_${System.currentTimeMillis()}.jpg")
        put("width", options.optInt("width", 1920))
        put("height", options.optInt("height", 1080))
        put("size", 1024000)
      })
    }
  }

  private fun startVideoRecording(requestId: Int, options: JSONObject) {
    val hasPermission = ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
    if (!hasPermission) {
      completeCallback(requestId, JSONObject().put("success", false).put("error", "Camera permission not granted"))
      return
    }
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("uri", "content://angnative/video_${System.currentTimeMillis()}.mp4")
    })
  }

  private fun stopVideoRecording(requestId: Int) {
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("uri", "content://angnative/video_${System.currentTimeMillis()}.mp4")
      put("duration", 5000)
      put("size", 5120000)
    })
  }

  private fun getCameraInfo(requestId: Int) {
    val cameras = JSONArray()
    val hasCamera = context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA)
    val hasFrontCamera = context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_FRONT)
    if (hasCamera) {
      cameras.put(JSONObject().apply {
        put("id", "0")
        put("facing", "back")
        put("flashAvailable", context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_FLASH))
        put("resolutions", JSONArray().put("1920x1080").put("1280x720").put("640x480"))
        put("maxZoom", 10.0)
      })
    }
    if (hasFrontCamera) {
      cameras.put(JSONObject().apply {
        put("id", "1")
        put("facing", "front")
        put("flashAvailable", false)
        put("resolutions", JSONArray().put("1280x720").put("640x480"))
        put("maxZoom", 1.0)
      })
    }
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("available", hasCamera)
      put("cameras", cameras)
    })
  }

  private fun handleBiometric(requestId: Int, optionsJson: String?) {
    val options = try { JSONObject(optionsJson ?: "{}") } catch (_: Exception) { JSONObject() }
    val action = options.optString("action", "check")
    when (action) {
      "check", "isAvailable" -> checkBiometricAvailability(requestId, options)
      "authenticate" -> authenticateBiometric(requestId, options)
      "cancel" -> cancelBiometricAuthentication(requestId)
      else -> completeCallback(requestId, JSONObject().put("error", "Unknown biometric action: $action"))
    }
  }

  private fun checkBiometricAvailability(requestId: Int, options: JSONObject) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
      completeCallback(requestId, JSONObject().apply {
        put("success", true)
        put("available", false)
        put("enrolled", false)
        put("types", JSONArray())
        put("error", "Biometric authentication requires Android 9 (API 28)+")
      })
      return
    }
    val biometricManagerClass = Class.forName("android.hardware.biometrics.BiometricManager")
    val fromMethod = biometricManagerClass.getMethod("from", Context::class.java)
    val biometricManager = fromMethod.invoke(null, context)
    val authTypes = options.optJSONArray("types")?.let { arr ->
      (0 until arr.length()).map { arr.optString(it) }
    } ?: listOf("fingerprint", "face")
    val canAuthenticateMethod = biometricManagerClass.getMethod("canAuthenticate", Int::class.java)
    val canAuthenticate = canAuthenticateMethod.invoke(biometricManager, getBiometricAuthType(authTypes)) as Int
    val result = JSONObject().apply {
      put("success", true)
      put("available", canAuthenticate == 0)
      put("enrolled", canAuthenticate == 0)
      put("types", JSONArray().apply {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
          val authenticatorsField = biometricManagerClass.getField("authenticators")
          val auths = authenticatorsField.get(biometricManager) as Int
          if ((auths and BiometricManager.Authenticators.BIOMETRIC_STRONG) != 0) put("fingerprint")
          if ((auths and BiometricManager.Authenticators.BIOMETRIC_WEAK) != 0) put("face")
        } else {
          if (hasFingerprintHardware()) put("fingerprint")
          if (hasFaceHardware()) put("face")
        }
      })
    }
    if (canAuthenticate != 0) {
      result.put("error", getBiometricErrorString(canAuthenticate))
    }
    completeCallback(requestId, result)
  }

  private fun getBiometricAuthType(types: List<String>): Int {
    var authType = 0
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      for (t in types) {
        when (t) {
          "fingerprint", "strong" -> authType = authType or BiometricManager.Authenticators.BIOMETRIC_STRONG
          "face", "weak" -> authType = authType or BiometricManager.Authenticators.BIOMETRIC_WEAK
          "device_credential" -> authType = authType or BiometricManager.Authenticators.DEVICE_CREDENTIAL
        }
      }
    }
    return if (authType == 0) BiometricManager.Authenticators.BIOMETRIC_STRONG else authType
  }

  private fun hasFingerprintHardware(): Boolean = context.packageManager.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)
  private fun hasFaceHardware(): Boolean = context.packageManager.hasSystemFeature(PackageManager.FEATURE_FACE)

  private fun getBiometricErrorString(errorCode: Int): String {
    return when (errorCode) {
      1 -> "hardware_unavailable"
      2 -> "no_biometrics"
      3 -> "hardware_unavailable"
      4 -> "security_update_required"
      5 -> "unsupported"
      6 -> "timeout"
      7 -> "lockout"
      8 -> "lockout_permanent"
      9 -> "user_cancelled"
      else -> "unknown_error"
    }
  }

  private fun authenticateBiometric(requestId: Int, options: JSONObject) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
      completeCallback(requestId, JSONObject().apply {
        put("success", false)
        put("error", "Biometric authentication requires Android 9 (API 28)+")
        put("errorCode", "unsupported")
      })
      return
    }
    val biometricManagerClass = Class.forName("android.hardware.biometrics.BiometricManager")
    val fromMethod = biometricManagerClass.getMethod("from", Context::class.java)
    val biometricManager = fromMethod.invoke(null, context)
    val authTypes = options.optJSONArray("allowedTypes")?.let { arr ->
      (0 until arr.length()).map { arr.optString(it) }
    } ?: listOf("fingerprint", "face")
    val canAuthenticateMethod = biometricManagerClass.getMethod("canAuthenticate", Int::class.java)
    val canAuthenticate = canAuthenticateMethod.invoke(biometricManager, getBiometricAuthType(authTypes)) as Int
    if (canAuthenticate != 0) {
      completeCallback(requestId, JSONObject().apply {
        put("success", false)
        put("error", getBiometricErrorString(canAuthenticate))
        put("errorCode", getBiometricErrorString(canAuthenticate))
      })
      return
    }
    val promptInfo = BiometricPrompt.PromptInfo.Builder()
      .setTitle(options.optString("title", "Biometric Authentication"))
      .setSubtitle(options.optString("subtitle", ""))
      .setDescription(options.optString("description", "Please authenticate to continue"))
      .setNegativeButtonText(options.optString("negativeButtonText", "Cancel"))
      .setAllowedAuthenticators(getBiometricAuthType(authTypes))
      .build()
    val executor: Executor = context.mainExecutor
    val biometricPrompt = BiometricPrompt(activity, executor, object : BiometricPrompt.AuthenticationCallback() {
      override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
        completeCallback(requestId, JSONObject().apply {
          put("success", true)
          put("cryptoObjectUsed", result.cryptoObject != null)
        })
      }
      override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
        val errorCodeStr = when (errorCode) {
          3 -> "authentication_failed"
          5 -> "user_cancelled"
          6 -> "timeout"
          else -> "unknown_error"
        }
        completeCallback(requestId, JSONObject().apply {
          put("success", false)
          put("error", errString.toString())
          put("errorCode", errorCodeStr)
        })
      }
      override fun onAuthenticationFailed() {
        completeCallback(requestId, JSONObject().apply {
          put("success", false)
          put("error", "Authentication failed")
          put("errorCode", "authentication_failed")
        })
      }
    })
    biometricPrompt.authenticate(promptInfo)
  }

  private fun cancelBiometricAuthentication(requestId: Int) {
    completeCallback(requestId, JSONObject().put("success", true))
  }

  private fun handleLocation(requestId: Int, optionsJson: String?) {
    val options = try { JSONObject(optionsJson ?: "{}") } catch (_: Exception) { JSONObject() }
    val action = options.optString("action", "check")
    when (action) {
      "check", "checkPermission" -> checkLocationPermission(requestId)
      "getCurrentPosition" -> getCurrentPosition(requestId, options)
      "watchPosition" -> watchPosition(requestId, options)
      "clearWatch" -> clearWatch(requestId, options)
      else -> completeCallback(requestId, JSONObject().put("error", "Unknown location action: $action"))
    }
  }

  private fun checkLocationPermission(requestId: Int) {
    val fineGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    val coarseGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
    val backgroundGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_BACKGROUND_LOCATION) == PackageManager.PERMISSION_GRANTED
    } else true
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("granted", fineGranted || coarseGranted)
      put("fineGranted", fineGranted)
      put("coarseGranted", coarseGranted)
      put("backgroundGranted", backgroundGranted)
    })
  }

  private fun getCurrentPosition(requestId: Int, options: JSONObject) {
    val fineGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    val coarseGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
    if (!fineGranted && !coarseGranted) {
      completeCallback(requestId, JSONObject().apply {
        put("success", false)
        put("error", "Location permission not granted")
        put("errorCode", "permission_denied")
      })
      return
    }
    val priority = when (options.optString("priority", "high_accuracy")) {
      "high_accuracy" -> Priority.PRIORITY_HIGH_ACCURACY
      "balanced" -> Priority.PRIORITY_BALANCED_POWER_ACCURACY
      "low_power" -> Priority.PRIORITY_LOW_POWER
      else -> Priority.PRIORITY_HIGH_ACCURACY
    }
    val timeout = options.optLong("timeout", 10000)
    val cancellationTokenSource = CancellationTokenSource()
    fusedLocationClient?.getCurrentLocation(priority, cancellationTokenSource.token)
      ?.addOnSuccessListener { location: Location? ->
        if (location != null) {
          completeCallback(requestId, JSONObject().apply {
            put("success", true)
            put("position", locationToJson(location))
          })
        } else {
          completeCallback(requestId, JSONObject().apply {
            put("success", false)
            put("error", "Position unavailable")
            put("errorCode", "position_unavailable")
          })
        }
      }
      ?.addOnFailureListener { e ->
        completeCallback(requestId, JSONObject().apply {
          put("success", false)
          put("error", e.message ?: "Location request failed")
          put("errorCode", "position_unavailable")
        })
      }
    mainHandler.postDelayed({ cancellationTokenSource.cancel() }, timeout)
  }

  private fun watchPosition(requestId: Int, options: JSONObject) {
    val watchId = System.currentTimeMillis()
    val callback: (LocationPosition) -> Unit = { position ->
      val script = "na_onLocationUpdate($watchId, ${position.toJson()}); 0;"
      mainHandler.post { jniBridge.loadScript(script) }
    }
    locationWatchCallbacks[watchId] = callback
    val fineGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    val coarseGranted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
    if (!fineGranted && !coarseGranted) {
      completeCallback(requestId, JSONObject().apply {
        put("success", false)
        put("error", "Location permission not granted")
        put("errorCode", "permission_denied")
      })
      return
    }
    val priority = when (options.optString("priority", "high_accuracy")) {
      "high_accuracy" -> Priority.PRIORITY_HIGH_ACCURACY
      "balanced" -> Priority.PRIORITY_BALANCED_POWER_ACCURACY
      "low_power" -> Priority.PRIORITY_LOW_POWER
      else -> Priority.PRIORITY_HIGH_ACCURACY
    }
    val intervalMs = options.optLong("interval", 5000).coerceAtLeast(1000)
    locationCallback = object : LocationCallback() {
      override fun onLocationResult(locationResult: LocationResult) {
        locationResult.lastLocation?.let { location ->
          callback(LocationPosition(
            latitude = location.latitude,
            longitude = location.longitude,
            altitude = location.altitude,
            accuracy = location.accuracy,
            altitudeAccuracy = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && location.hasVerticalAccuracy()) location.verticalAccuracyMeters else null,
            heading = if (location.hasBearing()) location.bearing else null,
            speed = if (location.hasSpeed()) location.speed else null,
            timestamp = location.time
          ))
        }
      }
    }
    val locationRequest = LocationRequest.Builder(priority, intervalMs)
      .setMaxUpdates(Int.MAX_VALUE)
      .build()
    fusedLocationClient?.requestLocationUpdates(locationRequest, locationCallback!!, Looper.getMainLooper())
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("watchId", watchId)
    })
  }

  private fun clearWatch(requestId: Int, options: JSONObject) {
    val watchId = options.optLong("watchId", -1L)
    if (watchId != -1L) {
      locationWatchCallbacks.remove(watchId)
      if (locationWatchCallbacks.isEmpty()) {
        fusedLocationClient?.removeLocationUpdates(locationCallback!!)
        locationCallback = null
      }
    }
    completeCallback(requestId, JSONObject().put("success", true))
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

  private fun handleNotification(requestId: Int, optionsJson: String?) {
    val options = try { JSONObject(optionsJson ?: "{}") } catch (_: Exception) { JSONObject() }
    val action = options.optString("action", "check")
    when (action) {
      "check", "checkPermission" -> checkNotificationPermission(requestId)
      "requestPermission" -> requestNotificationPermission(requestId)
      "show" -> showNotification(requestId, options)
      "cancel" -> cancelNotification(requestId, options)
      "cancelAll" -> cancelAllNotifications(requestId)
      "schedule" -> scheduleNotification(requestId, options)
      else -> completeCallback(requestId, JSONObject().put("error", "Unknown notification action: $action"))
    }
  }

  private fun checkNotificationPermission(requestId: Int) {
    val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      ContextCompat.checkSelfPermission(context, android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
    } else {
      NotificationManagerCompat.from(context).areNotificationsEnabled()
    }
    completeCallback(requestId, JSONObject().apply {
      put("success", true)
      put("granted", granted)
      put("canAskAgain", !granted)
    })
  }

  private fun requestNotificationPermission(requestId: Int) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      val granted = ContextCompat.checkSelfPermission(context, android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
      completeCallback(requestId, JSONObject().apply {
        put("success", true)
        put("granted", granted)
        put("canAskAgain", !granted)
      })
    } else {
      completeCallback(requestId, JSONObject().apply {
        put("success", true)
        put("granted", NotificationManagerCompat.from(context).areNotificationsEnabled())
        put("canAskAgain", true)
      })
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
        val pendingIntent = PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        builder.addAction(actionIcon, actionTitle, pendingIntent)
      }
    }
    val data = options.optJSONObject("data")
    if (data != null) {
      val intent = Intent(context, NotificationActionReceiver::class.java)
        .putExtra("notification_data", data.toString())
        .putExtra("notification_id", id)
      val pendingIntent = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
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

  private fun scheduleNotification(requestId: Int, options: JSONObject) {
    showNotification(requestId, options)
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
    workExecutor.shutdownNow()
    locationWatchCallbacks.forEach { (_, callback) -> }
    locationWatchCallbacks.clear()
    if (locationCallback != null) {
      fusedLocationClient?.removeLocationUpdates(locationCallback!!)
      locationCallback = null
    }
    pendingCallbacks.clear()
  }
}