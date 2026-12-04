package com.angnative.app

import android.content.Intent
import android.content.pm.PackageManager
import android.hardware.biometrics.BiometricManager
import android.os.Build
import android.os.SystemClock
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CapabilityRoundTripTest {

    @Test
    fun cameraCheckReturnsAndroidAvailabilityToQuickJs() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val scenario: ActivityScenario<MainActivity> = ActivityScenario.launch(Intent(instrumentation.targetContext, MainActivity::class.java).putExtra("skipMarketPulse", true))
        scenario.use { scenario ->
            lateinit var bridge: JniBridge
            lateinit var manager: CapabilityManager
            lateinit var host: HostCapabilities
            var cameraAvailable = false
            scenario.onActivity { activity ->
                bridge = JniBridge(activity).also { it.initHost() }
                manager = CapabilityManager(activity, activity, bridge)
                host = HostCapabilities(bridge, manager)
                cameraAvailable = activity.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA)
            }

            try {
                assertEquals(0, bridge.loadScript(PROBE_SCRIPT))
                instrumentation.runOnMainSync { host.drain() }

                val deadline = SystemClock.elapsedRealtime() + 5_000
                var reply = ""
                while (reply.isEmpty() && SystemClock.elapsedRealtime() < deadline) {
                    reply = bridge.snapshot().nodes.firstOrNull { it.id == PROBE_NODE }?.textContent.orEmpty()
                    if (reply.isEmpty()) SystemClock.sleep(25)
                }
                assertTrue("The camera capability did not return to QuickJS", reply.isNotEmpty())
                val result = JSONObject(reply)
                assertTrue("Camera check failed: $reply", result.optBoolean("success"))
                assertEquals(cameraAvailable, result.getBoolean("available"))
            } finally {
                instrumentation.runOnMainSync {
                    host.cancelAll()
                    manager.destroy()
                    bridge.destroyHost()
                }
            }
        }
    }

    @Test
    fun biometricIsAvailableReturnsEnrollmentStatusToQuickJs() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val scenario: ActivityScenario<MainActivity> = ActivityScenario.launch(Intent(instrumentation.targetContext, MainActivity::class.java).putExtra("skipMarketPulse", true))
        scenario.use { scenario ->
            lateinit var bridge: JniBridge
            lateinit var manager: CapabilityManager
            lateinit var host: HostCapabilities
            var biometricAvailable = false
            scenario.onActivity { activity ->
                bridge = JniBridge(activity).also { it.initHost() }
                manager = CapabilityManager(activity, activity, bridge)
                host = HostCapabilities(bridge, manager)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    val biometricManager = activity.getSystemService(android.content.Context.BIOMETRIC_SERVICE) as android.hardware.biometrics.BiometricManager
                    biometricAvailable = biometricManager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS
                }
            }

            try {
                assertEquals(0, bridge.loadScript(BIOMETRIC_PROBE_SCRIPT))
                instrumentation.runOnMainSync { host.drain() }

                val deadline = SystemClock.elapsedRealtime() + 5_000
                var reply = ""
                while (reply.isEmpty() && SystemClock.elapsedRealtime() < deadline) {
                    reply = bridge.snapshot().nodes.firstOrNull { it.id == PROBE_NODE }?.textContent.orEmpty()
                    if (reply.isEmpty()) SystemClock.sleep(25)
                }
                assertTrue("The biometric capability did not return to QuickJS", reply.isNotEmpty())
                val result = JSONObject(reply)
                assertTrue("Biometric check failed: $reply", result.optBoolean("success"))
                assertEquals(biometricAvailable, result.getBoolean("available"))
            } finally {
                instrumentation.runOnMainSync {
                    host.cancelAll()
                    manager.destroy()
                    bridge.destroyHost()
                }
            }
        }
    }

    @Test
    fun notificationCheckPermissionReturnsStatusToQuickJs() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val scenario: ActivityScenario<MainActivity> = ActivityScenario.launch(Intent(instrumentation.targetContext, MainActivity::class.java).putExtra("skipMarketPulse", true))
        scenario.use { scenario ->
            lateinit var bridge: JniBridge
            lateinit var manager: CapabilityManager
            lateinit var host: HostCapabilities
            var notificationGranted = false
            scenario.onActivity { activity ->
                bridge = JniBridge(activity).also { it.initHost() }
                manager = CapabilityManager(activity, activity, bridge)
                host = HostCapabilities(bridge, manager)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    notificationGranted = activity.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
                } else {
                    notificationGranted = androidx.core.app.NotificationManagerCompat.from(activity).areNotificationsEnabled()
                }
            }

            try {
                assertEquals(0, bridge.loadScript(NOTIFICATION_PROBE_SCRIPT))
                instrumentation.runOnMainSync { host.drain() }

                val deadline = SystemClock.elapsedRealtime() + 5_000
                var reply = ""
                while (reply.isEmpty() && SystemClock.elapsedRealtime() < deadline) {
                    reply = bridge.snapshot().nodes.firstOrNull { it.id == PROBE_NODE }?.textContent.orEmpty()
                    if (reply.isEmpty()) SystemClock.sleep(25)
                }
                assertTrue("The notification capability did not return to QuickJS", reply.isNotEmpty())
                val result = JSONObject(reply)
                assertTrue("Notification check failed: $reply", result.optBoolean("success"))
                assertEquals(notificationGranted, result.getBoolean("granted"))
            } finally {
                instrumentation.runOnMainSync {
                    host.cancelAll()
                    manager.destroy()
                    bridge.destroyHost()
                }
            }
        }
    }

    @Test
    fun locationCheckPermissionReturnsStatusToQuickJs() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val scenario: ActivityScenario<MainActivity> = ActivityScenario.launch(Intent(instrumentation.targetContext, MainActivity::class.java).putExtra("skipMarketPulse", true))
        scenario.use { scenario ->
            lateinit var bridge: JniBridge
            lateinit var manager: CapabilityManager
            lateinit var host: HostCapabilities
            var fineGranted = false
            var coarseGranted = false
            scenario.onActivity { activity ->
                bridge = JniBridge(activity).also { it.initHost() }
                manager = CapabilityManager(activity, activity, bridge)
                host = HostCapabilities(bridge, manager)
                fineGranted = activity.checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                coarseGranted = activity.checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
            }

            try {
                assertEquals(0, bridge.loadScript(LOCATION_PROBE_SCRIPT))
                instrumentation.runOnMainSync { host.drain() }

                val deadline = SystemClock.elapsedRealtime() + 5_000
                var reply = ""
                while (reply.isEmpty() && SystemClock.elapsedRealtime() < deadline) {
                    reply = bridge.snapshot().nodes.firstOrNull { it.id == PROBE_NODE }?.textContent.orEmpty()
                    if (reply.isEmpty()) SystemClock.sleep(25)
                }
                assertTrue("The location capability did not return to QuickJS", reply.isNotEmpty())
                val result = JSONObject(reply)
                assertTrue("Location check failed: $reply", result.optBoolean("success"))
                assertEquals(fineGranted || coarseGranted, result.getBoolean("granted"))
            } finally {
                instrumentation.runOnMainSync {
                    host.cancelAll()
                    manager.destroy()
                    bridge.destroyHost()
                }
            }
        }
    }

    companion object {
        private const val PROBE_NODE = 1L
        private const val PROBE_SCRIPT = """
            na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 1, timestampMs: 0,
                commands: [{kind: 'CreateNode', id: $PROBE_NODE, nodeType: 'Text'}]}));
            function saveCameraProbe(result) {
                na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 2, timestampMs: 0,
                    commands: [{kind: 'SetTextContent', id: $PROBE_NODE, text: JSON.stringify(result)}]}));
            }
            navigator.capabilities.camera.check().then(saveCameraProbe, function (error) {
                saveCameraProbe({error: String(error)});
            });
            0;
        """

        private const val BIOMETRIC_PROBE_SCRIPT = """
            na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 1, timestampMs: 0,
                commands: [{kind: 'CreateNode', id: $PROBE_NODE, nodeType: 'Text'}]}));
            function saveBiometricProbe(result) {
                na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 2, timestampMs: 0,
                    commands: [{kind: 'SetTextContent', id: $PROBE_NODE, text: JSON.stringify(result)}]}));
            }
            navigator.capabilities.biometric.isAvailable().then(saveBiometricProbe, function (error) {
                saveBiometricProbe({error: String(error)});
            });
            0;
        """

        private const val NOTIFICATION_PROBE_SCRIPT = """
            na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 1, timestampMs: 0,
                commands: [{kind: 'CreateNode', id: $PROBE_NODE, nodeType: 'Text'}]}));
            function saveNotificationProbe(result) {
                na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 2, timestampMs: 0,
                    commands: [{kind: 'SetTextContent', id: $PROBE_NODE, text: JSON.stringify(result)}]}));
            }
            navigator.capabilities.notification.checkPermission().then(saveNotificationProbe, function (error) {
                saveNotificationProbe({error: String(error)});
            });
            0;
        """

        private const val LOCATION_PROBE_SCRIPT = """
            na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 1, timestampMs: 0,
                commands: [{kind: 'CreateNode', id: $PROBE_NODE, nodeType: 'Text'}]}));
            function saveLocationProbe(result) {
                na_dispatchBatch(JSON.stringify({protocolVersion: 1, frameId: 2, timestampMs: 0,
                    commands: [{kind: 'SetTextContent', id: $PROBE_NODE, text: JSON.stringify(result)}]}));
            }
            navigator.capabilities.location.checkPermission().then(saveLocationProbe, function (error) {
                saveLocationProbe({error: String(error)});
            });
            0;
        """
    }
}
