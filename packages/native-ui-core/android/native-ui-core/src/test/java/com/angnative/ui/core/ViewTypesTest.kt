package com.angnative.ui.core

import org.junit.Assert.assertEquals
import org.junit.Test

/** Pure-JVM view-type mapping; no View construction or device claim. */
class ViewTypesTest {

  @Test
  fun promoted_primitives_have_dedicated_view_kinds() {
    assertEquals(NativeViewKind.CHART, ViewTypes.kindFor("Custom:na-chart"))
    assertEquals(NativeViewKind.CALENDAR, ViewTypes.kindFor("Custom:na-calendar"))
    assertEquals(NativeViewKind.RICH_TEXT, ViewTypes.kindFor("Custom:na-rich-text"))
    assertEquals(NativeViewKind.CARD, ViewTypes.kindFor("Custom:na-card"))
    assertEquals(NativeViewKind.PLAIN, ViewTypes.kindFor("Custom:na-unknown"))
  }

  @Test
  fun stock_types_are_unchanged() {
    assertEquals(NativeViewKind.CONTAINER, ViewTypes.kindFor("View"))
    assertEquals(NativeViewKind.TEXT, ViewTypes.kindFor("Text"))
    assertEquals(NativeViewKind.BUTTON, ViewTypes.kindFor("Button"))
  }
}
