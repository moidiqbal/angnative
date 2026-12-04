/**
 * NativeNavigationController.kt — Android native navigation controller.
 *
 * Implements the NativeNavigationController interface using Android's
 * FragmentManager for stack navigation and BottomNavigationView for tabs.
 * Communicates with the AngNative Rust host via the JNI bridge.
 */

package com.angnative.router

import android.app.Activity
import android.content.Context
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentManager
import androidx.fragment.app.FragmentTransaction
import com.angnative.app.AngNativeView
import com.angnative.app.NativeViewFactory
import com.angnative.app.JniBridge
import org.json.JSONArray
import org.json.JSONObject

/**
 * Native screen fragment that hosts an AngNativeView.
 */
class NativeScreenFragment : Fragment() {

    private var screenConfig: ScreenConfig? = null
    private lateinit var angNativeView: AngNativeView
    private var viewFactory: NativeViewFactory? = null
    private var jniBridge: JniBridge? = null

    companion object {
        fun newInstance(config: ScreenConfig): NativeScreenFragment {
            val fragment = NativeScreenFragment()
            fragment.screenConfig = config
            return fragment
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        retainInstance = true
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        angNativeView = AngNativeView(requireContext())
        
        // Initialize JNI bridge
        jniBridge = JniBridge(requireContext())
        jniBridge?.initHost()
        
        // Create view factory
        viewFactory = NativeViewFactory(requireContext(), angNativeView) { nodeId ->
            dispatchClickWithAncestors(nodeId)
        }
        jniBridge?.viewFactory = viewFactory
        
        // Load the Angular component for this screen
        if (screenConfig != null) {
            loadScreen(screenConfig!!)
        }
        
        return angNativeView
    }

    private fun loadScreen(config: ScreenConfig) {
        val bundle = config.componentBundle ?: return
        
        // Load the Angular component bundle
        val rc = jniBridge?.loadScript(bundle) ?: -1
        if (rc != 0) {
            Log.e("NativeNavigation", "Failed to load screen bundle: $rc")
            return
        }
        
        // Set root node
        viewFactory?.setRootNode(1)
        
        // Run layout
        val density = resources.displayMetrics.density
        val widthDp = (resources.displayMetrics.widthPixels / density).toFloat()
        val heightDp = (resources.displayMetrics.heightPixels / density).toFloat()
        
        val layoutJson = jniBridge?.runLayout(widthDp, heightDp)
        layoutJson?.let {
            viewFactory?.applyLayoutResult(it)
        }
    }

    private fun dispatchClickWithAncestors(nodeId: Long) {
        var current: Long? = nodeId
        var hops = 0
        while (current != null && current != 0L && hops < 32) {
            val action = viewFactory?.actionOf(current)
            val isRefresh = action == "refresh"
            val clicked = jniBridge?.dispatchNativeEvent(current, "click") ?: 0
            val pressed = jniBridge?.dispatchNativeEvent(current, "press") ?: 0
            Log.i("NativeNavigation", "Tap node=$current action=$action click=$clicked press=$pressed refresh=$isRefresh")
            if (clicked > 0 || pressed > 0 || isRefresh) break
            current = viewFactory?.parentOf(current)
            hops++
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        jniBridge?.destroyHost()
        viewFactory?.clear()
        viewFactory = null
        jniBridge = null
    }

    data class ScreenConfig(
        val id: String,
        val component: String, // Angular component class name
        val path: String,
        val title: String? = null,
        val showNavBar: Boolean = true,
        val componentBundle: String? = null,
        val nativeOptions: Map<String, Any> = emptyMap()
    )
}

/**
 * Android native navigation controller implementation.
 */
class AndroidNativeNavigationController(
    private val activity: AppCompatActivity,
    private val fragmentManager: FragmentManager,
    private val containerId: Int,
) : NativeNavigationController {

    private val tag = "AngNativeNavigation"
    private val screenStack = mutableListOf<NativeScreenFragment.ScreenConfig>()
    private val navigationListeners = mutableListOf<(NavigationEvent) -> Unit>()

    interface NativeNavigationController {
        fun pushScreen(config: ScreenConfig, options: PushOptions?): Boolean
        fun popScreen(options: PopOptions?): Boolean
        fun popToScreen(screenId: String, options: PopOptions?): Boolean
        fun resetStack(configs: List<ScreenConfig>, options: ResetOptions?): Boolean
        fun setTabs(tabs: List<TabConfig>): Boolean
        fun selectTab(tabId: String): Boolean
        fun getStack(): List<ScreenConfig>
        fun getTabs(): List<TabConfig>
        fun navigateByUrl(url: String): Boolean
        fun addNavigationListener(listener: (NavigationEvent) -> Unit)
        fun removeNavigationListener(listener: (NavigationEvent) -> Unit)
    }

    data class ScreenConfig(
        val id: String,
        val component: String,
        val path: String,
        val title: String? = null,
        val showNavBar: Boolean = true,
        val componentBundle: String? = null,
        val nativeOptions: Map<String, Any> = emptyMap()
    )

    data class TabConfig(
        val id: String,
        val label: String,
        val icon: String? = null,
        val selectedIcon: String? = null,
        val screen: ScreenConfig,
        val badge: Int = 0
    )

    data class PushOptions(
        val transition: Transition = Transition.SLIDE,
        val animated: Boolean = true
    )

    data class PopOptions(
        val transition: Transition = Transition.SLIDE,
        val animated: Boolean = true
    )

    data class ResetOptions(
        val transition: Transition = Transition.NONE,
        val animated: Boolean = true
    )

    enum class Transition {
        SLIDE, FADE, PUSH, MODAL, NONE
    }

    data class NavigationEvent(
        val type: String, // "push", "pop", "reset", "tabSelect", "back"
        val screenId: String? = null,
        val tabId: String? = null,
        val direction: String = "forward", // "forward", "back"
        val timestamp: Long = System.currentTimeMillis()
    )

    override fun pushScreen(config: ScreenConfig, options: PushOptions?): Boolean {
        val opts = options ?: PushOptions()
        val fragment = NativeScreenFragment.newInstance(config)
        
        val transaction = fragmentManager.beginTransaction()
        if (opts.animated) {
            transaction.setCustomAnimations(
                android.R.anim.slide_in_left,
                android.R.anim.slide_out_right,
                android.R.anim.slide_in_left,
                android.R.anim.slide_out_right
            )
        }
        
        transaction.add(containerId, fragment, config.id)
        transaction.addToBackStack(config.id)
        transaction.commit()
        
        screenStack.add(config)
        emitEvent(NavigationEvent("push", screenId = config.id))
        return true
    }

    override fun popScreen(options: PopOptions?): Boolean {
        val opts = options ?: PopOptions()
        if (screenStack.isEmpty()) return false
        
        val popped = screenStack.removeAt(screenStack.lastIndex)
        fragmentManager.popBackStack()
        
        emitEvent(NavigationEvent("pop", screenId = popped.id, direction = "back"))
        return true
    }

    override fun popToScreen(screenId: String, options: PopOptions?): Boolean {
        val opts = options ?: PopOptions()
        val index = screenStack.indexOfFirst { it.id == screenId }
        if (index < 0) return false
        
        val popped = screenStack.drop(index + 1)
        screenStack.removeRange(index + 1, screenStack.size)
        
        fragmentManager.popBackStack(screenId, FragmentManager.POP_BACK_STACK_INCLUSIVE)
        
        popped.forEach { screen ->
            emitEvent(NavigationEvent("pop", screenId = screen.id, direction = "back"))
        }
        return true
    }

    override fun resetStack(configs: List<ScreenConfig>, options: ResetOptions?): Boolean {
        val opts = options ?: ResetOptions()
        
        // Clear back stack
        fragmentManager.popBackStack(null, FragmentManager.POP_BACK_STACK_INCLUSIVE)
        
        // Add new stack
        val transaction = fragmentManager.beginTransaction()
        if (opts.animated) {
            transaction.setCustomAnimations(
                android.R.anim.fade_in,
                android.R.anim.fade_out
            )
        }
        
        configs.forEachIndexed { index, config ->
            val fragment = NativeScreenFragment.newInstance(config)
            val tag = config.id
            if (index == 0) {
                transaction.replace(containerId, fragment, tag)
            } else {
                transaction.add(containerId, fragment, tag)
            }
            transaction.addToBackStack(tag)
        }
        transaction.commit()
        
        screenStack.clear()
        screenStack.addAll(configs)
        emitEvent(NavigationEvent("reset"))
        return true
    }

    override fun setTabs(tabs: List<TabConfig>): Boolean {
        // Implementation would set up BottomNavigationView
        // This is a placeholder - full implementation needs a tab host activity
        return true
    }

    override fun selectTab(tabId: String): Boolean {
        emitEvent(NavigationEvent("tabSelect", tabId = tabId))
        return true
    }

    override fun getStack(): List<ScreenConfig> {
        return screenStack.toList()
    }

    override fun getTabs(): List<TabConfig> {
        return emptyList() // TODO: implement tab storage
    }

    override fun navigateByUrl(url: String): Boolean {
        // Parse URL and navigate
        // This would integrate with Angular Router's URL parsing
        return true
    }

    override fun addNavigationListener(listener: (NavigationEvent) -> Unit) {
        navigationListeners.add(listener)
    }

    override fun removeNavigationListener(listener: (NavigationEvent) -> Unit) {
        navigationListeners.remove(listener)
    }

    private fun emitEvent(event: NavigationEvent) {
        navigationListeners.forEach { it(event) }
    }
}

/**
 * JNI bridge for native navigation.
 * Called from Rust via the C ABI.
 */
class NativeNavigationJniBridge {

    companion object {
        @JvmStatic
        fun navigatePush(activity: AppCompatActivity, configJson: String): Boolean {
            // Called from Rust: parse config and push screen
            return try {
                val config = JSONObject(configJson)
                val screenConfig = NativeScreenFragment.ScreenConfig(
                    id = config.getString("id"),
                    component = config.getString("component"),
                    path = config.getString("path"),
                    title = config.optString("title").takeIf { it.isNotEmpty() },
                    showNavBar = config.optBoolean("showNavBar", true),
                    componentBundle = config.optString("componentBundle").takeIf { it.isNotEmpty() },
                    nativeOptions = parseOptions(config.optJSONObject("nativeOptions"))
                )
                // Get navigation controller from activity
                val controller = (activity as? NavigationHost)?.getNavigationController()
                controller?.pushScreen(screenConfig, NativeScreenFragment.PushOptions()) ?: false
            } catch (e: Exception) {
                Log.e("NativeNavigationJni", "navigatePush failed", e)
                false
            }
        }

        @JvmStatic
        fun navigatePop(activity: AppCompatActivity): Boolean {
            return try {
                val controller = (activity as? NavigationHost)?.getNavigationController()
                controller?.popScreen(NativeScreenFragment.PopOptions()) ?: false
            } catch (e: Exception) {
                Log.e("NativeNavigationJni", "navigatePop failed", e)
                false
            }
        }

        @JvmStatic
        fun navigateReset(activity: AppCompatActivity, configsJson: String): Boolean {
            return try {
                val array = JSONArray(configsJson)
                val configs = mutableListOf<NativeScreenFragment.ScreenConfig>()
                for (i in 0 until array.length()) {
                    val config = array.getJSONObject(i)
                    configs.add(NativeScreenFragment.ScreenConfig(
                        id = config.getString("id"),
                        component = config.getString("component"),
                        path = config.getString("path"),
                        title = config.optString("title").takeIf { it.isNotEmpty() },
                        showNavBar = config.optBoolean("showNavBar", true),
                        componentBundle = config.optString("componentBundle").takeIf { it.isNotEmpty() },
                        nativeOptions = parseOptions(config.optJSONObject("nativeOptions"))
                    ))
                }
                val controller = (activity as? NavigationHost)?.getNavigationController()
                controller?.resetStack(configs, NativeScreenFragment.ResetOptions()) ?: false
            } catch (e: Exception) {
                Log.e("NativeNavigationJni", "navigateReset failed", e)
                false
            }
        }

        private fun parseOptions(json: JSONObject?): Map<String, Any> {
            if (json == null) return emptyMap()
            val map = mutableMapOf<String, Any>()
            val keys = json.keys()
            while (keys.hasNext()) {
                val key = keys.next()
                map[key] = json.get(key)
            }
            return map
        }
    }
}

/**
 * Interface for activities that host navigation.
 */
interface NavigationHost {
    fun getNavigationController(): AndroidNativeNavigationController
}