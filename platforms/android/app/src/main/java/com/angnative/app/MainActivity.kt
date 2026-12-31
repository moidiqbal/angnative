/**
 * MainActivity.kt — Entry point for the AngNative Android shell.
 *
 * Hosts the AngNativeView which renders the native view tree via JNI
 * to the Rust host (angnative-host-ffi C ABI).
 */

package com.angnative.app

import android.graphics.Color
import android.os.Bundle
import android.view.Window
import android.view.WindowManager
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : AppCompatActivity() {

  private lateinit var angNativeView: AngNativeView
  private var hmrSubscriber: HmrDevSubscriber? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    WindowCompat.setDecorFitsSystemWindows(window, true)
    supportActionBar?.hide()

    // Initialize the AngNative native host
    AngNativeApp.initialize(applicationContext)

    // Create the native view that bridges to the Rust host
    angNativeView = AngNativeView(this)
    setContentView(angNativeView)

    // Opt-in dev wiring: `adb reverse tcp:5173 tcp:5173` then launch with
    // `--ez hmr true`. Not enabled in normal builds; no device claim is made.
    val debug = applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0
    val baseUrl = intent.getStringExtra("hmrBaseUrl") ?: "http://10.0.2.2:5173"
    val hmr = debug && intent.getBooleanExtra("hmr", false) &&
        Regex("""http://(127\.0\.0\.1|localhost|10\.0\.2\.2):[0-9]{1,5}/?""").matches(baseUrl)
    val preview = hmr && intent.getBooleanExtra("hmrComponent", false)
    if (savedInstanceState == null) PushService.opened(intent)
    // Boot immediately with the honest pre-stream payload. Market data comes
    // only from the Coinbase Exchange WebSocket started by AngNativeView after
    // the bundle boots; there is no host-side REST fetch or seeded history.
    val skipMarketPulse = intent.getBooleanExtra("skipMarketPulse", false)
    if (debug && !hmr && intent.getBooleanExtra("federationDemo", false)) {
      angNativeView.loadAngularApp(marketPulse = false, federationDemo = true)
    } else if (preview) {
      angNativeView.loadAngularApp(marketPulse = false, componentPreview = true)
    } else if (!skipMarketPulse && angNativeView.hasMarketPulseBundle()) {
      window.statusBarColor = Color.parseColor("#163B32")
      window.navigationBarColor = Color.parseColor("#F1F6F3")
      WindowInsetsControllerCompat(window, window.decorView).apply {
        isAppearanceLightStatusBars = false
        isAppearanceLightNavigationBars = true
      }
      angNativeView.loadAngularApp(MarketPulseFeed.initialPayload())
    } else {
      angNativeView.loadAngularApp(marketPulse = false)
    }

    if (hmr) {
      hmrSubscriber = HmrDevSubscriber(
        baseUrl,
        { id, source -> angNativeView.reloadModule(id, source) },
        { angNativeView.lastErrorJson() },
        componentPreview = preview,
      ).also { it.start() }
    }
  }

  override fun onNewIntent(intent: android.content.Intent) {
    super.onNewIntent(intent)
    PushService.opened(intent)
  }

  override fun onResume() {
    super.onResume()
    angNativeView.onResume()
  }

  override fun onPause() {
    super.onPause()
    angNativeView.onPause()
  }

  override fun onDestroy() {
    hmrSubscriber?.stop()
    hmrSubscriber = null
    super.onDestroy()
    angNativeView.destroy()
  }
}
