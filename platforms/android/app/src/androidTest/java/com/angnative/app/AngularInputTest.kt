package com.angnative.app

import android.widget.EditText
import android.widget.FrameLayout
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertEquals
import org.junit.Test

class AngularInputTest {
  @Test fun editsEmitTargetValueButModelWritesDoNotEcho() {
    val runner = InstrumentationRegistry.getInstrumentation()
    runner.runOnMainSync {
      val context = runner.targetContext
      val factory = NativeViewFactory(context, FrameLayout(context))
      val inputs = mutableListOf<String>()
      factory.onFormEvent = { _, type, target ->
        if (type == "input") inputs.add(target.getString("value"))
      }
      factory.onNativeCreateView(1, "TextInput")
      factory.onNativeSetProps(1, """{"properties":{"value":"first"}}""")
      val input = factory.viewFor(1) as EditText
      assertEquals("first", input.text.toString())
      input.append("!")
      input.text.clear()
      assertEquals(listOf("first!", ""), inputs)
    }
  }
}
