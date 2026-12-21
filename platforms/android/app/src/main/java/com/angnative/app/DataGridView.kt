/**
 * DataGridView.kt — Native virtualized data grid for AngNative.
 *
 * Implements RecyclerView with view recycling for large datasets (10k+ rows).
 * Receives column definitions and row data via attr:rows JSON payload.
 */

package com.angnative.app

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.util.AttributeSet
import android.util.JsonReader
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.annotation.Nullable
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import org.json.JSONArray
import org.json.JSONObject
import java.io.StringReader

class DataGridView @JvmOverloads constructor(
    context: Context,
    @Nullable attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val TAG = "DataGridView"
    private val recyclerView: RecyclerView
    private val adapter: DataGridAdapter
    private val layoutManager = LinearLayoutManager(context, LinearLayoutManager.VERTICAL, false)

    // Column definitions
    private var columns: List<ColumnDef> = emptyList()
    // Row data
    private var rows: List<Map<String, Any>> = emptyList()
    // Row height in dp
    private var rowHeightDp = 56
    // Stable ID key
    private var stableIdKey = "id"

    init {
        recyclerView = RecyclerView(context).apply {
            layoutManager = layoutManager
            setHasFixedSize(true)
            isNestedScrollingEnabled = true
        }
        adapter = DataGridAdapter()
        recyclerView.adapter = adapter

        addView(recyclerView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    }

    /** Set column definitions and row data from JSON payload. */
    fun setRows(json: String) {
        try {
            val obj = JSONObject(json)
            parseColumns(obj.optJSONArray("columns"))
            parseRows(obj.optJSONArray("rows"))
            rowHeightDp = obj.optInt("rowHeightDp", rowHeightDp)
            stableIdKey = obj.optString("stableIdKey", stableIdKey)

            adapter.notifyDataSetChanged()
            Log.d(TAG, "DataGrid updated: ${rows.size} rows, ${columns.size} columns")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to parse data grid payload", e)
        }
    }

    private fun parseColumns(jsonArray: JSONArray?) {
        if (jsonArray == null) {
            columns = emptyList()
            return
        }
        val list = mutableListOf<ColumnDef>()
        for (i in 0 until jsonArray.length()) {
            val colObj = jsonArray.optJSONObject(i)
            if (colObj != null) {
                list.add(ColumnDef(
                    key = colObj.optString("key", ""),
                    label = colObj.optString("label", colObj.optString("key", "")),
                    weight = colObj.optInt("weight", 1),
                    align = colObj.optString("align", "left"),
                    format = colObj.optString("format", "")
                ))
            }
        }
        columns = list
        adapter.columnCount = list.size
    }

    private fun parseRows(jsonArray: JSONArray?) {
        if (jsonArray == null) {
            rows = emptyList()
            return
        }
        val list = mutableListOf<Map<String, Any>>()
        for (i in 0 until jsonArray.length()) {
            val rowObj = jsonArray.optJSONObject(i)
            if (rowObj != null) {
                val map = mutableMapOf<String, Any>()
                val keys = rowObj.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val value = rowObj.opt(key)
                    map[key] = value
                }
                list.add(map)
            }
        }
        rows = list
    }

    /** RecyclerView Adapter with view recycling */
    private inner class DataGridAdapter : RecyclerView.Adapter<DataGridViewHolder>() {

        var columnCount = 0

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): DataGridViewHolder {
            val rowView = LinearLayout(context).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpToPx(rowHeightDp))
                setBackgroundColor(Color.WHITE)
            }

            // Create cell views for each column
            val cells = mutableListOf<TextView>()
            repeat(columnCount) {
                val cell = TextView(context).apply {
                    layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f)
                    gravity = android.view.Gravity.CENTER_VERTICAL
                    setPadding(dpToPx(12), 0, dpToPx(12), 0)
                    textSize = 14f
                    setTextColor(Color.parseColor("#1E293B"))
                    setSingleLine(true)
                    ellipsize = android.text.TextUtils.TruncateAt.END
                }
                rowView.addView(cell)
                cells.add(cell)
            }

            // Add bottom border
            val border = View(context).apply {
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpToPx(1))
                setBackgroundColor(Color.parseColor("#E2E8F0"))
            }
            val container = FrameLayout(context).apply {
                addView(rowView)
                addView(border, FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    dpToPx(1),
                    android.view.Gravity.BOTTOM
                ))
            }

            return DataGridViewHolder(container, cells)
        }

        override fun onBindViewHolder(holder: DataGridViewHolder, position: Int) {
            if (position >= rows.size) return
            val row = rows[position]
            val cells = holder.cells

            for (i in columns.indices) {
                val col = columns[i]
                val cell = cells[i]
                val value = row[col.key]

                cell.text = formatValue(value, col.format)
                cell.gravity = when (col.align) {
                    "right" -> android.view.Gravity.END or android.view.Gravity.CENTER_VERTICAL
                    "center" -> android.view.Gravity.CENTER
                    else -> android.view.Gravity.START or android.view.Gravity.CENTER_VERTICAL
                }
            }

            // Alternate row colors
            val bgColor = if (position % 2 == 0) Color.WHITE else Color.parseColor("#F8FAFC")
            holder.itemView.setBackgroundColor(bgColor)
        }

        override fun getItemCount(): Int = rows.size

        override fun getItemId(position: Int): Long {
            if (position < rows.size) {
                val row = rows[position]
                val id = row[stableIdKey]
                return if (id is Number) id.toLong() else position.toLong()
            }
            return position.toLong()
        }
    }

    private inner class DataGridViewHolder(
        itemView: View,
        val cells: List<TextView>
    ) : RecyclerView.ViewHolder(itemView)

    private fun dpToPx(dp: Int): Int = (dp * resources.displayMetrics.density).toInt()

    private fun formatValue(value: Any?, format: String): String {
        if (value == null) return ""
        return when (format) {
            "currency" -> "₹${value}"
            "date" -> {
                try {
                    val timestamp = (value as? Number)?.toLong() ?: value.toString().toLongOrNull() ?: 0L
                    android.text.format.DateFormat.format("MMM dd, yyyy", timestamp).toString()
                } catch (e: Exception) {
                    value.toString()
                }
            }
            "number" -> {
                try {
                    val num = (value as? Number)?.toDouble() ?: value.toString().toDoubleOrNull() ?: 0.0
                    java.text.NumberFormat.getInstance().format(num)
                } catch (e: Exception) {
                    value.toString()
                }
            }
            else -> value.toString()
        }
    }

    data class ColumnDef(
        val key: String,
        val label: String,
        val weight: Int,
        val align: String,
        val format: String
    )
}