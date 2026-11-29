package com.angnative.ui.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Pure-JVM tests: no View construction, no device or OS-theme behavior. */
class ThemeSwitchCodecTest {

  @Test
  fun every_named_preset_resolves_as_known() {
    for ((name, theme) in DesignTokens.ALL) {
      val resolved = ThemeSwitchCodec.resolve(name)
      assertTrue(name, resolved.known)
      assertEquals(name, theme, resolved.theme)
    }
  }

  @Test
  fun unknown_name_is_reported_and_falls_back() {
    val resolved = ThemeSwitchCodec.resolve("not-a-theme")
    assertFalse(resolved.known)
    assertEquals("not-a-theme", resolved.name)
    assertEquals(NativeUiTheme.DEFAULT, resolved.theme)
  }
}
