package com.vastsea.hilal

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.vastsea.hilal.browser.AndroidPermissions
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.gecko.GeckoProvider
import com.vastsea.hilal.ui.HilalApp
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoRuntimeSettings

private val WEB_SCHEMES = setOf("http", "https")

class MainActivity : ComponentActivity() {
    // Queue of Gecko permission requests waiting for the system dialog.
    // A single slot loses requests made while another dialog is pending.
    private data class PermissionRequest(
        val permissions: List<String>,
        val callback: (Boolean) -> Unit,
    )

    private var permissionQueue: MutableList<PermissionRequest> = mutableListOf()

    private val permissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { result ->
            val current = permissionQueue.removeFirstOrNull()
            current?.let {
                it.callback(result.filterKeys { k -> it.permissions.contains(k) }.values.all { it })
            }
            launchNextPermissionRequest()
        }

    private fun launchNextPermissionRequest() {
        if (permissionQueue.isNotEmpty()) {
            val request = permissionQueue[0]
            permissionLauncher.launch(request.permissions.toTypedArray())
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        var ready = false
        splash.setKeepOnScreenCondition { !ready }

        AndroidPermissions.attach { permissions, callback ->
            permissionQueue.add(PermissionRequest(permissions, callback))
            if (permissionQueue.size == 1) launchNextPermissionRequest()
        }

        lifecycleScope.launch {
            container.downloads.failInterrupted()
            container.tabs.restore()
            container.addons.start()
            container.liveApplier.start()
            handleIntent(intent)
            ready = true
        }

        // Live updates are opt-in by default; turning the switch off drops any cached bundle.
        var previousLiveUpdates = container.settings.current.liveUpdates
        lifecycleScope.launch {
            container.settings.settings.collect { settings ->
                if (settings.liveUpdates) {
                    container.live.start { container.settings.current.liveUpdates }
                } else if (previousLiveUpdates) {
                    container.live.disable()
                } else {
                    container.live.loadCachedOnly()
                }
                previousLiveUpdates = settings.liveUpdates
            }
        }

        // Pages follow the app theme unless the user asked for dark websites everywhere,
        // and runtime tracking/cookie/fingerprinting settings follow the selected privacy profile.
        lifecycleScope.launch {
            container.settings.settings.collect { settings ->
                container.runtime.settings.setPreferredColorScheme(
                    when {
                        settings.darkWebsites || settings.themeMode == ThemeMode.Dark -> GeckoRuntimeSettings.COLOR_SCHEME_DARK
                        settings.themeMode == ThemeMode.Light -> GeckoRuntimeSettings.COLOR_SCHEME_LIGHT
                        else -> GeckoRuntimeSettings.COLOR_SCHEME_SYSTEM
                    }
                )
                GeckoProvider.applyPrivacyProfile(container.runtime.settings, settings.privacyProfile, filesDir)
            }
        }

        setContent {
            HilalApp(container = container, onFullscreenChange = ::applyImmersive)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    override fun onStart() {
        super.onStart()
        container.live.checkIfStale(container.settings.current.liveUpdates)
    }

    override fun onStop() {
        super.onStop()
        container.tabs.persistNow()
        if (container.settings.current.biometricPrivateTabs) {
            container.setPrivateTabsUnlocked(false)
        }
    }

    override fun onDestroy() {
        AndroidPermissions.detach()
        // Gecko never gets an answer for requests the system dialog was about;
        // reject them so the waiting pages do not hang forever.
        val pending = permissionQueue
        permissionQueue = mutableListOf()
        pending.forEach { it.callback(false) }
        super.onDestroy()
    }

    private fun handleIntent(intent: Intent?) {
        val url = when (intent?.action) {
            // MainActivity is exported, so any app can send an explicit intent with
            // file:, data: or about: URLs. Only open what the intent filter declares.
            Intent.ACTION_VIEW -> intent.data?.takeIf { it.scheme?.lowercase() in WEB_SCHEMES }?.toString()
            Intent.ACTION_SEND -> intent.getStringExtra(Intent.EXTRA_TEXT)?.trim()
                ?.let { text -> Regex("https?://\\S+").find(text)?.value }
            else -> null
        } ?: return
        container.tabs.newTab(url)
        setIntent(Intent())
    }

    private fun applyImmersive(enabled: Boolean) {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        if (enabled) {
            controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            controller.hide(WindowInsetsCompat.Type.systemBars())
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars())
        }
    }
}
