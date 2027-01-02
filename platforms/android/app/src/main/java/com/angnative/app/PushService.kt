package com.angnative.app

import android.content.Context
import android.os.Handler
import android.os.Looper
import com.google.firebase.FirebaseApp
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import org.json.JSONObject

class PushService : FirebaseMessagingService() {
  override fun onNewToken(token: String) {
    emit(JSONObject().put("type", "tokenReceived").put("token", token))
  }

  override fun onMessageReceived(message: RemoteMessage) {
    emit(JSONObject().put("type", "notificationReceived").put("id", message.messageId)
      .put("title", message.notification?.title).put("body", message.notification?.body)
      .put("data", JSONObject(message.data as Map<*, *>)))
  }

  companion object {
    private val main = Handler(Looper.getMainLooper())
    private val listeners = mutableSetOf<(JSONObject) -> Unit>()
    private val pending = ArrayDeque<JSONObject>()

    // Intent extras are untrusted. Only forward string data to app code.
    fun opened(intent: android.content.Intent) {
      val id = intent.getStringExtra("google.message_id") ?: return
      val data = JSONObject()
      intent.extras?.keySet()?.forEach { key ->
        if (!key.startsWith("google.") && !key.startsWith("gcm.") && key !in setOf("from", "collapse_key")) {
          intent.getStringExtra(key)?.let { data.put(key, it) }
        }
      }
      emit(JSONObject().put("type", "notificationOpened").put("id", id).put("data", data))
    }

    fun listen(callback: (JSONObject) -> Unit): () -> Unit {
      listeners.add(callback)
      while (pending.isNotEmpty()) callback(pending.removeFirst())
      return { listeners.remove(callback) }
    }

    fun emit(event: JSONObject) {
      main.post {
        if (listeners.isEmpty()) {
          if (pending.size >= 32) pending.removeFirst()
          pending.addLast(event)
        } else listeners.toList().forEach { it(event) }
      }
    }

    fun execute(context: Context, options: JSONObject, done: (JSONObject) -> Unit) {
      if (FirebaseApp.getApps(context).none { it.name == FirebaseApp.DEFAULT_APP_NAME }) {
        return done(failure("not_configured", "Add the Firebase configuration for this Android app"))
      }
      val messaging = FirebaseMessaging.getInstance()
      val action = options.getString("action")
      val task = when (action) {
        "register", "getToken" -> messaging.token
        "unregister" -> {
          messaging.isAutoInitEnabled = false
          messaging.deleteToken()
        }
        "subscribeToTopic" -> messaging.subscribeToTopic(options.getString("topic"))
        "unsubscribeFromTopic" -> messaging.unsubscribeFromTopic(options.getString("topic"))
        else -> return done(failure("unsupported", "Unknown push action"))
      }
      task.addOnCompleteListener {
        if (!it.isSuccessful) {
          done(failure("push_failed", it.exception?.message ?: "FCM operation cancelled"))
        } else {
          if (action == "register") messaging.isAutoInitEnabled = true
          done(JSONObject().put("success", true).put("token", it.result as? String))
        }
      }
    }
  }
}
