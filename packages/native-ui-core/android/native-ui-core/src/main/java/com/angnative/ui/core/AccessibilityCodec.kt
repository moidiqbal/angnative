/**
 * AccessibilityCodec.kt — pure decode of contract-level accessibility keys.
 *
 * This maps wire property keys to Android view fields, but it does NOT claim
 * TalkBack/VoiceOver, keyboard navigation or any device accessibility testing.
 * The decode is pure JVM so it can be unit-tested without a View instance.
 */
package com.angnative.ui.core

import android.view.View

data class AccessibilityUpdate(
  val contentDescription: String? = null,
  val importantForAccessibility: Int? = null,
)

object AccessibilityCodec {
  fun decode(key: String, value: String): AccessibilityUpdate? = when (key) {
    "attr:aria-label", "attr:hint" -> AccessibilityUpdate(contentDescription = value)
    "attr:role" -> AccessibilityUpdate(
      importantForAccessibility = if (value.equals("none", ignoreCase = true) ||
        value.equals("presentation", ignoreCase = true)
      ) {
        View.IMPORTANT_FOR_ACCESSIBILITY_NO
      } else {
        View.IMPORTANT_FOR_ACCESSIBILITY_YES
      }
    )
    else -> null
  }
}
