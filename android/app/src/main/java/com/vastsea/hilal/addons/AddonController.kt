package com.vastsea.hilal.addons

import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.util.Log
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.Preferences
import com.vastsea.hilal.gecko.await
import com.vastsea.hilal.live.LiveExtension
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.WebExtension
import org.mozilla.geckoview.WebExtension.InstallException
import org.mozilla.geckoview.WebExtensionController
import java.io.File

@Immutable
data class Addon(val extension: WebExtension, val icon: Bitmap?) {
    val id: String get() = extension.id
    val name: String get() = extension.displayName
    val version: String get() = extension.metaData.version
    val description: String get() = extension.metaData.description.orEmpty()
    val isEnabled: Boolean get() = extension.metaData.enabled
    val optionsUrl: String? get() = extension.metaData.optionsPageUrl
}

private val WebExtension.displayName: String get() = metaData.name?.ifBlank { null } ?: id

/** The page behind the button of an add-on. */
class AddonPopup(val addon: Addon, val session: GeckoSession)

/** An add-on wants to be installed or updated and needs permissions for that. */
class AddonRequest(
    val name: String,
    val isUpdate: Boolean,
    val permissions: List<String>,
    val origins: List<String>,
    private val onAnswer: (Boolean) -> Unit,
) {
    fun answer(allow: Boolean) = onAnswer(allow)
}

/** What the last check for updates came to, by the names of the add-ons. */
@Immutable
data class AddonUpdates(
    val isChecking: Boolean = false,
    val isChecked: Boolean = false,
    val updated: List<String> = emptyList(),
    /** They need new permissions, for which only a check that the user starts asks. */
    val waiting: List<String> = emptyList(),
    /** Add-ons that would rather not stop now, as uBlock Origin does. */
    val afterRestart: List<String> = emptyList(),
    val hasFailed: Boolean = false,
)

class AddonController(
    private val context: Context,
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val tabs: TabStore,
    prefs: SharedPreferences,
) : Preferences(prefs) {
    private val controller = runtime.webExtensionController
    private val defaultActions = mutableStateMapOf<String, WebExtension.Action>()

    var addons by mutableStateOf(emptyList<Addon>())
        private set
    var popup by mutableStateOf<AddonPopup?>(null)
        private set
    var request by mutableStateOf<AddonRequest?>(null)
        private set
    var updates by mutableStateOf(AddonUpdates())
        private set
    private var lastUpdateCheck by long("last_update_check", 0)

    private var isInstallingBundled = false
    private var asksForUpdates = false
    private val declinedUpdates = mutableSetOf<String>()

    fun start() {
        controller.setPromptDelegate(Prompts())
        controller.setAddonManagerDelegate(object : WebExtensionController.AddonManagerDelegate {
            override fun onInstalled(extension: WebExtension) = refresh()
            override fun onEnabled(extension: WebExtension) = refresh()
            override fun onReady(extension: WebExtension) = refresh()
            override fun onDisabled(extension: WebExtension) = onGone(extension)
            override fun onUninstalled(extension: WebExtension) = onGone(extension)
        })
        scope.launch {
            val ublock = controller.list().await().orEmpty().find { it.id == UBLOCK_ID }
            if (ublock == null || isOlder(ublock.metaData.version, UBLOCK_VERSION)) installUblock(isUpdate = ublock != null)
            refresh()
            delay(60_000)
            while (true) {
                if (System.currentTimeMillis() - lastUpdateCheck >= UPDATE_INTERVAL) update(ask = false)
                // Shorter than the interval, because the time that the phone sleeps does not count.
                delay(60 * 60_000)
            }
        }
    }

    private fun refresh() {
        scope.launch {
            val extensions = controller.list().await().orEmpty().filter { it.id != LiveExtension.ID }
            for (extension in extensions) {
                extension.tabDelegate = newTabs
                extension.setActionDelegate(Actions(defaultActions))
                tabs.tabs.forEach { it.session.webExtensionController.setActionDelegate(extension, Actions(it.addonActions)) }
            }
            addons = extensions.map { Addon(it, it.metaData.icon.getBitmap(ICON_SIZE).await()) }.sortedBy { it.name.lowercase() }
        }
    }

    /** Lets add-ons know the pages of [tab]. */
    fun attach(tab: Tab) {
        for (addon in addons) tab.session.webExtensionController.setActionDelegate(addon.extension, Actions(tab.addonActions))
    }

    private fun onGone(extension: WebExtension) {
        if (popup?.addon?.id == extension.id) closePopup()
        defaultActions -= extension.id
        tabs.tabs.forEach { it.addonActions -= extension.id }
        refresh()
    }

    suspend fun install(url: String): Boolean = try {
        controller.install(url).await() != null
    } catch (e: InstallException) {
        Log.w(TAG, "Cannot install $url", e)
        false
    }

    fun setEnabled(addon: Addon, enabled: Boolean) {
        if (enabled) controller.enable(addon.extension, WebExtensionController.EnableSource.USER)
        else controller.disable(addon.extension, WebExtensionController.EnableSource.USER)
    }

    fun uninstall(addon: Addon) {
        controller.uninstall(addon.extension)
    }

    // Buttons

    /** What the button of [addon] shows for the page in [tab], or null if it has none. */
    fun actionOf(addon: Addon, tab: Tab?): WebExtension.Action? {
        val default = defaultActions[addon.id]
        val own = tab?.addonActions?.get(addon.id) ?: return default
        return if (default == null) own else own.withDefault(default)
    }

    private inner class Actions(private val actions: MutableMap<String, WebExtension.Action>) : WebExtension.ActionDelegate {
        override fun onBrowserAction(extension: WebExtension, session: GeckoSession?, action: WebExtension.Action) {
            actions[extension.id] = action
        }

        override fun onPageAction(extension: WebExtension, session: GeckoSession?, action: WebExtension.Action) {
            actions[extension.id] = action
        }

        override fun onTogglePopup(extension: WebExtension, action: WebExtension.Action) = openPopup(extension)

        override fun onOpenPopup(extension: WebExtension, action: WebExtension.Action) = openPopup(extension)
    }

    private fun openPopup(extension: WebExtension): GeckoResult<GeckoSession>? {
        val isOpen = popup?.addon?.id == extension.id
        closePopup()
        val addon = addons.find { it.id == extension.id }
        if (isOpen || addon == null) return null

        // The add-on sees the cookies that the page in front has.
        val page = tabs.active?.session?.settings
        val session = GeckoSession(
            GeckoSessionSettings.Builder().usePrivateMode(page?.usePrivateMode == true).contextId(page?.contextId).build(),
        )
        session.contentDelegate = object : GeckoSession.ContentDelegate {
            override fun onCloseRequest(session: GeckoSession) = closePopup()
        }
        session.navigationDelegate = object : GeckoSession.NavigationDelegate {
            override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession> {
                closePopup()
                return GeckoResult.fromValue(tabs.openWindow(uri, tabs.active, select = true))
            }
        }
        session.open(runtime)
        popup = AddonPopup(addon, session)
        return GeckoResult.fromValue(session)
    }

    fun closePopup() {
        popup?.session?.close()
        popup = null
    }

    private val newTabs = object : WebExtension.TabDelegate {
        override fun onNewTab(source: WebExtension, details: WebExtension.CreateTabDetails): GeckoResult<GeckoSession> {
            closePopup()
            return GeckoResult.fromValue(tabs.openWindow(details.url.orEmpty(), tabs.active, select = details.active != false))
        }

        override fun onOpenOptionsPage(source: WebExtension) {
            closePopup()
            source.metaData.optionsPageUrl?.let { tabs.newTab(it) }
        }
    }

    // Permissions

    private inner class Prompts : WebExtensionController.PromptDelegate {
        override fun onInstallPromptRequest(
            extension: WebExtension,
            permissions: Array<out String>,
            origins: Array<out String>,
            dataCollectionPermissions: Array<out String>,
        ): GeckoResult<WebExtension.PermissionPromptResponse> {
            if (isInstallingBundled) return GeckoResult.fromValue(WebExtension.PermissionPromptResponse(true, true, false))
            val result = GeckoResult<WebExtension.PermissionPromptResponse>()
            ask(extension, permissions, origins) { result.complete(WebExtension.PermissionPromptResponse(it, false, false)) }
            return result
        }

        override fun onUpdatePrompt(
            extension: WebExtension,
            newPermissions: Array<out String>,
            newOrigins: Array<out String>,
            newDataCollectionPermissions: Array<out String>,
        ): GeckoResult<AllowOrDeny> {
            if (isInstallingBundled) return GeckoResult.allow()
            if (!asksForUpdates) {
                declinedUpdates += extension.id
                return GeckoResult.deny()
            }
            val result = GeckoResult<AllowOrDeny>()
            ask(extension, newPermissions, newOrigins, isUpdate = true) {
                if (!it) declinedUpdates += extension.id
                result.complete(if (it) AllowOrDeny.ALLOW else AllowOrDeny.DENY)
            }
            return result
        }

        override fun onOptionalPrompt(
            extension: WebExtension,
            permissions: Array<out String>,
            origins: Array<out String>,
            dataCollectionPermissions: Array<out String>,
        ): GeckoResult<AllowOrDeny> {
            val result = GeckoResult<AllowOrDeny>()
            ask(extension, permissions, origins) { result.complete(if (it) AllowOrDeny.ALLOW else AllowOrDeny.DENY) }
            return result
        }
    }

    private fun ask(
        extension: WebExtension,
        permissions: Array<out String>,
        origins: Array<out String>,
        isUpdate: Boolean = false,
        onAnswer: (Boolean) -> Unit,
    ) {
        request?.answer(false)
        request = AddonRequest(extension.displayName, isUpdate, permissions.asList(), origins.asList()) {
            request = null
            onAnswer(it)
        }
    }

    // Updates

    fun checkForUpdates() {
        scope.launch { update(ask = true) }
    }

    private suspend fun update(ask: Boolean) {
        if (updates.isChecking) return
        var found = AddonUpdates(isChecked = true, afterRestart = updates.afterRestart)
        updates = found.copy(isChecking = true)
        asksForUpdates = ask
        declinedUpdates.clear()
        for ((extension) in addons) {
            val name = extension.displayName
            try {
                val new = controller.update(extension).await() ?: continue
                found = found.copy(updated = found.updated + "$name ${new.metaData.version}")
            } catch (e: InstallException) {
                found = when {
                    extension.id in declinedUpdates -> found.copy(waiting = found.waiting + name)
                    e.code == InstallException.ErrorCodes.ERROR_POSTPONED -> found.copy(afterRestart = found.afterRestart - name + name)
                    else -> found.copy(hasFailed = true)
                }
                Log.i(TAG, "No update for ${extension.id}", e)
            }
        }
        if (!found.hasFailed) lastUpdateCheck = System.currentTimeMillis()
        updates = found
        refresh()
    }

    /** Installs the uBlock Origin that comes with the app. An older one keeps its settings. */
    private suspend fun installUblock(isUpdate: Boolean) {
        val file = File(context.cacheDir, "$UBLOCK_ID.xpi")
        withContext(Dispatchers.IO) {
            context.assets.open("extensions/${file.name}").use { input -> file.outputStream().use(input::copyTo) }
        }
        isInstallingBundled = true
        try {
            val extension = controller.install("file://$file").await()
            if (isUpdate) tabs.loadUnfinishedAgain()
            else if (extension != null) controller.setAllowedInPrivateBrowsing(extension, true).await()
        } catch (e: InstallException) {
            Log.w(TAG, "Cannot install the uBlock Origin of the app", e)
        }
        isInstallingBundled = false
    }

    companion object {
        private const val TAG = "HilalAddons"
        private const val ICON_SIZE = 96
        private const val UPDATE_INTERVAL = 24 * 60 * 60_000L
        private const val UBLOCK_ID = "uBlock0@raymondhill.net"

        /** The version in assets/extensions; a unit test keeps the two together. */
        internal const val UBLOCK_VERSION = "1.78.0"
    }
}

/** Compares versions such as "1.78.0" number by number. */
internal fun isOlder(version: String, than: String): Boolean {
    fun partsOf(text: String) = text.split('.').map { it.takeWhile(Char::isDigit).toLongOrNull() ?: 0 }
    val old = partsOf(version)
    val new = partsOf(than)
    for (i in 0 until maxOf(old.size, new.size)) {
        val order = old.getOrElse(i) { 0 }.compareTo(new.getOrElse(i) { 0 })
        if (order != 0) return order < 0
    }
    return false
}
