/**
 * Biometrics Plugin for Android
 *
 * Provides biometric authentication using Android's BiometricPrompt API.
 */
package com.angnative.plugin.biometrics

import android.content.Context
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import com.angnative.plugin.BasePlugin
import com.angnative.plugin.BiometricsCapability
import com.angnative.plugin.NativePlugin
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async

class BiometricsPlugin : BasePlugin(
    id = "angnative.biometrics",
    version = "1.0.0",
    capabilities = listOf("biometrics")
), BiometricsCapability {

    private var biometricPrompt: BiometricPrompt? = null
    private var cancellationSignal: CancellationSignal? = null

    override fun onInitialize(config: Map<String, Any>) {
        setupBiometricPrompt()
    }

    private fun setupBiometricPrompt() {
        val executor = ContextCompat.getMainExecutor(context)
        val callback = object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                super.onAuthenticationError(errorCode, errString)
                pendingAuthResult?.complete(successResult(mapOf("success" to false, "error" to errString.toString())))
                pendingAuthResult = null
            }

            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                super.onAuthenticationSucceeded(result)
                pendingAuthResult?.complete(successResult(mapOf("success" to true)))
                pendingAuthResult = null
            }

            override fun onAuthenticationFailed() {
                super.onAuthenticationFailed()
                pendingAuthResult?.complete(successResult(mapOf("success" to false, "error" to "Authentication failed")))
                pendingAuthResult = null
            }
        }

        biometricPrompt = BiometricPrompt(context as androidx.fragment.app.FragmentActivity, executor, callback)
    }

    private var pendingAuthResult: CompletableDeferred<Map<String, Any>>? = null

    override fun invoke(capability: String, method: String, args: Map<String, Any>): Deferred<Any> = when (method) {
        "authenticate" -> authenticate(args)
        "checkAvailability" -> checkAvailability()
        "hasEnrolledBiometrics" -> hasEnrolledBiometrics()
        else -> CompletableDeferred().apply { completeExceptionally(IllegalArgumentException("Unknown method: $method")) }
    }

    override fun authenticate(args: Map<String, Any>): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        val promptMessage = (args["promptMessage"] as? String) ?: "Authenticate to continue"
        val cancelButtonText = (args["cancelButtonText"] as? String) ?: "Cancel"
        val fallbackLabel = (args["fallbackLabel"] as? String) ?: "Use PIN/Password"
        val allowDeviceCredential = (args["allowDeviceCredential"] as? Boolean) ?: true

        if (biometricPrompt == null) {
            return errorResult("BiometricPrompt not initialized")
        }

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle(promptMessage)
            .setNegativeButtonText(cancelButtonText)
            .setDescription("Please authenticate to continue")
            .setDeviceCredentialAllowed(allowDeviceCredential)
            .build()

        cancellationSignal = CancellationSignal()
        pendingAuthResult = CompletableDeferred()
        biometricPrompt!!.authenticate(promptInfo, cancellationSignal!!)

        return pendingAuthResult!!.await()
    }

    override fun checkAvailability(): Deferred<Map<String, Any>> = Dispatchers.IO.async {
        val biometricManager = BiometricManager.from(context)
        val canAuthenticate = biometricManager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)

        val biometryType = when (canAuthenticate) {
            BiometricManager.BIOMETRIC_SUCCESS -> {
                // Check which biometric types are available
                val authenticators = biometricManager.supportedAuthenticators
                when {
                    (authenticators and BiometricManager.Authenticators.BIOMETRIC_STRONG) != 0 -> "fingerprint"
                    (authenticators and BiometricManager.Authenticators.DEVICE_CREDENTIAL) != 0 -> "none"
                    else -> "none"
                }
            }
            BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED -> "none"
            BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE -> "none"
            BiometricManager.BIOMETRIC_ERROR_SECURITY_UPDATE_REQUIRED -> "none"
            BiometricManager.BIOMETRIC_ERROR_UNABLE_TO_PROCESS -> "none"
            BiometricManager.BIOMETRIC_ERROR_TIMEOUT -> "none"
            else -> "none"
        }

        val available = canAuthenticate == BiometricManager.BIOMETRIC_SUCCESS

        successResult(mapOf(
            "available" to available,
            "biometryType" to biometryType,
            "error" to if (!available) "Biometric authentication not available" else ""
        ))
    }

    override fun hasEnrolledBiometrics(): Deferred<Map<String, Boolean>> = Dispatchers.IO.async {
        val biometricManager = BiometricManager.from(context)
        val canAuthenticate = biometricManager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)
        val enrolled = canAuthenticate == BiometricManager.BIOMETRIC_SUCCESS
        successResult(mapOf("enrolled" to enrolled))
    }
}