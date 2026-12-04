package com.angnative.app

import android.content.pm.PackageManager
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
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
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
    }
}
