/**
 * HmrDevSubscriber.kt — opt-in dev-only SSE subscriber for the Android shell.
 *
 * Listens to the CLI dev server's NAMED `hmr` event, fetches the versioned
 * native bundle, wraps its exported hmrModule for the embedded QuickJS shim,
 * and calls `hmrReload` through the JniBridge safe wrapper (which marshals to
 * the bridge owner/main thread). The device round trip was verified on
 * CPH2551 in 2026-11-29; this version adds reconnect/back-off so a dropped
 * dev-server connection does not silently disable HMR.
 */

package com.angnative.app

import android.util.Log
import java.io.BufferedReader
import java.io.IOException
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

class HmrDevSubscriber(
  private val baseUrl: String,
  private val reload: (moduleId: String, source: String) -> Int,
  private val lastError: () -> String = { "" },
  private val componentPreview: Boolean = false,
) {
  @Volatile
  private var running = false
  private var lastAppliedVersion = if (componentPreview) -1L else 0L
  private var worker: Thread? = null
  @Volatile
  private var activeConnection: HttpURLConnection? = null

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
    // readLine() with readTimeout=0 does not unblock on interrupt; closing the
    // connection is what actually releases the worker thread.
    activeConnection?.disconnect()
    activeConnection = null
    worker?.interrupt()
    worker = null
  }

  private fun consume() {
    var failures = 0
    while (running) {
      try {
        streamOnce()
        failures = 0
      } catch (err: Exception) {
        if (!running) break
        failures += 1
        val delayMs = minOf(500L * failures, MAX_RECONNECT_DELAY_MS)
        Log.w(TAG, "HMR stream stopped (${err.message}); retry ${failures} in ${delayMs}ms")
        try {
          Thread.sleep(delayMs)
        } catch (_: InterruptedException) {
          break
        }
      }
    }
  }

   private fun streamOnce() {
     var connection: HttpURLConnection? = null
     try {
       val endpoint = URL("${baseUrl.trimEnd('/')}/hmr")
       connection = endpoint.openConnection() as HttpURLConnection
       connection.setRequestProperty("Accept", "text/event-stream")
       // Tell the dev server the last version we applied so a missed event can
       // be replayed from the immutable versioned bundle.
       connection.setRequestProperty("Last-Event-ID", lastAppliedVersion.coerceAtLeast(0).toString())
       connection.connectTimeout = 5_000
       connection.readTimeout = 0
       activeConnection = connection
       Log.i(TAG, "connected to ${endpoint}")
       val reader = BufferedReader(InputStreamReader(connection.inputStream))
       var namedEvent = ""
       while (running) {
         // EOF is a dropped connection, not a clean exit: let consume() back off.
         val line = reader.readLine() ?: throw IOException("HMR stream closed")
         when {
           line.startsWith(":") -> {
             // Heartbeat/comment line - ignore but confirms connection is alive
             Log.v(TAG, "HMR heartbeat: $line")
           }
           line.startsWith("event:") -> namedEvent = line.removePrefix("event:").trim()
           line.startsWith("data:") && namedEvent == "ready" && componentPreview -> {
             namedEvent = ""
             val ready = JSONObject(line.removePrefix("data:").trim())
             val version = ready.getLong("version")
             if (lastAppliedVersion != version) {
               applyUpdate(ready.put("moduleId", ready.optString("moduleId", "root"))
                 .put("bundles", JSONObject().put("native", "/dev-bundle.native.js?v=$version")))
               lastAppliedVersion = version
             }
           }
           line.startsWith("data:") && namedEvent == "hmr" -> {
             namedEvent = ""
             val update = JSONObject(line.removePrefix("data:").trim())
             if (componentPreview && update.getLong("version") <= lastAppliedVersion) continue
             // Only advance the replay cursor after a successful reload. A failed
             // fetch/reload keeps the same Last-Event-ID so the server replays it.
             applyUpdate(update)
             lastAppliedVersion = update.optLong("version", lastAppliedVersion)
           }
         }
       }
     } finally {
       connection?.disconnect()
       if (activeConnection === connection) activeConnection = null
     }
   }

  private fun applyUpdate(update: JSONObject) {
    val moduleId = update.getString("moduleId")
    val nativePath = update.getJSONObject("bundles").getString("native")
    val source = URL(baseUrl.trimEnd('/') + nativePath).readText()
    val rc = reload(moduleId, source + glueFor(moduleId))
    if (rc != 0) {
      val error = lastError()
      Log.w(TAG, "hmrReload module=$moduleId rc=$rc error=$error")
      throw IOException("hmrReload rc=$rc error=$error")
    }
    Log.i(TAG, "hmrReload module=$moduleId ok")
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
    const val MAX_RECONNECT_DELAY_MS = 5_000L
  }
}
