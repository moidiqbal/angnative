/**
 * MainActivity.kt — Entry point for the AngNative Android shell.
 *
 * Hosts the AngNativeView which renders the native view tree via JNI
 * to the Rust host (angnative-host-ffi C ABI).
 */

package com.angnative.app

import android.os.Bundle
import android.view.Window
import android.view.WindowManager
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat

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

    // Boot the compiled Angular AOT bundle into the native view tree
    angNativeView.loadAngularApp()

    // Opt-in dev wiring: `adb reverse tcp:5173 tcp:5173` then launch with
    // `--ez hmr true`. Not enabled in normal builds; no device claim is made.
    if (intent.getBooleanExtra("hmr", false)) {
      val baseUrl = intent.getStringExtra("hmrBaseUrl") ?: "http://10.0.2.2:5173"
      hmrSubscriber = HmrDevSubscriber(
        baseUrl,
        { moduleId: String, source: String -> angNativeView.reloadModule(moduleId, source) },
        { angNativeView.lastErrorJson() },
      ).also { it.start() }
    }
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
