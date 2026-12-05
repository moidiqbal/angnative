/**
 * Base Native Plugin Interface for Android
 *
 * All native plugins must implement this interface.
 */
package com.angnative.plugin

import android.content.Context
import kotlinx.coroutines.Deferred

interface NativePlugin {
    val id: String
    val version: String
    val capabilities: List<String>

    fun initialize(context: Context, config: Map<String, Any>): Deferred<Unit>
    fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any>
    fun dispose(): Deferred<Unit>
}

/**
 * Base Plugin Class with common functionality
 */
abstract class BasePlugin(
    override val id: String,
    override val version: String,
    override val capabilities: List<String>
) : NativePlugin {

    protected lateinit var context: Context

    override fun initialize(context: Context, config: Map<String, Any>): Deferred<Unit> {
        this.context = context
        return kotlinx.coroutines.Dispatchers.IO.async { onInitialize(config) }
    }

    protected open fun onInitialize(config: Map<String, Any>) {}

    override abstract fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any>

    override fun dispose(): Deferred<Unit> = kotlinx.coroutines.Dispatchers.IO.async { onDispose() }

    protected open fun onDispose() {}

    protected fun successResult(data: Any? = null): Map<String, Any> = mapOf("success" to true, "data" to data)

    protected fun errorResult(message: String): Map<String, Any> = mapOf("success" to false, "error" to message)
}

/**
 * Capability-specific interfaces
 */
interface CameraCapability {
    fun takePhoto(args: Map<String, Any>): Deferred<Map<String, Any>>
    fun startVideoRecording(args: Map<String, Any>): Deferred<Map<String, Any>>
    fun stopVideoRecording(): Deferred<Map<String, Any>>
    fun checkPermissions(): Deferred<Map<String, Boolean>>
    fun requestPermissions(): Deferred<Map<String, Boolean>>
}

interface BiometricsCapability {
    fun authenticate(args: Map<String, Any>): Deferred<Map<String, Any>>
    fun checkAvailability(): Deferred<Map<String, Any>>
    fun hasEnrolledBiometrics(): Deferred<Map<String, Boolean>>
}

interface GeolocationCapability {
    fun getCurrentPosition(args: Map<String, Any>): Deferred<Map<String, Any>>
    fun watchPosition(args: Map<String, Any>): Deferred<Map<String, Int>>
    fun clearWatch(watchId: Int): Map<String, Any>
    fun checkPermissions(): Deferred<Map<String, Boolean>>
    fun requestPermissions(args: Map<String, Any>): Deferred<Map<String, Boolean>>
}

interface PushCapability {
    fun register(args: Map<String, Any>): Deferred<Map<String, String>>
    fun unregister(): Deferred<Unit>
    fun subscribeToTopic(topic: String): Deferred<Unit>
    fun unsubscribeFromTopic(topic: String): Deferred<Unit>
    fun checkPermissions(): Deferred<Map<String, Boolean>>
    fun requestPermissions(): Deferred<Map<String, Boolean>>
    fun getToken(): Deferred<Map<String, String>>
}