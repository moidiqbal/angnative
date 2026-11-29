package com.angnative.ui.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Pure-JVM tests — no emulator needed. */
class DesignTokensTest {

  @Test
  fun all_six_presets_are_distinct() {
    val colors = DesignTokens.ALL.map { it.second.buttonBackground }
    assertEquals(6, colors.toSet().size)
  }

  @Test
  fun cupertino_preset_resolves_by_name() {
    assertEquals(DesignTokens.CUPERTINO, DesignTokens.byName("cupertino"))
    assertTrue(DesignTokens.ALL.any { it.first == "cupertino" })
  }

  @Test
  fun all_presets_have_valid_text_and_button_colors() {
    for ((name, theme) in DesignTokens.ALL) {
      assertTrue("$name text color is opaque", (theme.textColor.toLong() and 0xFF000000L) == 0xFF000000L)
      assertEquals("$name button text", StyleCodec.WHITE, theme.buttonTextColor)
      assertNotEquals("$name button bg vs text", theme.buttonTextColor, theme.buttonBackground)
    }
  }

  @Test
  fun presets_use_positive_sizes() {
    for ((name, theme) in DesignTokens.ALL) {
      assertTrue("$name text size", theme.textSizeSp in 12f..24f)
      assertTrue("$name button size", theme.buttonTextSizeSp in 12f..20f)
      assertTrue("$name corner radius", theme.buttonCornerRadiusDp in 0f..32f)
    }
  }

  @Test
  fun by_name_resolves_every_preset_and_falls_back() {
    for ((name, theme) in DesignTokens.ALL) {
      assertEquals(theme, DesignTokens.byName(name))
    }
    assertEquals(NativeUiTheme.DEFAULT, DesignTokens.byName("does-not-exist"))
  }

  @Test
  fun copy_override_is_a_distinct_theme() {
    val custom = DesignTokens.byName("material").copy(buttonAllCaps = true)
    assertEquals(true, custom.buttonAllCaps)
    assertNotEquals(DesignTokens.MATERIAL_3.buttonAllCaps, custom.buttonAllCaps)
  }
}
