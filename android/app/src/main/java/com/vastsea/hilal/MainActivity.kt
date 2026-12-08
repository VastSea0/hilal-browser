package com.vastsea.hilal

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.KeyEvent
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
import com.vastsea.hilal.browser.KeyboardShortcuts
import com.vastsea.hilal.data.AppLanguage
import com.vastsea.hilal.data.BoostShareClient
import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.gecko.GeckoProvider
import com.vastsea.hilal.ui.HilalApp
import com.vastsea.hilal.ui.theme.AppLocaleManager
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoRuntimeSettings

private val WEB_SCHEMES = setOf("http", "https")
private const val BOOST_SCHEME = "hilal-boost"

class MainActivity : ComponentActivity() {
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

    override fun attachBaseContext(newBase: Context) {
        val lang = runCatching { SettingsRepository.readSavedLanguage(newBase) }
            .getOrDefault(AppLanguage.System)
        super.attachBaseContext(AppLocaleManager.wrapBaseContext(newBase, lang))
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
        // and runtime tracking/cookie/fingerprinting/locale settings follow user preferences.
        lifecycleScope.launch {
            container.settings.settings.collect { settings ->
                container.runtime.settings.setPreferredColorScheme(
                    when {
                        settings.darkWebsites || settings.themeMode == ThemeMode.Dark -> GeckoRuntimeSettings.COLOR_SCHEME_DARK
                        settings.themeMode == ThemeMode.Light -> GeckoRuntimeSettings.COLOR_SCHEME_LIGHT
                        else -> GeckoRuntimeSettings.COLOR_SCHEME_SYSTEM
                    },
                )
                container.runtime.settings.setLocales(AppLocaleManager.geckoLocalesFor(settings.appLanguage))
                GeckoProvider.applyPrivacyProfile(container.runtime.settings, settings.privacyProfile, filesDir)
            }
        }

        setContent {
            HilalApp(container = container, onFullscreenChange = ::applyImmersive)
        }
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (!container.isRecordingShortcut) {
            val action = KeyboardShortcuts.resolveAction(event, container.settings.current.keyboardShortcuts)
            if (action != null) {
                container.emitShortcut(action)
                return true
            }
        }
        return super.dispatchKeyEvent(event)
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
        val pending = permissionQueue
        permissionQueue = mutableListOf()
        pending.forEach { it.callback(false) }
        super.onDestroy()
    }

    private fun handleIntent(intent: Intent?) {
        when (intent?.action) {
            Intent.ACTION_VIEW -> {
                val data = intent.data ?: return
                val scheme = data.scheme?.lowercase() ?: return
                if (scheme == BOOST_SCHEME) {
                    BoostShareClient.parseShareReference(data.toString())?.let { ref ->
                        container.setPendingSharedBoost(ref)
                        setIntent(Intent())
                    }
                    return
                }
                if (scheme in WEB_SCHEMES) {
                    val rawUrl = data.toString()
                    val boostRef = BoostShareClient.parseShareReference(rawUrl)
                    if (boostRef != null) {
                        container.setPendingSharedBoost(boostRef)
                    } else {
                        container.tabs.newTab(rawUrl)
                    }
                    setIntent(Intent())
                }
            }
            Intent.ACTION_SEND -> {
                val rawText = intent.getStringExtra(Intent.EXTRA_TEXT)?.trim() ?: return
                val boostRef = BoostShareClient.parseShareReference(rawText)
                if (boostRef != null) {
                    container.setPendingSharedBoost(boostRef)
                    setIntent(Intent())
                    return
                }
                val url = Regex("https?://\\S+").find(rawText)?.value ?: return
                val urlBoostRef = BoostShareClient.parseShareReference(url)
                if (urlBoostRef != null) {
                    container.setPendingSharedBoost(urlBoostRef)
                } else {
                    container.tabs.newTab(url)
                }
                setIntent(Intent())
            }
        }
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
