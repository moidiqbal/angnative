/**
 * NativeViewFactory.kt — Materializes Rust-emitted PlatformOps into real
 * Android views.
 *
 * The node registry (nodeId -> View) is the single source of truth. Views are
 * created, attached, framed, styled and given text ONLY through callbacks
 * invoked by angnative-host-ffi (via JniBridge); no UI content is built here
 * beyond what the Rust host emits.
 */

package com.angnative.app

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.accessibility.AccessibilityNodeInfo
import androidx.core.view.accessibility.AccessibilityNodeInfoCompat
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.ProgressBar
import android.widget.Switch
import android.widget.TextView
import com.angnative.app.DataGridView
import androidx.core.widget.doAfterTextChanged
import org.json.JSONObject

class NativeViewFactory(
  private val context: Context,
  private val rootContainer: ViewGroup,
  private val layoutFromHost: Boolean = false,
  private val onPress: (Long) -> Unit = {}
) : NativeViewSink {
  var onFormEvent: (Long, String, JSONObject) -> Unit = { _, _, _ -> }
  private val writingValue = mutableSetOf<Long>()
  private val views = mutableMapOf<Long, View>()
  private val rootIds = mutableSetOf<Long>()
  private val childParents = mutableMapOf<Long, Long>()
  // Angular represents interpolated HTML labels as child text nodes. Android
  // TextView and Button cannot contain child views, so compose their labels.
  private val inlineChildren = mutableMapOf<Long, MutableList<Long>>()

  private fun updateLabel(id: Long) {
    val label = views[id] as? TextView ?: return
    val children = inlineChildren[id] ?: return
    label.text = children.joinToString("") { (views[it] as? TextView)?.text ?: "" }
    childParents[id]?.let { updateLabel(it) }
  }
  /** Angular-declared actions, recorded from `attr:data-action` properties. */
  private val actionByNode = mutableMapOf<Long, String>()
  private val density = context.resources.displayMetrics.density
  /** Focus order for keyboard navigation (Tab order). */
  private val focusOrder = mutableListOf<Long>()
  /** Currently focused node ID. */
  private var currentFocusNodeId: Long? = null

  companion object {
    /** Canonical tags emitted by the Angular native renderer for custom primitives. */
    const val CUSTOM_LIST_TAG = "Custom:na-list"
    const val CUSTOM_SWITCH_TAG = "Custom:na-switch"
    const val CUSTOM_ACTIVITY_INDICATOR_TAG = "Custom:na-activity-indicator"
    const val CUSTOM_CANDLESTICK_TAG = "Custom:na-candlestick"
    const val CUSTOM_DATA_GRID_TAG = "Custom:na-data-grid"
  }

  /** Mark a node as a root: it will be attached directly to [rootContainer]. */
  fun setRootNode(nodeId: Long) {
    rootIds.add(nodeId)
  }

  /** Attach a created root node to the container (called after the batch commit). */
  fun attachRoot(nodeId: Long) {
    val view = views[nodeId] ?: return
    if (view.parent == null) {
      rootContainer.addView(view, frameParams())
    }
  }

  /** PlatformOp::Create */
  override fun onNativeCreateView(nodeId: Long, viewType: String) {
    if (views.containsKey(nodeId)) return
    val view = createViewForType(nodeId, viewType)
    view.layoutParams = frameParams()
    views[nodeId] = view
    if (view is EditText) {
      fun emit(event: String) {
        if (views[nodeId] === view && nodeId !in writingValue) {
          onFormEvent(nodeId, event, JSONObject().put("value", view.text.toString()))
        }
      }
      var original = view.text.toString()
      view.doAfterTextChanged { if (nodeId !in writingValue) emit("input") else original = view.text.toString() }
      view.setOnFocusChangeListener { _, focused ->
        if (focused) original = view.text.toString()
        else if (original != view.text.toString()) emit("change")
        emit(if (focused) "focus" else "blur")
      }
    }
    // Angular registers (click) listeners on component host nodes, which may
    // be ancestors of the tappable text view. Make every node clickable so a
    // real tap can be dispatched up the ancestor chain.
    view.isClickable = true
    view.setOnClickListener { onPress(nodeId) }
    // Keyboard navigation: add focusable views to focus order
    if (view.isFocusable || view is EditText || view is Button || view is Switch) {
      view.isFocusable = true
      view.isFocusableInTouchMode = view is EditText
      focusOrder.add(nodeId)
    }
    if (nodeId in rootIds && view.parent == null) {
      rootContainer.addView(view, frameParams())
    }
  }

  /** PlatformOp::SetFrame — geometry from LayoutResponseJson (dp -> px). */
  override fun onNativeSetFrame(nodeId: Long, x: Float, y: Float, width: Float, height: Float) {
    val view = views[nodeId] ?: return
    val existing = view.layoutParams as? FrameLayout.LayoutParams
    val lp = existing ?: frameParams()
    // Taffy already resolved logical direction to absolute physical coordinates.
    lp.gravity = Gravity.TOP or Gravity.LEFT
    val left = (x * density).toInt()
    val top = (y * density).toInt()
    val resolvedWidth = if (width > 0f) (width * density).toInt() else lp.width
    val resolvedHeight = if (height > 0f) (height * density).toInt() else lp.height
    if (existing != null && lp.leftMargin == left && lp.topMargin == top &&
      lp.width == resolvedWidth && lp.height == resolvedHeight) return
    lp.width = resolvedWidth
    lp.height = resolvedHeight
    lp.leftMargin = left
    lp.topMargin = top
    view.layoutParams = lp
  }

  /** PlatformOp::SetProps — ViewProps JSON { text, styles, properties }. */
  override fun onNativeSetProps(nodeId: Long, propsJson: String) {
    val view = views[nodeId] ?: return
    try {
      val props = JSONObject(propsJson)
      val styles = props.optJSONObject("styles")
      if (styles != null) {
        for (key in styles.keys()) applyProp(nodeId, view, key, styles.optString(key))
      }
      val properties = props.optJSONObject("properties")
      if (properties != null) {
        for (key in properties.keys()) applyProp(nodeId, view, key, properties.optString(key))
      }
      // `optString` returns the literal "null" for JSON null. Only a real
      // string value may overwrite text set by a SetText op.
      if (!props.isNull("text") && view is TextView) {
        val text = props.optString("text", "")
        if (text.isNotEmpty()) view.text = text
      }
    } catch (e: Exception) {
      // Malformed props payload — leave the view untouched.
    }
  }

  /** PlatformOp::SetText */
  override fun onNativeSetText(nodeId: Long, text: String) {
    val view = views[nodeId] ?: return
    if (view is TextView) view.text = text
    childParents[nodeId]?.let { updateLabel(it) }
  }

  /** PlatformOp::Append */
  override fun onNativeAppendChild(parentId: Long, childId: Long) {
    attachChild(parentId, childId, -1)
  }

  /** PlatformOp::Insert */
  override fun onNativeInsertChild(parentId: Long, childId: Long, index: Int) {
    attachChild(parentId, childId, index)
  }

  /** PlatformOp::Remove */
  override fun onNativeRemoveChild(parentId: Long, childId: Long) {
    childParents.remove(childId)
    if (inlineChildren[parentId]?.remove(childId) == true) updateLabel(parentId)
    val parent = views[parentId] as? ViewGroup ?: return
    val child = views[childId] ?: return
    parent.removeView(child)
  }

  /** PlatformOp::Destroy */
  override fun onNativeDestroyView(nodeId: Long) {
    childParents[nodeId]?.let { onNativeRemoveChild(it, nodeId) }
    focusOrder.remove(nodeId)
    inlineChildren.remove(nodeId)
    val view = views.remove(nodeId) ?: return
    (view.parent as? ViewGroup)?.removeView(view)
  }

  /** Apply a LayoutResponseJson to the registry: { "nodes": [rects] }. */
  fun applyLayoutResult(layoutJson: String): Boolean {
    try {
      val response = JSONObject(layoutJson)
      if (response.has("error")) return false
      val rects = response.optJSONArray("nodes") ?: return false
      if (rects.length() == 0) return false
      for (i in 0 until rects.length()) {
        val rect = rects.getJSONObject(i)
        onNativeSetFrame(
          rect.optLong("node_id"),
          rect.optDouble("x").toFloat(),
          rect.optDouble("y").toFloat(),
          rect.optDouble("width").toFloat(),
          rect.optDouble("height").toFloat()
        )
      }
      return true
    } catch (e: Exception) {
      // Caller logs bridge.lastError(); report the failed apply explicitly.
      return false
    }
  }

  /** Node id of the first Button whose text matches (used by E2E tap proofs). */
  fun findButtonIdByText(text: String): Long? =
    views.entries.firstOrNull { (_, v) -> v is TextView && v.text.toString() == text }?.key

  /** Current text of a native TextView node (used by E2E assertions). */
  fun textOf(nodeId: Long): String? = (views[nodeId] as? TextView)?.text?.toString()

  fun clear() {
    inlineChildren.clear()
    views.clear()
    rootIds.clear()
    childParents.clear()
    actionByNode.clear()
    rootContainer.removeAllViews()
  }

  fun parentOf(nodeId: Long): Long? = childParents[nodeId]

  /** Angular-declared action for a node (e.g. `refresh` on a pressable). */
  fun actionOf(nodeId: Long): String? = actionByNode[nodeId]

  /** Live view for a node id (used by instrumentation tag/type assertions). */
  fun viewFor(nodeId: Long): View? = views[nodeId]

  private fun attachChild(parentId: Long, childId: Long, index: Int) {
    childParents[childId]?.let { onNativeRemoveChild(it, childId) }
    childParents[childId] = parentId
    if (views[parentId] is TextView && views[childId] is TextView) {
      val children = inlineChildren.getOrPut(parentId) { mutableListOf() }
      children.add(if (index in 0..children.size) index else children.size, childId)
      updateLabel(parentId)
      return
    }
    val parent = views[parentId] as? ViewGroup ?: return
    val child = views[childId] ?: return
    (child.parent as? ViewGroup)?.removeView(child)
    val lp = frameParams()
    if (index in 0..parent.childCount) {
      parent.addView(child, index, lp)
    } else {
      parent.addView(child, lp)
    }
  }

  private fun frameParams(): FrameLayout.LayoutParams =
    FrameLayout.LayoutParams(
      FrameLayout.LayoutParams.WRAP_CONTENT,
      FrameLayout.LayoutParams.WRAP_CONTENT
    )

  private fun createViewForType(nodeId: Long, viewType: String): View {
    return when (viewType) {
      CUSTOM_LIST_TAG -> FrameLayout(context).apply { markCanonicalTag(CUSTOM_LIST_TAG) }
      CUSTOM_SWITCH_TAG, "Switch" ->
        Switch(context).apply { markCanonicalTag(CUSTOM_SWITCH_TAG) }
      CUSTOM_ACTIVITY_INDICATOR_TAG, "ActivityIndicator" ->
        ProgressBar(context).apply {
          isIndeterminate = true
          markCanonicalTag(CUSTOM_ACTIVITY_INDICATOR_TAG)
        }
      CUSTOM_CANDLESTICK_TAG ->
        CandlestickView(context).apply { markCanonicalTag(CUSTOM_CANDLESTICK_TAG) }
      CUSTOM_DATA_GRID_TAG ->
        DataGridView(context).apply { markCanonicalTag(CUSTOM_DATA_GRID_TAG) }
      "View", "Custom", "ScrollView" -> FrameLayout(context)
      "Text" -> TextView(context).apply {
        gravity = Gravity.CENTER_VERTICAL
        setTextColor(Color.parseColor("#0F172A"))
        textSize = 15f
      }
      "TextInput" -> EditText(context).apply { setTextColor(Color.BLACK) }
      "Button" -> Button(context).apply {
        isAllCaps = false
        setTextColor(Color.WHITE)
        textSize = 16f
        typeface = Typeface.DEFAULT_BOLD
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          cornerRadius = 12f * density
          setColor(Color.parseColor("#2563EB"))
        }
        setOnClickListener { onPress(nodeId) }
      }
      "Image" -> ImageView(context).apply { scaleType = ImageView.ScaleType.FIT_CENTER }
      else -> View(context)
    }
  }

  /** Tag the view (and its accessibility label) with the canonical primitive id. */
  private fun View.markCanonicalTag(canonicalTag: String) {
    tag = canonicalTag
    contentDescription = canonicalTag
  }

  /** Route element-specific properties before the generic style mapping. */
  private fun applyProp(nodeId: Long, view: View, key: String, value: String) {
    when {
      key == "nativeFocus" -> view.post {
        if (view.isAttachedToWindow) {
          if (value == "true") view.requestFocus() else view.clearFocus()
        }
      }
      key in setOf("value", "attr:value") && view is EditText ->
        if (view.text.toString() != value) {
          writingValue.add(nodeId)
          try { view.setText(value) } finally { writingValue.remove(nodeId) }
        }
      key in setOf("placeholder", "attr:placeholder") && view is EditText -> view.hint = value
      key in setOf("disabled", "attr:disabled") -> view.isEnabled = value == "false" || value == "null"
      (key == "bars" || key == "attr:bars") && view is CandlestickView -> view.setBars(value)
      (key == "rows" || key == "attr:rows") && view is DataGridView -> view.setRows(value)
      key == "data-action" || key == "attr:data-action" -> actionByNode[nodeId] = value
      key == "attr:aria-label" -> applyAccessibilityLabel(view, value)
      key == "attr:aria-hint" -> applyAccessibilityHint(view, value)
      key == "attr:aria-role" -> applyAccessibilityRole(view, value)
      key == "attr:aria-live" -> applyAccessibilityLiveRegion(view, value)
      key == "attr:aria-disabled" -> applyAccessibilityDisabled(view, value)
      key == "attr:aria-checked" -> applyAccessibilityChecked(view, value)
      key == "attr:aria-expanded" -> applyAccessibilityExpanded(view, value)
      key == "attr:aria-selected" -> applyAccessibilitySelected(view, value)
      key == "attr:focusable" -> applyFocusable(view, value)
      else -> applyStyle(view, key, value)
    }
  }

  private fun applyStyle(view: View, key: String, value: String) {
    // Taffy frames already include each parent's padding in child coordinates.
    if (layoutFromHost && (key == "width" || key == "height" || key.startsWith("padding"))) return
    when (key) {
      "width" -> {
        view.layoutParams.width = parseDimension(value).toInt()
        view.requestLayout()
      }
      "height" -> {
        view.layoutParams.height = parseDimension(value).toInt()
        view.requestLayout()
      }
      "padding" -> {
        val p = parseDimension(value).toInt()
        view.setPadding(p, p, p, p)
      }
      "paddingTop", "paddingBottom", "paddingLeft", "paddingRight" -> {
        val p = parseDimension(value).toInt()
        view.setPadding(
          if (key == "paddingLeft") p else view.paddingLeft,
          if (key == "paddingTop") p else view.paddingTop,
          if (key == "paddingRight") p else view.paddingRight,
          if (key == "paddingBottom") p else view.paddingBottom
        )
      }
      "direction" -> {
        val rtl = value == "rtl"
        view.layoutDirection = if (rtl) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
        view.textDirection = if (rtl) View.TEXT_DIRECTION_FIRST_STRONG_RTL else View.TEXT_DIRECTION_FIRST_STRONG_LTR
      }
      "textAlign" -> view.textAlignment = when (value) {
        "center" -> View.TEXT_ALIGNMENT_CENTER
        "end" -> View.TEXT_ALIGNMENT_VIEW_END
        "start" -> View.TEXT_ALIGNMENT_VIEW_START
        else -> View.TEXT_ALIGNMENT_GRAVITY
      }
      "color" -> if (view is TextView) view.setTextColor(parseColor(value))
      "backgroundColor" -> {
        val background = view.background
        if (background is GradientDrawable) background.setColor(parseColor(value))
        else view.setBackgroundColor(parseColor(value))
      }
      "borderRadius" -> {
        val background = view.background
        val shape = background as? GradientDrawable ?: GradientDrawable().apply {
          setColor((background as? ColorDrawable)?.color ?: Color.TRANSPARENT)
          view.background = this
        }
        shape.cornerRadius = parseDimension(value).coerceAtLeast(0f)
      }
      "fontSize" -> if (view is TextView) {
        view.textSize = parseTextSize(value)
      }
      "fontWeight" -> if (view is TextView) {
        val style = when (value) {
          "bold", "700", "800", "900" -> Typeface.BOLD
          else -> Typeface.NORMAL
        }
        view.typeface = Typeface.defaultFromStyle(style)
      }
      "transform" -> {
        if (value == "none") view.scaleX = 1f
        else if (value.startsWith("scaleX(") && value.endsWith(")")) {
          value.substring(7, value.length - 1).trim().toFloatOrNull()?.takeIf { it.isFinite() }?.let { view.scaleX = it }
        }
      }
      "opacity" -> view.alpha = value.toFloatOrNull() ?: 1f
      "visibility" -> view.visibility = if (value == "hidden") View.GONE else View.VISIBLE
      // flexDirection/margin/etc. are layout-engine concerns; ignored here.
    }
  }

  private fun parseDimension(value: String): Float {
    return when {
      value.endsWith("px") -> (value.dropLast(2).toFloatOrNull() ?: 0f) * density
      value.endsWith("dp") -> (value.dropLast(2).toFloatOrNull() ?: 0f) * density
      value.endsWith("%") ->
        (value.dropLast(1).toFloatOrNull() ?: 0f) / 100f * context.resources.displayMetrics.widthPixels
      value == "auto" -> ViewGroup.LayoutParams.WRAP_CONTENT.toFloat()
      else -> value.toFloatOrNull() ?: 0f
    }
  }

  /**
   * Font sizes from the mutation batch are logical/spec pixels, which map to
   * Android sp directly. Dividing by scaledDensity made 11px ≈ 4sp (tiny text).
   */
  private fun parseTextSize(value: String): Float {
    return when {
      value.endsWith("px") -> value.dropLast(2).toFloatOrNull() ?: 15f
      value.endsWith("dp") ->
        (value.dropLast(2).toFloatOrNull() ?: 15f) * density /
          context.resources.configuration.fontScale
      else -> value.toFloatOrNull() ?: 15f
    }
  }

  private fun parseColor(value: String): Int {
    if (value.startsWith("#")) {
      return try {
        Color.parseColor(value)
      } catch (e: Exception) {
        Color.BLACK
      }
    }
    return when (value.lowercase()) {
      "white" -> Color.WHITE
      "red" -> Color.RED
      "green" -> Color.GREEN
      "blue" -> Color.BLUE
      "gray", "grey" -> Color.GRAY
      "transparent" -> Color.TRANSPARENT
      else -> Color.BLACK
    }
  }

  /** Apply aria-label for TalkBack/VoiceOver. */
  private fun applyAccessibilityLabel(view: View, value: String) {
    view.contentDescription = if (value.isNotEmpty()) value else null
  }

  /** Apply aria-hint for TalkBack/VoiceOver. */
  private fun applyAccessibilityHint(view: View, value: String) {
    // Android uses contentDescription for hints in many cases, but we can also use
    // setTooltipText for API 26+ as a more appropriate hint mechanism
    if (android.os.Build.VERSION.SDK_INT >= 26) {
      view.tooltipText = if (value.isNotEmpty()) value else null
    }
  }

  /** Apply aria-role for TalkBack/VoiceOver. */
  private fun applyAccessibilityRole(view: View, value: String) {
    // Map ARIA roles to Android accessibility classes
    val role = when (value.lowercase()) {
      "button" -> "android.widget.Button"
      "link" -> "android.widget.TextView" // Links often rendered as text
      "heading" -> "android.widget.TextView"
      "textbox", "searchbox" -> "android.widget.EditText"
      "switch" -> "android.widget.Switch"
      "checkbox" -> "android.widget.CheckBox"
      "radio" -> "android.widget.RadioButton"
      "tab" -> "android.widget.TabWidget\$TabView"
      "listitem" -> "android.widget.ListView"
      "gridcell" -> "android.widget.GridView"
      "treeitem" -> "android.widget.ExpandableListView"
      "menuitem" -> "android.view.MenuItem"
      "dialog", "alertdialog" -> "android.app.Dialog"
      "tooltip" -> "android.widget.PopupWindow"
      "progressbar" -> "android.widget.ProgressBar"
      "slider" -> "android.widget.SeekBar"
      "spinbutton" -> "android.widget.NumberPicker"
      "separator" -> "android.view.View"
      "img", "image" -> "android.widget.ImageView"
      else -> null
    }
    if (role != null) {
      // Note: We can't easily change the class name at runtime, but we can
      // set important accessibility properties. For now, we log the role.
      // In a full implementation, we'd use AccessibilityDelegate or custom views.
    }
  }

  /** Apply aria-live for TalkBack/VoiceOver. */
  private fun applyAccessibilityLiveRegion(view: View, value: String) {
    val mode = when (value.lowercase()) {
      "polite" -> View.ACCESSIBILITY_LIVE_REGION_POLITE
      "assertive" -> View.ACCESSIBILITY_LIVE_REGION_ASSERTIVE
      else -> View.ACCESSIBILITY_LIVE_REGION_NONE
    }
    view.accessibilityLiveRegion = mode
  }

  /** Apply aria-disabled for TalkBack/VoiceOver. */
  private fun applyAccessibilityDisabled(view: View, value: String) {
    val disabled = parseBoolean(value) ?: false
    view.isEnabled = !disabled
    // For API 28+, also set accessibility state
    if (android.os.Build.VERSION.SDK_INT >= 28) {
      view.setAccessibilityDelegate(object : View.AccessibilityDelegate() {
        override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
          super.onInitializeAccessibilityNodeInfo(host, info)
          info.isEnabled = !disabled
        }
      })
    }
  }

  /** Apply aria-checked for TalkBack/VoiceOver. */
  private fun applyAccessibilityChecked(view: View, value: String) {
    val checked = parseBoolean(value) ?: false
    if (view is android.widget.CompoundButton) {
      view.isChecked = checked
    }
    // For other views, set accessibility state
    if (android.os.Build.VERSION.SDK_INT >= 28) {
      view.setAccessibilityDelegate(object : View.AccessibilityDelegate() {
        override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
          super.onInitializeAccessibilityNodeInfo(host, info)
          val compat = AccessibilityNodeInfoCompat.wrap(info)
          compat.isCheckable = true
          compat.isChecked = checked
        }
      })
    }
  }

  /** Apply aria-expanded for TalkBack/VoiceOver. */
  private fun applyAccessibilityExpanded(view: View, value: String) {
    val expanded = parseBoolean(value) ?: false
    // Note: isExpandable/isExpanded require API 28+ AccessibilityNodeInfoCompat
    // For now, we set the expanded state via content description
    if (expanded) {
      view.contentDescription = "${view.contentDescription ?: ""} (expanded)"
    } else {
      view.contentDescription = (view.contentDescription as? String)?.replace(" (expanded)", "")
    }
  }

  /** Apply aria-selected for TalkBack/VoiceOver. */
  private fun applyAccessibilitySelected(view: View, value: String) {
    val selected = parseBoolean(value) ?: false
    view.isSelected = selected
    if (android.os.Build.VERSION.SDK_INT >= 28) {
      view.setAccessibilityDelegate(object : View.AccessibilityDelegate() {
        override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
          super.onInitializeAccessibilityNodeInfo(host, info)
          val compat = AccessibilityNodeInfoCompat.wrap(info)
          compat.isSelected = selected
        }
      })
    }
  }

  /** Apply focusable attribute. */
  private fun applyFocusable(view: View, value: String) {
    val focusable = parseBoolean(value) ?: true
    view.isFocusable = focusable
    view.isFocusableInTouchMode = focusable
    if (focusable && !focusOrder.contains(view.tag as? Long ?: -1)) {
      focusOrder.add(view.tag as Long)
    } else if (!focusable) {
      focusOrder.remove(view.tag as? Long)
    }
  }

  /** Parse boolean string safely. */
  private fun parseBoolean(value: String): Boolean? {
    return when (value.lowercase()) {
      "true" -> true
      "false" -> false
      else -> null
    }
  }

  /** Move focus to the next focusable view (Tab key). */
  fun focusNext(): Boolean {
    return moveFocus(1)
  }

  /** Move focus to the previous focusable view (Shift+Tab). */
  fun focusPrevious(): Boolean {
    return moveFocus(-1)
  }

  private fun moveFocus(direction: Int): Boolean {
    if (focusOrder.isEmpty()) return false
    val currentIndex = currentFocusNodeId?.let { focusOrder.indexOf(it) } ?: -1
    val nextIndex = if (direction > 0) {
      if (currentIndex >= focusOrder.size - 1) 0 else currentIndex + 1
    } else {
      if (currentIndex <= 0) focusOrder.size - 1 else currentIndex - 1
    }
    val nextNodeId = focusOrder[nextIndex]
    val nextView = views[nextNodeId]
    if (nextView != null) {
      nextView.requestFocus()
      currentFocusNodeId = nextNodeId
      return true
    }
    return false
  }

  /** Handle key events for keyboard navigation. */
  fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
    return when (keyCode) {
      KeyEvent.KEYCODE_TAB -> {
        val shiftPressed = event.isShiftPressed
        if (shiftPressed) focusPrevious() else focusNext()
        true
      }
      KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_DPAD_CENTER -> {
        // Activate the focused view (click)
        currentFocusNodeId?.let { onPress(it) }
        true
      }
      KeyEvent.KEYCODE_DPAD_UP -> {
        focusPrevious()
        true
      }
      KeyEvent.KEYCODE_DPAD_DOWN -> {
        focusNext()
        true
      }
      KeyEvent.KEYCODE_DPAD_LEFT -> {
        // Navigate left (could be previous in some layouts)
        focusPrevious()
        true
      }
      KeyEvent.KEYCODE_DPAD_RIGHT -> {
        // Navigate right (could be next in some layouts)
        focusNext()
        true
      }
      else -> false
    }
  }

  /** Get the currently focused node ID. */
  fun getCurrentFocusNodeId(): Long? = currentFocusNodeId

  /** Called when a view gains focus. */
  fun onFocusChange(view: View, hasFocus: Boolean) {
    if (hasFocus) {
      currentFocusNodeId = view.tag as? Long
    }
  }
}
