package com.angnative.ui.core

import android.view.View
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** Pure-JVM tests — no View construction, no device accessibility claim. */
class AccessibilityCodecTest {

  @Test
  fun label_and_hint_map_to_content_description() {
    assertEquals("Save item", AccessibilityCodec.decode("attr:aria-label", "Save item")?.contentDescription)
    assertEquals("Saves", AccessibilityCodec.decode("attr:hint", "Saves")?.contentDescription)
  }

  @Test
  fun role_maps_to_importance_without_device_behavior() {
    assertEquals(
      View.IMPORTANT_FOR_ACCESSIBILITY_YES,
      AccessibilityCodec.decode("attr:role", "button")?.importantForAccessibility
    )
    assertEquals(
      View.IMPORTANT_FOR_ACCESSIBILITY_NO,
      AccessibilityCodec.decode("attr:role", "presentation")?.importantForAccessibility
    )
  }

  @Test
  fun unknown_keys_are_ignored() {
    assertNull(AccessibilityCodec.decode("attr:other", "x"))
    assertNull(AccessibilityCodec.decode("color", "#fff"))
  }
}
