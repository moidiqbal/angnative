/**
 * CandlestickView.kt — native Canvas renderer for the `na-candlestick`
 * contract element.
 *
 * The Angular renderer sends OHLC bars as a JSON **string** property
 * (`attr:bars`) because Android's JSONObject.optString cannot read a
 * JSONArray from ViewProps.properties. This view parses that string and
 * draws deterministic candles; it never fetches data or creates a WebView.
 */
package com.angnative.app

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.util.AttributeSet
import android.util.TypedValue
import android.view.View
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.abs
import kotlin.math.ceil

class CandlestickView(context: Context, attrs: AttributeSet? = null) :
  View(context, attrs) {

  data class Bar(
    val t: Long,
    val open: Double,
    val high: Double,
    val low: Double,
    val close: Double,
    val volume: Long,
  )

  private val bars = mutableListOf<Bar>()
  private val density = context.resources.displayMetrics.density
  private val padding = 6f * density
  private val timeFormat = SimpleDateFormat("MMM d, HH:mm", Locale.US).apply {
    timeZone = TimeZone.getTimeZone("UTC")
  }

  private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.parseColor("#DDE8E2")
    strokeWidth = 1f * density
  }
  private val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.parseColor("#50665E")
    textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 11f, resources.displayMetrics)
  }
  private val wickPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    strokeWidth = 1.5f * density
  }
  private val upPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.parseColor("#168064")
    style = Paint.Style.FILL
  }
  private val downPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.parseColor("#C2403C")
    style = Paint.Style.FILL
  }
  private val volumePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.FILL
    alpha = 72
  }

  init {
    setWillNotDraw(false)
    setBackgroundColor(Color.WHITE)
  }

  /** Replace all bars only when the whole payload parses; otherwise keep the last good state. */
  fun setBars(json: String) {
    val parsed = try {
      val array = JSONObject(json).optJSONArray("bars")
        ?: throw IllegalArgumentException("missing bars array")
      val next = mutableListOf<Bar>()
      for (i in 0 until array.length()) {
        val item = array.getJSONObject(i)
        val bar = Bar(
          t = item.optLong("t"),
          open = item.optDouble("o"),
          high = item.optDouble("h"),
          low = item.optDouble("l"),
          close = item.optDouble("c"),
          volume = item.optLong("v"),
        )
        if (listOf(bar.open, bar.high, bar.low, bar.close).any { it.isNaN() || it.isInfinite() }) {
          throw IllegalArgumentException("non-finite OHLC value at index $i")
        }
        if (bar.high < bar.low) throw IllegalArgumentException("high < low at index $i")
        next.add(bar)
      }
      next
    } catch (e: Exception) {
      // Explicitly do not fabricate or partially apply chart data.
      return
    }
    bars.clear()
    bars.addAll(parsed)
    invalidate()
  }

  /** Test/diagnostics hook: number of currently drawable bars. */
  fun barCount(): Int = bars.size

  override fun onDraw(canvas: Canvas) {
    super.onDraw(canvas)
    if (bars.isEmpty()) {
      val empty = "Waiting for price data"
      canvas.drawText(empty, (width - labelPaint.measureText(empty)) / 2f, height / 2f, labelPaint)
      return
    }
    val lineHeight = labelPaint.descent() - labelPaint.ascent()
    val seriesLow = bars.minOf { it.low }
    val seriesHigh = bars.maxOf { it.high }
    // Start with a bounded price gutter and let narrow charts use fewer candles.
    val wholeDollars = seriesHigh - seriesLow >= 5
    fun axisPrice(price: Double): String = String.format(Locale.US, if (wholeDollars) "%,.0f" else "%,.2f", price)
    val labelWidth = maxOf(labelPaint.measureText(axisPrice(seriesHigh)), labelPaint.measureText(axisPrice(seriesLow)))
    val labelGap = padding * 1.5f
    val left = padding
    val right = width - padding - labelWidth - labelGap
    val top = padding + lineHeight / 2f
    val bottom = height - padding * 2 - lineHeight
    val volumeHeight = minOf(28f * density, (bottom - top) * 0.22f)
    val priceBottom = bottom - volumeHeight - 5f * density
    if (right <= left || priceBottom <= top || bottom <= priceBottom) return
    val visibleCount = ((right - left) / (5f * density)).toInt().coerceAtLeast(1)
    val visibleBars = bars.takeLast(visibleCount)
    val low = visibleBars.minOf { it.low }
    val high = visibleBars.maxOf { it.high }
    val observedRange = (high - low).coerceAtLeast(0.005)
    // A newly connected feed starts with one partial candle. Give short
    // histories more breathing room so that candle does not fill the plot.
    val margin = if (visibleBars.size < 4) {
      maxOf(observedRange * 1.25, maxOf(abs(high), abs(low)) * 0.003)
    } else {
      (observedRange * 0.06).coerceAtLeast(0.005)
    }
    val minPrice = low - margin
    val maxPrice = high + margin
    val span = maxPrice - minPrice

    fun yOf(price: Double): Float =
      (priceBottom - ((price - minPrice) / span) * (priceBottom - top)).toFloat()

    val intervals = ((priceBottom - top) / ceil(lineHeight * 2)).toInt().coerceIn(2, 4)
    val baselineOffset = -(labelPaint.ascent() + labelPaint.descent()) / 2
    for (i in 0..intervals) {
      val fraction = i.toFloat() / intervals
      val y = top + (priceBottom - top) * fraction
      canvas.drawLine(left, y, right, y, gridPaint)
      canvas.drawText(axisPrice(maxPrice - span * fraction), right + labelGap, y + baselineOffset, labelPaint)
    }

    val spacing = (right - left) / visibleBars.size
    val bodyHalfWidth = minOf(spacing * 0.3f, 6f * density).coerceAtLeast(1f)
    canvas.save()
    canvas.clipRect(left, top, right, bottom)
    for ((index, bar) in visibleBars.withIndex()) {
      val x = left + spacing * (index + 0.5f)
      val rising = bar.close >= bar.open
      wickPaint.color = if (rising) upPaint.color else downPaint.color
      canvas.drawLine(x, yOf(bar.high), x, yOf(bar.low), wickPaint)

      val bodyTop = yOf(maxOf(bar.open, bar.close))
      val bodyBottom = yOf(minOf(bar.open, bar.close))
      val rect = RectF(x - bodyHalfWidth, bodyTop, x + bodyHalfWidth, bodyBottom)
      if (rect.height() < 1.5f * density) {
        rect.top -= density
        rect.bottom += density
      }
      canvas.drawRect(rect, if (rising) upPaint else downPaint)
    }
    canvas.restore()

    // Volume is the executed BTC size accumulated from match messages. Keep
    // it in a separate compact band so its scale never distorts price candles.
    val maxVolume = visibleBars.maxOf { it.volume }.coerceAtLeast(1L).toDouble()
    val volumeBaseline = bottom - 2f * density
    val volumeTop = priceBottom + 4f * density
    canvas.drawLine(left, volumeTop, right, volumeTop, gridPaint)
    canvas.save()
    canvas.clipRect(left, volumeTop, right, volumeBaseline)
    for ((index, bar) in visibleBars.withIndex()) {
      if (bar.volume <= 0L) continue
      val x = left + spacing * (index + 0.5f)
      val barHeight = ((volumeBaseline - volumeTop) * (bar.volume / maxVolume)).toFloat()
      volumePaint.color = if (bar.close >= bar.open) upPaint.color else downPaint.color
      canvas.drawRect(
        x - bodyHalfWidth,
        volumeBaseline - barHeight,
        x + bodyHalfWidth,
        volumeBaseline,
        volumePaint,
      )
    }
    canvas.restore()

    val first = timeFormat.format(Date(visibleBars.first().t))
    val last = timeFormat.format(Date(visibleBars.last().t)) + " UTC"
    val labelY = height - padding - labelPaint.descent()
    val lastWidth = labelPaint.measureText(last)
    if (visibleBars.size > 1 && labelPaint.measureText(first) + lastWidth + labelGap <= right - left) {
      canvas.drawText(first, left, labelY, labelPaint)
    }
    if (lastWidth <= right - left) canvas.drawText(last, right - lastWidth, labelY, labelPaint)
  }
}
