package com.angnative.app

import android.content.Intent
import android.os.SystemClock
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class DeviceApiTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()

    /** Run the actual QuickJS promise chain, then read just its final result. */
    private fun probe(expression: String, timeout: Long = 10000, onReady: () -> Unit = {}): JSONObject {
        val intent = Intent(instrumentation.targetContext, MainActivity::class.java)
            .putExtra("skipMarketPulse", true)
        return ActivityScenario.launch<MainActivity>(intent).use { scenario ->
            lateinit var bridge: JniBridge
            lateinit var manager: CapabilityManager
            lateinit var host: HostCapabilities
            scenario.onActivity {
                bridge = JniBridge(it).also { b -> b.initHost() }
                manager = CapabilityManager(it, it, bridge)
                host = HostCapabilities(bridge, manager)
            }
            try {
                val script = """
                    var api = navigator.capabilities;
                    na_dispatchBatch(JSON.stringify({protocolVersion:1,frameId:1,timestampMs:0,
                      commands:[{kind:'CreateNode',id:1,nodeType:'Text'}]}));
                    function finish(result) {
                      na_dispatchBatch(JSON.stringify({protocolVersion:1,frameId:2,timestampMs:0,
                        commands:[{kind:'SetTextContent',id:1,text:JSON.stringify(result)}]}));
                    }
                    ($expression).then(finish, function(e){finish({error:String(e)});});
                    0;
                """
                assertEquals(0, bridge.loadScript(script))
                instrumentation.runOnMainSync { host.drain(); onReady() }
                val deadline = SystemClock.elapsedRealtime() + timeout
                while (SystemClock.elapsedRealtime() < deadline) {
                    val text = bridge.snapshot().nodes.firstOrNull { it.id == 1L }?.textContent
                    if (!text.isNullOrBlank()) return@use JSONObject(text)
                    SystemClock.sleep(50)
                }
                error("Device API callback timed out")
            } finally {
                instrumentation.runOnMainSync {
                    host.cancelAll()
                    manager.destroy()
                    bridge.destroyHost()
                }
            }
        }
    }

    private fun optIn(action: String) {
        assumeTrue(InstrumentationRegistry.getArguments().getString("deviceProbe") == action)
    }

    @Test fun notificationTapReachesSubscriber() {
        val result = probe("""new Promise(resolve => {
            api.push.subscribe(event => {
                if (event.id === 'test-tap') resolve(event);
            });
        })""", onReady = {
            PushService.opened(Intent().putExtra("google.message_id", "test-tap")
                .putExtra("google.sent_time", "internal").putExtra("route", "inbox"))
        })
        assertEquals("notificationOpened", result.getString("type"))
        val data = result.getJSONObject("data")
        assertEquals("inbox", data.getString("route"))
        assertFalse(data.has("google.sent_time"))
    }

    @Test fun missingFirebaseConfigIsExplicit() {
        assumeTrue(com.google.firebase.FirebaseApp.getApps(instrumentation.targetContext).isEmpty())
        assertEquals("not_configured", probe("api.push.register()").getString("errorCode"))
    }

    @Test fun cameraReportsSystemDevices() {
        val result = probe("api.camera.getInfo()")
        val manager = instrumentation.targetContext.getSystemService(android.hardware.camera2.CameraManager::class.java)
        assertEquals(manager.cameraIdList.size, result.getJSONArray("cameras").length())
    }

    @Test fun deniedCameraDoesNotInventACapture() {
        optIn("denied")
        val result = probe("api.camera.takePhoto()")
        assertEquals("permission_denied", result.getString("errorCode"))
        assertFalse(result.has("uri"))
    }

    @Test fun takePhoto() {
        optIn("camera")
        val result = probe("api.camera.requestPermission().then(p => p.granted ? api.camera.takePhoto() : p)", 90000)
        assertTrue(result.getInt("width") > 0 && result.getInt("height") > 0)
        val uri = android.net.Uri.parse(result.getString("uri"))
        val resolver = instrumentation.targetContext.contentResolver
        resolver.openInputStream(uri)!!.use { assertTrue(it.read() >= 0) }
        resolver.delete(uri, null, null)
    }

    @Test fun locationFix() {
        optIn("location")
        val result = probe("api.location.getCurrentPosition({timeout:15000})", 20000)
        assertTrue(result.optString("errorCode"), result.getBoolean("success"))
        val position = result.getJSONObject("position")
        assertTrue(position.getDouble("latitude") in -90.0..90.0)
        assertTrue(position.getDouble("longitude") in -180.0..180.0)
    }

    @Test fun locationWatch() {
        optIn("location")
        val result = probe("""new Promise(resolve => {
            let id;
            api.location.watchPosition(pos => {
                if (id !== undefined && Number.isFinite(pos.latitude)) {
                    api.location.clearWatch(id).then(resolve);
                }
            }, {interval: 1000}).then(r => {
                if (r.success) id = r.watchId;
                else resolve(r);
            });
        })""", 20000)
        assertTrue(result.optString("errorCode"), result.getBoolean("success"))
    }

    @Test fun localNotification() {
        optIn("notification")
        val result = probe("api.notification.show({id:8127,title:'AngNative test'}).then(r => r.success ? api.notification.cancel(r.id) : r)")
        assertTrue(result.getBoolean("success"))
    }

    @Test fun biometricPrompt() {
        optIn("biometric")
        val result = probe("api.biometric.authenticate({title:'AngNative test'})", 90000)
        assertTrue(result.optString("errorCode"), result.getBoolean("success"))
    }
}
