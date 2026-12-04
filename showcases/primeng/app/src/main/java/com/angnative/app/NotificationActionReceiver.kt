/**
 * NotificationActionReceiver.kt — Handles notification action clicks.
 */
package com.angnative.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class NotificationActionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context?, intent: Intent?) {
    val actionId = intent?.getStringExtra("action_id")
    val notificationId = intent?.getIntExtra("notification_id", -1)
  }
}