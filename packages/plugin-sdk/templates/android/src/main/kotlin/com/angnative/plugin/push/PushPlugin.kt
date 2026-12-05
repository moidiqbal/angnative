/**
 * Push Notifications Plugin for Android
 *
 * Provides push notification functionality using Firebase Cloud Messaging (FCM).
 */
package com.angnative.plugin.push

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.FirebaseMessaging
import com.angnative.plugin.BasePlugin
import com.angnative.plugin.PushCapability
import com.angnative.plugin.NativePlugin
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async

class PushPlugin : BasePlugin(
    id = "angnative.push",
    version = "1.0.0",
    capabilities = listOf("push")
), PushCapability {

    private val TAG = "PushPlugin"
    private val CHANNEL_ID = "angnative_default"
    private val CHANNEL_NAME = "AngNative Notifications"

    override fun onInitialize(config: Map<String, Any>) {
        createNotificationChannel()
        setupFirebaseMessaging()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Default channel for AngNative notifications"
                importance = NotificationManager.IMPORTANCE_DEFAULT
            }
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun setupFirebaseMessaging() {
        // FirebaseMessaging automatically handles token registration
        // Token refresh is handled by FirebaseMessagingService
    }

    override fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any> = when (method) {
        "register" -> register(args)
        "unregister" -> unregister()
        "subscribeToTopic" -> subscribeToTopic(args)
        "unsubscribeFromTopic" -> unsubscribeFromTopic(args)
        "checkPermissions" -> checkPermissions()
        "requestPermissions" -> requestPermissions()
        "getToken" -> getToken()
        else -> CompletableDeferred().apply { completeExceptionally(IllegalArgumentException("Unknown method: $method")) }
    }

    override fun register(args: Map<String, Any>): Deferred<Map<String, String>> = Dispatchers.IO.async {
        val topics = (args["topics"] as? List<String>) ?: emptyList()

        // Request notification permission if needed (Android 13+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // Permission would be requested via ActivityCompat.requestPermissions
        }

        // Subscribe to topics
        topics.forEach { topic ->
            FirebaseMessaging.getInstance().subscribeToTopic(it)
                .addOnFailureListener { e ->
                    Log.w(TAG, "Failed to subscribe to topic: $topic", e)
                }
        }

        val token = FirebaseMessaging.getInstance().getToken().await()
        successResult(mapOf("token" to token ?: ""))
    }

    override fun unregister(): Deferred<Unit> = Dispatchers.IO.async {
        // Unsubscribe from all topics (optional)
        // In real implementation, track subscribed topics
        successResult(Unit)
    }

    override fun subscribeToTopic(args: Map<String, Any>): Deferred<Unit> = Dispatchers.IO.async {
        val topic = (args["topic"] as? String) ?: return errorResult("Topic required")
        FirebaseMessaging.getInstance().subscribeToTopic(topic)
            .addOnSuccessListener { Log.d(TAG, "Subscribed to topic: $topic") }
            .addOnFailureListener { e -> Log.e(TAG, "Failed to subscribe to $topic", e) }
        successResult(Unit)
    }

    override fun unsubscribeFromTopic(args: Map<String, Any>): Deferred<Unit> = Dispatchers.IO.async {
        val topic = (args["topic"] as? String) ?: return errorResult("Topic required")
        FirebaseMessaging.getInstance().unsubscribeFromTopic(topic)
            .addOnSuccessListener { Log.d(TAG, "Unsubscribed from topic: $topic") }
            .addOnFailureListener { e -> Log.e(TAG, "Failed to unsubscribe from $topic", e) }
        successResult(Unit)
    }

    override fun checkPermissions(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        val notifications = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            NotificationManagerCompat.from(context).areNotificationsEnabled()
        } else {
            true // Pre-Android 13, notifications are always enabled if app has permission
        }

        // FCM push permission is granted by default when app uses FCM
        val push = true

        successResult(mapOf("notifications" to notifications, "push" to push))
    }

    override fun requestPermissions(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // In real implementation, this would use ActivityCompat.requestPermissions
            // and wait for result via callback
        }
        checkPermissions().await()
    }

    override fun getToken(): Deferred<Map<String, String>> = Dispatchers.IO.async {
        val token = FirebaseMessaging.getInstance().getToken().await()
        successResult(mapOf("token" to token ?: ""))
    }

    /**
     * Show a local notification (for testing or in-app notifications)
     */
    fun showNotification(title: String, body: String, data: Map<String, String>? = null) {
        val builder = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)

        data?.forEach { (key, value) ->
            builder.addExtras(android.os.Bundle().apply { putString(key, value) })
        }

        NotificationManagerCompat.from(context).notify((System.currentTimeMillis() % Int.MAX_VALUE).toInt(), builder.build())
    }

    /**
     * Handle incoming FCM message (called from FirebaseMessagingService)
     */
    companion object {
        fun handleIncomingMessage(remoteMessage: com.google.firebase.messaging.RemoteMessage) {
            val title = remoteMessage.notification?.title ?: "Notification"
            val body = remoteMessage.notification?.body ?: ""
            val data = remoteMessage.data.toMutableMap()

            // Emit notificationReceived event to JS
            // In real implementation, this would use the event bridge
            Log.d("PushPlugin", "Received FCM message: $title - $body")
        }
    }
}