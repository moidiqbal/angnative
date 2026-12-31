package com.angnative.app

import android.content.Intent
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test

class FederationTest {
  private fun texts(root: View): List<TextView> = when (root) {
    is TextView -> listOf(root)
    is ViewGroup -> (0 until root.childCount).flatMap { texts(root.getChildAt(it)) }
    else -> emptyList()
  }

  @Test fun switchesPackagedRemotesWithoutLeavingStaleContent() {
    val runner = InstrumentationRegistry.getInstrumentation()
    val context = runner.targetContext
    assumeTrue(context.assets.list("")?.contains("federation.js") == true)
    val intent = Intent(context, MainActivity::class.java).putExtra("federationDemo", true)
    ActivityScenario.launch<MainActivity>(intent).use { scenario ->
      repeat(9) { i ->
        runner.waitForIdleSync()
        scenario.onActivity { activity ->
          val views = texts(activity.window.decorView)
          val finance = i % 2 == 0
          val heading = views.single { it !is Button && it.text.toString() in listOf("Finance", "Inventory") }
          val detail = views.single { it.text.toString() in listOf("12 invoices pending", "38 items in stock") }
          assertEquals(if (finance) "Finance" else "Inventory", heading.text.toString())
          assertEquals(if (finance) "12 invoices pending" else "38 items in stock", detail.text.toString())
          assertTrue("Overlapping views on switch $i", detail.top >= heading.bottom && heading.height > 0)
          val next = if (finance) "Inventory" else "Finance"
          views.single { it is Button && it.text.toString() == next }.performClick()
        }
      }
    }
  }
}
