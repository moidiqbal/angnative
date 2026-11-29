/**
 * HmrDevSubscriber.kt — opt-in dev-only SSE subscriber for the Android shell.
 *
 * Listens to the CLI dev server's NAMED `hmr` event, fetches the versioned
 * native bundle, wraps its exported hmrModule for the embedded QuickJS shim,
 * and calls `hmrReload` through the JniBridge safe wrapper (which marshals to
 * the bridge owner/main thread). This is product call-site wiring only: no
 * device/emulator reload was executed in Phase 0.7.2.
 */

package com.angnative.app

import android.util.Log
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

class HmrDevSubscriber(
  private val baseUrl: String,
  private val reload: (moduleId: String, source: String) -> Int,
  private val lastError: () -> String = { "" },
) {
  @Volatile
  private var running = false
  private var worker: Thread? = null

  fun start() {
    if (running) return
    running = true
    worker = Thread { consume() }.apply {
      isDaemon = true
      name = "angnative-hmr-dev"
      start()
    }
  }

  fun stop() {
    running = false
    worker?.interrupt()
    worker = null
  }

  private fun consume() {
    var connection: HttpURLConnection? = null
    try {
      val endpoint = URL("${baseUrl.trimEnd('/')}/hmr")
      connection = endpoint.openConnection() as HttpURLConnection
      connection.setRequestProperty("Accept", "text/event-stream")
      connection.connectTimeout = 5_000
      connection.readTimeout = 0
      Log.i(TAG, "connected to ${endpoint}")
      val reader = BufferedReader(InputStreamReader(connection.inputStream))
      var namedEvent = ""
      while (running) {
        val line = reader.readLine() ?: break
        when {
          line.startsWith("event:") -> namedEvent = line.removePrefix("event:").trim()
          line.startsWith("data:") && namedEvent == "hmr" -> {
            namedEvent = ""
            applyUpdate(JSONObject(line.removePrefix("data:").trim()))
          }
        }
      }
    } catch (err: Exception) {
      if (running) Log.w(TAG, "HMR stream stopped: ${err.message}")
    } finally {
      connection?.disconnect()
    }
  }

  private fun applyUpdate(update: JSONObject) {
    val moduleId = update.getString("moduleId")
    val nativePath = update.getJSONObject("bundles").getString("native")
    val source = URL(baseUrl.trimEnd('/') + nativePath).readText()
    val rc = reload(moduleId, source + glueFor(moduleId))
    if (rc != 0) Log.w(TAG, "hmrReload module=$moduleId rc=$rc error=${lastError()}")
    else Log.i(TAG, "hmrReload module=$moduleId ok")
  }

  /**
   * The dev IIFE exports `hmrModule` but does not call the shim itself. Register
   * on first reload, replace afterwards; the shim is idempotent and state survives.
   */
  private fun glueFor(moduleId: String): String {
    val id = JSONObject.quote(moduleId)
    return """
      ;(function(){
        var m = globalThis.__angnativeDevModule && globalThis.__angnativeDevModule.hmrModule;
        if (!m) return;
        var h = globalThis.__angnativeHmr;
        if (!h) return;
        if (!h.register($id, m.factory, m.hooks)) { h.replace($id, m.factory, m.hooks); }
      })();
    """.trimIndent()
  }

  private companion object {
    const val TAG = "AngNativeHmr"
  }
}
