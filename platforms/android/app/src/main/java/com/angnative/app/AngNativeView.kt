/**
 * AngNativeView.kt — Native container for the Angular-driven Android shell.
 *
 * The UI is not hardcoded in Kotlin. A real Angular AOT bundle is read from the
 * app assets, executed in the Rust-owned QuickJS runtime, and the resulting
 * command batches are materialized as Android views by NativeViewFactory.
 * Taps are dispatched back through the runtime bridge to live Angular listeners.
 * No WebView is involved.
 */

package com.angnative.app

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.util.Log
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.widget.NestedScrollView
import androidx.fragment.app.FragmentActivity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import org.json.JSONObject

class AngNativeView(context: Context, attrs: AttributeSet? = null) :
  FrameLayout(context, attrs) {

  private val tag = "AngNative"
  private lateinit var jniBridge: JniBridge
  private var viewFactory: NativeViewFactory? = null
  private lateinit var statusView: TextView
  private var destroyed = false
  private var layoutWidthDp = 0f
  private var layoutHeightDp = 600f
  private var foldableObserver: FoldableObserver? = null
  private var foldableScope: CoroutineScope? = null
  private var foldableJob: Job? = null
  private var capabilityManager: CapabilityManager? = null
  private var hostCapabilities: HostCapabilities? = null
  private var latestQuote: String? = null
  private var marketPulseStreaming = false
  private var marketPulseLayout = false
  private var componentMetricsEnabled = false

  companion object {
    /** Angular's root component node id, emitted by the AOT renderer. */
    private const val ROOT_NODE_ID = 1L
    /** Stable counter asset name asserted by the instrumentation suite. */
    private const val BUNDLE_ASSET = "angnative-bundle.js"
    /** MarketPulse demo asset, staged separately by the Gradle build. */
    private const val MARKET_PULSE_ASSET = "market-pulse-bundle.js"
  }

  init {
    jniBridge = JniBridge(context)
    jniBridge.initHost()

    layoutParams = LayoutParams(
      LayoutParams.MATCH_PARENT,
      LayoutParams.MATCH_PARENT
    )
    setBackgroundColor(Color.parseColor("#F8FAFC"))
  }

  /** Boot the compiled Angular app into the native view tree. */
  fun loadAngularApp(initialQuote: String? = null, marketPulse: Boolean = initialQuote != null || hasMarketPulseBundle(), componentPreview: Boolean = false, federationDemo: Boolean = false) {
    removeAllViews()
    marketPulseLayout = marketPulse || federationDemo || componentPreview
    componentMetricsEnabled = !marketPulse

    val density = resources.displayMetrics.density
    fun toPx(dp: Int): Int = (dp * density).toInt()

    // Thin decorative shell. All visible app content comes from native ops
    // emitted by the Angular renderer inside the Rust runtime.
    val scrollView = NestedScrollView(context).apply {
      layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
      isFillViewport = true
      if (marketPulse) setBackgroundColor(Color.parseColor("#F1F6F3"))
    }
    val shell = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT
      )
      setPadding(toPx(16), toPx(16), toPx(16), toPx(24))
    }
    statusView = TextView(context).apply {
      textSize = 13f
      setTextColor(Color.parseColor("#64748B"))
      setPadding(0, 0, 0, toPx(8))
      if (marketPulse || componentPreview || federationDemo) visibility = View.GONE
    }
    val card = FrameLayout(context).apply {
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT
      )
      if (!marketPulse) {
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          cornerRadius = 18f * density
          setColor(Color.WHITE)
          setStroke(toPx(1), Color.parseColor("#E2E8F0"))
        }
        elevation = 4f * density
        setPadding(toPx(20), toPx(22), toPx(20), toPx(22))
      }
    }
    shell.addView(statusView)
    shell.addView(card)
    scrollView.addView(shell)
    addView(scrollView)

    var factory: NativeViewFactory? = null
    factory = NativeViewFactory(context, card, layoutFromHost = marketPulse || componentPreview || federationDemo) { nodeId ->
      dispatchClickWithAncestors(nodeId, factory)
    }
    factory.onFormEvent = { id, event, target ->
      if (!destroyed) {
        val invoked = jniBridge.dispatchNativeEvent(id, event, target)
        hostCapabilities?.drain()
        if (invoked > 0) post { if (!destroyed) applyAngularLayout() }
      }
    }
    viewFactory = factory
    jniBridge.viewFactory = factory
    factory.setRootNode(ROOT_NODE_ID)

    // Initialize foldable observer
    initFoldableObserver()

    // Initialize capability manager
    val activity = context as? FragmentActivity
    if (activity != null) {
      capabilityManager = CapabilityManager(context, activity, jniBridge)
    }

    try {
      val bundleAsset = if (marketPulse) MARKET_PULSE_ASSET else BUNDLE_ASSET
      // Boot from the honest pre-stream payload. The socket starts only after
      // the bundle is live; no REST fetch and no seeded bars happen at boot.
      val bootQuote = initialQuote ?: if (marketPulse) MarketPulseFeed.initialPayload() else null
      bootQuote?.let { latestQuote = it }
      hostCapabilities = HostCapabilities(jniBridge, capabilityManager)
      val bundle = when {
        federationDemo -> readAngularBundle("federation.js")
        componentPreview -> "0;"
        else -> readAngularBundle(bundleAsset)
      }
      val rc = jniBridge.loadScript(bundle)
      if (rc != 0) {
        throw IllegalStateException("QuickJS rejected the Angular bundle (rc=$rc)")
      }
      // JS may have queued async fetch/timer work while the bundle booted.
      hostCapabilities?.drain()

      if (marketPulse) {
        fun layoutViewport(width: Int, height: Int) {
          if (destroyed || width <= 0 || height <= 0) return
          val widthPx = (width - shell.paddingLeft - shell.paddingRight).coerceIn(1, toPx(1100))
          val params = card.layoutParams as LinearLayout.LayoutParams
          if (params.width != widthPx) {
            params.width = widthPx
            params.gravity = Gravity.CENTER_HORIZONTAL
            card.layoutParams = params
          }
          layoutWidthDp = widthPx / density
          layoutHeightDp = height / density
          val fontScale = resources.configuration.fontScale
          val rc = jniBridge.loadScript(
            "if (typeof __marketPulseSetViewport === 'function') " +
              "__marketPulseSetViewport($layoutWidthDp, $layoutHeightDp, $fontScale); 0;"
          )
          if (rc == 0) applyAngularLayout()
          else Log.w(tag, "MarketPulse viewport update failed: ${jniBridge.lastErrorJson()}")
        }
        scrollView.addOnLayoutChangeListener { _, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom ->
          if (right - left != oldRight - oldLeft || bottom - top != oldBottom - oldTop) {
            layoutViewport(right - left, bottom - top)
          }
        }
        if (scrollView.width > 0) layoutViewport(scrollView.width, scrollView.height)
      } else {
        fun resize(width: Int, height: Int) {
          if (destroyed || width <= 0 || height <= 0) return
          layoutWidthDp = (width - shell.paddingLeft - shell.paddingRight).coerceAtLeast(1) / density
          layoutHeightDp = height / density
          jniBridge.loadScript("globalThis.__angnativeWidth=$layoutWidthDp; globalThis.__angnativeResize?.($layoutWidthDp); 0;")
          if (jniBridge.nodeCount() > 0) applyAngularLayout()
        }
        scrollView.addOnLayoutChangeListener { _, l, t, r, b, _, _, _, _ -> resize(r - l, b - t) }
        resize(resources.displayMetrics.widthPixels, resources.displayMetrics.heightPixels)
      }

      val plusId = factory.findButtonIdByText("+")
      if (marketPulse && bootQuote != null) {
        applyHostQuote(bootQuote, announce = false)
      } else {
        statusView.text = "Angular in Rust: nodes=${jniBridge.nodeCount()} rc=$rc plusNode=$plusId"
      }
      card.tag = "angular-native-ui"
      plusId?.let { card.setTag(0x7F000001, it) }
      Log.i(tag, "Angular boot complete. nodes=${jniBridge.nodeCount()} plusNode=$plusId")
      if (marketPulse) startMarketPulseStreaming()
    } catch (e: Exception) {
      statusView.visibility = View.VISIBLE
      statusView.text = "Angular bundle unavailable: ${e.message}"
      Log.e(tag, "Angular boot failed", e)
    }
  }

  /**
   * Angular may register (click) on a component host above the tappable view,
   * so walk the native ancestor chain until a listener actually responds.
   */
  private fun dispatchClickWithAncestors(nodeId: Long, factory: NativeViewFactory?) {
    var current: Long? = nodeId
    var hops = 0
    while (current != null && current != 0L && hops < 32) {
      val action = factory?.actionOf(current)
      val isRefresh = action == "refresh"
      if (isRefresh) refreshFromCache()
      // na-pressable listens for `press`; keep `click` for existing (click) bindings.
      val clicked = jniBridge.dispatchNativeEvent(current, "click")
      val pressed = if (clicked == 0) jniBridge.dispatchNativeEvent(current, "press") else 0
      // The JS event handler may have queued an async fetch or a real timer.
      hostCapabilities?.drain()
      if (marketPulseLayout && (clicked > 0 || pressed > 0)) applyAngularLayout()
      Log.i(
        tag,
        "Angular tap node=$current action=$action click=$clicked press=$pressed refresh=$isRefresh",
      )
      if (clicked > 0 || pressed > 0 || isRefresh) break
      current = factory?.parentOf(current)
      hops++
    }
  }

  private fun applyAngularLayout() {
    val factory = viewFactory ?: return
    if (layoutWidthDp <= 0f) return
    val layoutJson = jniBridge.runLayout(layoutWidthDp, layoutHeightDp)
    if (factory.applyLayoutResult(layoutJson)) {
      if (componentMetricsEnabled) {
        jniBridge.loadScript("globalThis.__angnativeFrames?.(($layoutJson).nodes); 0;")
      }
    } else {
      Log.w(tag, "Angular layout was not applied: $layoutJson; ${jniBridge.lastError()}")
    }
  }

  /** Start the socket stream only after the Angular bundle is booted. */
  private fun startMarketPulseStreaming() {
    if (marketPulseStreaming || destroyed) return
    marketPulseStreaming = true
    MarketPulseFeed.startStreaming { quote -> applyHostQuote(quote) }
  }

  /** Refresh uses the latest cached socket payload; it never opens REST. */
  private fun refreshFromCache() {
    if (destroyed) return
    applyHostQuote(MarketPulseFeed.latestPayload())
  }

  /**
   * Push a quote into the existing Angular signal/native nodes. No views are
   * created here: `__marketPulseApplyQuote` mutates the already-booted tree.
   */
  private fun applyHostQuote(quoteJson: String, announce: Boolean = true) {
    if (destroyed) return
    latestQuote = quoteJson
    if (announce) {
      val quoted = JSONObject.quote(quoteJson)
      val script = """
        if (typeof __marketPulseApplyQuote === 'function') __marketPulseApplyQuote($quoted);
        0;
      """.trimIndent()
      val rc = jniBridge.loadScript(script)
      if (rc != 0) {
        Log.e(tag, "MarketPulse quote push failed (rc=$rc): ${jniBridge.lastError()}")
        return
      }
    }
    applyAngularLayout()

    val quote = runCatching { JSONObject(quoteJson) }.getOrNull()
    val feed = quote?.optString("feed")?.takeIf { it.isNotBlank() } ?: "unknown feed"
    val bars = quote?.optJSONArray("bars")?.length() ?: 0
    val fresh = quote?.optBoolean("fresh", false) == true
    val state = quote?.optString("streamState")?.takeIf { it.isNotBlank() } ?: "connecting"
    val error = quote?.optString("error")?.takeIf { it.isNotBlank() }
    val freshness = if (fresh) "fresh" else if (bars > 0) "last-good" else "waiting"

    Log.i(
      tag,
      "MarketPulse $freshness quote pushed: bars=$bars state=$state feed=$feed " +
        "error=${error ?: "none"}",
    )
  }

  /** True when the MarketPulse demo bundle was staged into app assets. */
  fun hasMarketPulseBundle(): Boolean =
    context.assets.list("")?.contains(MARKET_PULSE_ASSET) == true

  private fun readAngularBundle(asset: String): String = try {
    context.assets.open(asset).bufferedReader().use { it.readText() }
  } catch (e: Exception) {
    throw IllegalStateException(
      "Angular bundle '$asset' is missing; run the matching pnpm compile/bundle script",
      e
    )
  }

  /** Compatibility aliases used by older tooling/scripts. */
  fun loadDemoApp() {
    loadAngularApp()
  }

  @Deprecated("The shell now boots a compiled Angular bundle; use loadAngularApp().")
  fun loadHelloWorldApp() {
    loadAngularApp()
  }

  fun onResume() {}
  fun onPause() {}

  /** Last payload delivered by the host adapter (diagnostics/E2E assertions). */
  fun lastQuote(): String? = latestQuote

  /** Dev-only HMR reload entry point; JniBridge marshals to the owner thread. */
  fun reloadModule(moduleId: String, source: String): Int {
    val result = jniBridge.hmrReload(moduleId, source)
    if (result == 0) post {
      if (!destroyed) {
        applyAngularLayout()
        hostCapabilities?.drain()
      }
    }
    return result
  }

  /** Last runtime-bridge error as JSON, for dev HMR diagnostics. */
  fun lastErrorJson(): String = jniBridge.lastErrorJson()

  fun destroy() {
    destroyed = true
    if (marketPulseStreaming) MarketPulseFeed.stopStreaming()
    marketPulseStreaming = false
    hostCapabilities?.cancelAll()
    hostCapabilities = null
    // Stop foldable observer
    foldableJob?.cancel()
    foldableJob = null
    foldableScope = null
    foldableObserver?.stop()
    foldableObserver = null
    // Destroy capability manager
    capabilityManager?.destroy()
    capabilityManager = null
    jniBridge.destroyHost()
    viewFactory?.clear()
    viewFactory = null
    removeAllViews()
  }

  /** Execute a capability request from the JS runtime. */
  fun executeCapability(requestId: Int, capability: String, optionsJson: String?) {
    capabilityManager?.let { mgr ->
      val callback = object : CapabilityCallback {
        override val requestId: Int = requestId
        override val capability: String = capability
      }
      mgr.executeCapability(requestId, capability, optionsJson, callback)
    }
  }

  /** Initialize foldable observer using Jetpack WindowManager. */
  private fun initFoldableObserver() {
    foldableObserver = FoldableObserver(context)
    foldableScope = CoroutineScope(Dispatchers.Main)
    foldableJob = foldableScope?.launch {
      foldableObserver?.start { posture, bounds ->
        pushPostureToAngular(posture, bounds)
      }
    }
  }

  /** Push foldable posture change to Angular runtime. */
  private fun pushPostureToAngular(posture: FoldingPosture, bounds: FoldingBounds?) {
    if (destroyed) return
    val postureJson = JSONObject().apply {
      put("type", "foldable_posture_change")
      put("posture", posture.name)
      bounds?.let { b ->
        put("bounds", JSONObject().apply {
          put("left", b.left)
          put("top", b.top)
          put("right", b.right)
          put("bottom", b.bottom)
          put("orientation", b.orientation.name)
        })
      }
    }.toString()

    // Execute JS to notify Angular of posture change
    val script = """
      if (typeof __angnativeOnFoldablePostureChange === 'function') {
        __angnativeOnFoldablePostureChange(${JSONObject.quote(postureJson)});
      }
      0;
    """.trimIndent()
    jniBridge.loadScript(script)
    Log.i(tag, "Foldable posture pushed to Angular: ${posture.name}")
  }

  /** Handle keyboard navigation from MainActivity. */
  override fun onKeyDown(keyCode: Int, event: android.view.KeyEvent): Boolean {
    return viewFactory?.onKeyDown(keyCode, event) ?: false
  }
}
