package com.angnative.app

import android.graphics.BitmapFactory
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.MediaMetadataRetriever
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.fragment.app.FragmentActivity
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID
import java.util.concurrent.Executors

/** A user-confirmed system capture writes only to the granted cache file. */
internal class DeviceCapture(
  private val activity: FragmentActivity,
  private val complete: (Int, JSONObject) -> Unit
) {
  private data class Capture(val id: Int, val file: File, val video: Boolean)
  private val worker = Executors.newSingleThreadExecutor()
  private var current: Capture? = null
  private val photo = activity.activityResultRegistry.register(
    UUID.randomUUID().toString(), ActivityResultContracts.TakePicture(), ::finish)
  private val video = activity.activityResultRegistry.register(
    UUID.randomUUID().toString(), ActivityResultContracts.CaptureVideo(), ::finish)

  fun info(): JSONObject {
    val manager = activity.getSystemService(CameraManager::class.java)
    val cameras = JSONArray()
    for (id in manager.cameraIdList) {
      val facing = when (manager.getCameraCharacteristics(id)[CameraCharacteristics.LENS_FACING]) {
        CameraCharacteristics.LENS_FACING_FRONT -> "front"
        CameraCharacteristics.LENS_FACING_BACK -> "back"
        else -> "external"
      }
      cameras.put(JSONObject().put("id", id).put("position", facing))
    }
    return JSONObject().put("success", true).put("cameras", cameras)
  }

  fun launch(id: Int, recording: Boolean) {
    if (current != null) return complete(id, failure("busy", "Capture already active"))
    val dir = File(activity.cacheDir, "captures").apply { mkdirs() }
    val file = File.createTempFile("capture-", if (recording) ".mp4" else ".jpg", dir)
    current = Capture(id, file, recording)
    try {
      val uri = FileProvider.getUriForFile(activity, activity.packageName + ".captures", file)
      if (recording) video.launch(uri) else photo.launch(uri)
    } catch (e: Exception) {
      current = null
      file.delete()
      complete(id, failure("camera_unavailable", e.message ?: "No camera handler"))
    }
  }

  private fun finish(ok: Boolean) {
    val capture = current ?: return
    current = null
    val file = capture.file
    if (!ok) {
      file.delete()
      return complete(capture.id, failure("cancelled", "Capture cancelled"))
    }
    worker.execute {
      val result = try {
        require(file.length() > 0)
        val data = JSONObject().put("success", true).put("size", file.length())
          .put("uri", FileProvider.getUriForFile(activity, activity.packageName + ".captures", file).toString())
        if (capture.video) {
          val meta = MediaMetadataRetriever()
          try {
            meta.setDataSource(file.absolutePath)
            data.put("duration", meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)!!.toLong())
          } finally { meta.release() }
        } else {
          val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeFile(file.absolutePath, bounds)
          require(bounds.outWidth > 0 && bounds.outHeight > 0)
          data.put("width", bounds.outWidth).put("height", bounds.outHeight)
        }
        data
      } catch (e: Exception) {
        file.delete()
        failure("invalid_capture", "The camera did not return a readable file")
      }
      activity.runOnUiThread { complete(capture.id, result) }
    }
  }

  fun close() {
    photo.unregister()
    video.unregister()
    worker.shutdown()
    current?.file?.delete()
    current = null
  }
}
