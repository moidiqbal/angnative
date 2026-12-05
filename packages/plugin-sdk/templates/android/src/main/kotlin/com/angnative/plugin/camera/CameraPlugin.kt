/**
 * Camera Plugin for Android
 *
 * Provides camera functionality using Android's CameraX and MediaStore APIs.
 */
package com.angnative.plugin.camera

import android.Manifest
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.MediaStoreOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.core.content.ContextCompat
import com.angnative.plugin.BasePlugin
import com.angnative.plugin.CameraCapability
import com.angnative.plugin.NativePlugin
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class CameraPlugin : BasePlugin(
    id = "angnative.camera",
    version = "1.0.0",
    capabilities = listOf("camera")
), CameraCapability {

    private var imageCapture: ImageCapture? = null
    private var videoCapture: VideoCapture<Recorder>? = null
    private var cameraExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private var currentRecording: Recording? = null
    private var recordingOutputUri: Uri? = null

    override fun onInitialize(config: Map<String, Any>) {
        setupCamera()
    }

    private fun setupCamera() {
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener({
            val cameraProvider = cameraProviderFuture.get()
            val preview = Preview.Builder().build()
            val cameraSelector = CameraSelector.DEFAULT_BACK_CAMERA

            imageCapture = ImageCapture.Builder()
                .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
                .build()

            val recorder = Recorder.Builder()
                .setQualitySelector(QualitySelector.from(Quality.HIGHEST))
                .setFallbackStrategy(FallbackStrategy.lowerQualityOrHigherThan(Quality.LOWEST))
                .build()

            videoCapture = VideoCapture.withOutput(recorder)

            try {
                cameraProvider.unbindAll()
                cameraProvider.bindToLifecycle(
                    context as androidx.lifecycle.LifecycleOwner,
                    cameraSelector,
                    preview,
                    imageCapture,
                    videoCapture
                )
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }, cameraExecutor)
    }

    override fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any> = when (method) {
        "takePhoto" -> takePhoto(args)
        "startVideoRecording" -> startVideoRecording(args)
        "stopVideoRecording" -> stopVideoRecording()
        "checkPermissions" -> checkPermissions()
        "requestPermissions" -> requestPermissions()
        else -> CompletableDeferred().apply { completeExceptionally(IllegalArgumentException("Unknown method: $method")) }
    }

    override fun takePhoto(args: Map<String, Any>): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        val quality = (args["quality"] as? Int) ?: 90
        val allowEditing = (args["allowEditing"] as? Boolean) ?: false
        val sourceType = (args["sourceType"] as? String) ?: "camera"
        val mediaType = (args["mediaType"] as? String) ?: "photo"
        val cameraDirection = (args["cameraDirection"] as? String) ?: "back"

        if (sourceType != "camera") {
            return errorResult("Only camera source type is supported currently")
        }

        if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            return errorResult("Camera permission not granted")
        }

        val imageCapture = this.imageCapture ?: return errorResult("Camera not initialized")
        val outputFile = createImageFile()
        val outputOptions = ImageCapture.OutputFileOptions.Builder(outputFile).build()

        val resultFuture = CompletableDeferred<Map<String, Any>>()
        imageCapture.takePicture(
            outputOptions,
            cameraExecutor,
            object : ImageCapture.OnImageSavedCallback {
                override fun onError(exc: ImageCaptureException) {
                    resultFuture.complete(errorResult("Failed to take photo: ${exc.message}"))
                }

                override fun onImageSaved(output: ImageCapture.OutputFileResults) {
                    val uri = Uri.fromFile(outputFile)
                    val bitmap = BitmapFactory.decodeFile(outputFile.absolutePath)
                    val result = mapOf(
                        "uri" to uri.toString(),
                        "width" to bitmap.width,
                        "height" to bitmap.height,
                        "base64" to bitmapToBase64(bitmap, quality)
                    )
                    resultFuture.complete(successResult(result))
                }
            }
        )
        resultFuture.await()
    }

    override fun startVideoRecording(args: Map<String, Any>): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        val quality = (args["quality"] as? Int) ?: 90
        val maxDuration = (args["maxDuration"] as? Long) ?: 60000
        val cameraDirection = (args["cameraDirection"] as? String) ?: "back"

        if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            return errorResult("Camera or audio permission not granted")
        }

        val videoCapture = this.videoCapture ?: return errorResult("Video capture not initialized")
        val recorder = videoCapture.output as Recorder

        val outputFile = createVideoFile()
        recordingOutputUri = Uri.fromFile(outputFile)

        val outputOptions = MediaStoreOutputOptions.Builder(context.contentResolver, MediaStore.Video.Media.EXTERNAL_CONTENT_URI)
            .setContentValues(ContentValues().apply {
                put(MediaStore.Video.Media.TITLE, "AngNative_${System.currentTimeMillis()}")
                put(MediaStore.Video.Media.DISPLAY_NAME, outputFile.name)
                put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/AngNative")
            })
            .build()

        val recording = recorder.startRecording(context, outputOptions, cameraExecutor, object : VideoRecordEvent.Finalize {
            override fun onFinalize(finalize: VideoRecordEvent.Finalize) {
                if (finalize.hasError()) {
                    currentRecording = null
                } else {
                    val uri = recordingOutputUri ?: Uri.fromFile(outputFile)
                    currentRecording = null
                }
            }
        })

        currentRecording = recording
        successResult(mapOf("uri" to recordingOutputUri?.toString() ?: outputFile.absolutePath))
    }

    override fun stopVideoRecording(): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        currentRecording?.stop()
        val uri = recordingOutputUri?.toString() ?: ""
        recordingOutputUri = null
        successResult(mapOf("uri" to uri))
    }

    override fun checkPermissions(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        val camera = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        val storage = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(context, Manifest.permission.READ_MEDIA_IMAGES) == PackageManager.PERMISSION_GRANTED
        } else {
            ContextCompat.checkSelfPermission(context, Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED
        }
        successResult(mapOf("camera" to camera, "storage" to storage))
    }

    override fun requestPermissions(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        // In real implementation, this would use ActivityCompat.requestPermissions
        // and wait for result via callback
        checkPermissions().await()
    }

    private fun createImageFile(): File {
        val timeStamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
        val storageDir = context.getExternalFilesDir(Environment.DIRECTORY_PICTURES) ?: context.filesDir
        return File(storageDir, "IMG_${timeStamp}.jpg")
    }

    private fun createVideoFile(): File {
        val timeStamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
        val storageDir = context.getExternalFilesDir(Environment.DIRECTORY_MOVIES) ?: context.filesDir
        return File(storageDir, "VID_${timeStamp}.mp4")
    }

    private fun bitmapToBase64(bitmap: Bitmap?, quality: Int): String? {
        bitmap ?: return null
        val baos = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, quality, baos)
        return android.util.Base64.encodeToString(baos.toByteArray(), android.util.Base64.DEFAULT)
    }

    override fun onDispose() {
        cameraExecutor.shutdown()
        imageCapture = null
        videoCapture = null
    }
}