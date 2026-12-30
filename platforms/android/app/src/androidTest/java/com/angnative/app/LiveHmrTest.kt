package com.angnative.app

import android.content.Intent
import android.graphics.Rect
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import android.widget.TextView
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeNotNull
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit

/** Driven by scripts/verify-hmr-android.mjs. Observe the actual Android view during draw. */
@RunWith(AndroidJUnit4::class)
class LiveHmrTest {
    @Test
    fun drawsEachReplacement() {
        val url = InstrumentationRegistry.getArguments().getString("hmrBaseUrl")
        assumeNotNull(url)
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val intent = Intent(context, MainActivity::class.java)
            .putExtra("skipMarketPulse", true)
            .putExtra("hmr", true)
            .putExtra("hmrBaseUrl", url)
        val draws = LinkedBlockingQueue<String>()
        ActivityScenario.launch<MainActivity>(intent).use { scenario ->
            lateinit var listener: ViewTreeObserver.OnDrawListener
            lateinit var root: View
            scenario.onActivity { activity ->
                root = activity.findViewById(android.R.id.content)
                val card = checkNotNull(root.findViewWithTag<View>("angular-native-ui"))
                val node = checkNotNull(card.getTag(0x7F000001) as? Long)
                val button = checkNotNull(plusView(card))
                var previous = "+"
                listener = ViewTreeObserver.OnDrawListener {
                    val text = button.text.toString()
                    if (text != previous && button.isShown && button.getGlobalVisibleRect(Rect())) {
                        previous = text
                        Log.i("AngHmrProbe", "draw=$text")
                        draws.offer(text)
                    }
                }
                root.viewTreeObserver.addOnDrawListener(listener)
                Log.i("AngHmrProbe", "node=$node")
            }
            try {
                // Warm-up, ten measured saves and a disconnected save replayed on reconnect.
                for (version in 1..12) {
                    assertEquals("generation $version", "H$version", draws.poll(45, TimeUnit.SECONDS))
                }
                assertTrue("unexpected extra draw", draws.isEmpty())
            } finally {
                scenario.onActivity { root.viewTreeObserver.removeOnDrawListener(listener) }
            }
        }
    }

    private fun plusView(view: View): TextView? {
        if (view is TextView && view.text.toString() == "+") return view
        if (view is ViewGroup) {
            for (index in 0 until view.childCount) {
                plusView(view.getChildAt(index))?.let { return it }
            }
        }
        return null
    }
}
