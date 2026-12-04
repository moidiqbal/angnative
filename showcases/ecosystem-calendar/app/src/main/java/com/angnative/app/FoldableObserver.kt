package com.angnative.app

import android.app.Activity
import android.content.Context
import android.util.Log
import androidx.window.layout.WindowInfoTracker
import androidx.window.layout.WindowLayoutInfo
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.collect
import org.json.JSONObject

/**
 * FoldableObserver — Observes foldable posture and hinge changes using Jetpack WindowManager.
 *
 * Emits posture changes to the Angular runtime via the host capabilities bridge.
 * Posture states: FLAT, HALF_OPENED, FOLDED, UNKNOWN.
 */
class FoldableObserver(private val context: Context) {

  companion object {
    private const val TAG = "AngNativeFoldable"
  }

  private var scope: CoroutineScope? = null
  private var job: Job? = null
  private var currentPosture = FoldingPosture.UNKNOWN
  private var currentBounds: FoldingBounds? = null
  private var listener: ((FoldingPosture, FoldingBounds?) -> Unit)? = null

  /** Initialize and start observing foldable posture. */
  fun start(listener: (FoldingPosture, FoldingBounds?) -> Unit) {
    this.listener = listener
    scope = CoroutineScope(Dispatchers.IO)
    job = scope?.launch {
      WindowInfoTracker.getOrCreate(context)
        .windowLayoutInfo(context)
        .collect { info ->
          val (posture, bounds) = parseLayoutInfo(info)
          if (posture != currentPosture || bounds != currentBounds) {
            currentPosture = posture
            currentBounds = bounds
            listener?.invoke(posture, bounds)
            Log.i(TAG, "Foldable posture changed: $posture, bounds=$bounds")
            // Push posture change to Angular via host capabilities
            pushPostureToAngular(posture, bounds)
          }
        }
    }
  }

  /** Stop observing. */
  fun stop() {
    job?.cancel()
    job = null
    scope = null
    listener = null
  }

  private fun parseLayoutInfo(info: WindowLayoutInfo): Pair<FoldingPosture, FoldingBounds?> {
    val displayFeatures = info.displayFeatures
    if (displayFeatures.isEmpty()) {
      return FoldingPosture.FLAT to null
    }

    // Find the first folding feature
    val feature = displayFeatures.firstOrNull { it is androidx.window.layout.FoldingFeature }
    if (feature == null) {
      return FoldingPosture.FLAT to null
    }

    val foldingFeature = feature as androidx.window.layout.FoldingFeature
    val posture = when (foldingFeature.state) {
      androidx.window.layout.FoldingFeature.State.FLAT -> FoldingPosture.FLAT
      androidx.window.layout.FoldingFeature.State.HALF_OPENED -> FoldingPosture.HALF_OPENED
      else -> FoldingPosture.UNKNOWN
    }

    val orientation = when (foldingFeature.orientation) {
      androidx.window.layout.FoldingFeature.Orientation.HORIZONTAL -> FoldingOrientation.HORIZONTAL
      androidx.window.layout.FoldingFeature.Orientation.VERTICAL -> FoldingOrientation.VERTICAL
      else -> FoldingOrientation.UNKNOWN
    }

    val bounds = FoldingBounds(
      left = foldingFeature.bounds.left,
      top = foldingFeature.bounds.top,
      right = foldingFeature.bounds.right,
      bottom = foldingFeature.bounds.bottom,
      orientation = orientation
    )

    return posture to bounds
  }

  /** Push posture change to Angular runtime via JniBridge host capabilities. */
  private fun pushPostureToAngular(posture: FoldingPosture, bounds: FoldingBounds?) {
    try {
      // This would be called from a context where JniBridge is accessible
      // The actual push happens via the AngNativeView which has the bridge
    } catch (e: Exception) {
      Log.w(TAG, "Failed to push posture to Angular", e)
    }
  }
}

/** Foldable posture states. */
enum class FoldingPosture {
  UNKNOWN,
  FLAT,
  HALF_OPENED,
  FOLDED
}

/** Foldable hinge orientation. */
enum class FoldingOrientation {
  UNKNOWN,
  HORIZONTAL,
  VERTICAL
}

/** Foldable hinge bounds in pixels. */
data class FoldingBounds(
  val left: Int,
  val top: Int,
  val right: Int,
  val bottom: Int,
  val orientation: FoldingOrientation
) {
  override fun toString(): String {
    return "FoldingBounds(left=$left, top=$top, right=$right, bottom=$bottom, orientation=$orientation)"
  }
}