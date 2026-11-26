package com.vastsea.hilal.addons

import android.content.Context
import android.graphics.Bitmap
import android.util.Log
import androidx.compose.runtime.Immutable
import com.vastsea.hilal.live.LiveApplier
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.WebExtension
import org.mozilla.geckoview.WebExtensionController
import java.io.File
import java.util.WeakHashMap
import kotlin.coroutines.resume

@Immutable
data class Addon(
    val id: String,
    val name: String,
    val version: String,
    val description: String,
    val enabled: Boolean,
    val optionsUrl: String?,
    val icon: Bitmap?,
    val extension: WebExtension,
)

@Immutable
data class AddonActionItem(
    val addonId: String,
    val addonName: String,
    val title: String,
    val badgeText: String?,
    val badgeBackgroundColor: Int?,
    val badgeTextColor: Int?,
    val enabled: Boolean,
    val icon: Bitmap?,
)

class AddonPopup(
    val addonId: String,
    val addonName: String,
    val icon: Bitmap?,
    val session: GeckoSession,
)

/** An install or update that needs the user's consent for the listed permissions. */
class PermissionRequest(
    val addonName: String,
    val permissions: List<String>,
    val origins: List<String>,
    private val onAnswer: (Boolean) -> Unit,
) {
    fun answer(allow: Boolean) = onAnswer(allow)
}

class AddonController(
    private val context: Context,
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
) {
    private val controller get() = runtime.webExtensionController

    private val _addons = MutableStateFlow<List<Addon>>(emptyList())
    val addons: StateFlow<List<Addon>> = _addons.asStateFlow()

    private val _permissionRequest = MutableStateFlow<PermissionRequest?>(null)
    val permissionRequest: StateFlow<PermissionRequest?> = _permissionRequest.asStateFlow()

    private val _activePopup = MutableStateFlow<AddonPopup?>(null)
    val activePopup: StateFlow<AddonPopup?> = _activePopup.asStateFlow()

    private val _actionRevision = MutableStateFlow(0)
    val actionRevision: StateFlow<Int> = _actionRevision.asStateFlow()

    /** Opens a tab for an extension (options page, tabs.create) and returns its session. */
    var openTab: ((url: String?, select: Boolean) -> GeckoSession)? = null

    /** Supplies (isPrivate, contextId) of the active tab so extension popups share its cookie jar. */
    var activeTabContext: (() -> Pair<Boolean, String?>)? = null

    private val lock = Any()
    private val defaultActions = HashMap<String, WebExtension.Action>()
    private val sessionActions = WeakHashMap<GeckoSession, MutableMap<String, WebExtension.Action>>()
    private val boundSessions = WeakHashMap<GeckoSession, Boolean>()

    private var bundledInstall = false

    fun start() {
        controller.setPromptDelegate(object : WebExtensionController.PromptDelegate {
            override fun onInstallPromptRequest(
                extension: WebExtension,
                permissions: Array<out String>,
                origins: Array<out String>,
                dataCollectionPermissions: Array<out String>,
            ): GeckoResult<WebExtension.PermissionPromptResponse> {
                if (bundledInstall) {
                    return GeckoResult.fromValue(WebExtension.PermissionPromptResponse(true, true, false))
                }
                val result = GeckoResult<WebExtension.PermissionPromptResponse>()
                ask(extension, permissions, origins) { allow ->
                    result.complete(WebExtension.PermissionPromptResponse(allow, false, false))
                }
                return result
            }

            override fun onUpdatePrompt(
                extension: WebExtension,
                newPermissions: Array<out String>,
                newOrigins: Array<out String>,
                newDataCollectionPermissions: Array<out String>,
            ): GeckoResult<AllowOrDeny> {
                val result = GeckoResult<AllowOrDeny>()
                ask(extension, newPermissions, newOrigins) { result.complete(if (it) AllowOrDeny.ALLOW else AllowOrDeny.DENY) }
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
        })
        controller.setAddonManagerDelegate(object : WebExtensionController.AddonManagerDelegate {
            override fun onInstalled(extension: WebExtension) {
                attachDelegates(extension)
                refresh()
            }

            override fun onUninstalled(extension: WebExtension) {
                synchronized(lock) {
                    defaultActions.remove(extension.id)
                    sessionActions.values.forEach { it.remove(extension.id) }
                }
                bumpActionRevision()
                refresh()
            }

            override fun onEnabled(extension: WebExtension) {
                attachDelegates(extension)
                refresh()
            }

            override fun onDisabled(extension: WebExtension) {
                if (_activePopup.value?.addonId == extension.id) closePopup()
                refresh()
            }

            override fun onReady(extension: WebExtension) {
                attachDelegates(extension)
                refresh()
            }
        })
        scope.launch {
            val installed = controller.list().await().orEmpty()
            installed.forEach(::attachDelegates)
            if (installed.none { it.id == UBLOCK_ID }) installBundledUblock()
            refresh()
        }
    }

    fun bindSession(session: GeckoSession) {
        val extensions = synchronized(lock) {
            boundSessions[session] = true
            _addons.value.map { it.extension }
        }
        extensions.forEach { ext -> attachSessionActionDelegate(session, ext) }
    }

    fun actionsForSession(session: GeckoSession?): List<AddonActionItem> {
        val currentAddons = _addons.value
        if (currentAddons.isEmpty()) return emptyList()
        return synchronized(lock) {
            val overrides = session?.let { sessionActions[it] }
            currentAddons.mapNotNull { addon ->
                if (!addon.enabled) return@mapNotNull null
                val def = defaultActions[addon.id]
                val ovr = overrides?.get(addon.id)
                val effective = when {
                    ovr != null && def != null -> ovr.withDefault(def)
                    ovr != null -> ovr
                    else -> def
                } ?: return@mapNotNull null
                AddonActionItem(
                    addonId = addon.id,
                    addonName = addon.name,
                    title = effective.title?.takeIf { it.isNotBlank() } ?: addon.name,
                    badgeText = effective.badgeText?.takeIf { it.isNotBlank() },
                    badgeBackgroundColor = effective.badgeBackgroundColor,
                    badgeTextColor = effective.badgeTextColor,
                    enabled = effective.enabled != false,
                    icon = addon.icon,
                )
            }
        }
    }

    fun triggerAction(addonId: String, session: GeckoSession?) {
        val effective = synchronized(lock) {
            val def = defaultActions[addonId]
            val ovr = session?.let { sessionActions[it]?.get(addonId) }
            when {
                ovr != null && def != null -> ovr.withDefault(def)
                ovr != null -> ovr
                else -> def
            }
        } ?: return
        if (effective.enabled != false) {
            effective.click()
        }
    }

    fun closePopup() {
        val previous = _activePopup.value ?: return
        _activePopup.value = null
        runCatching { previous.session.close() }
    }

    suspend fun install(url: String): Boolean {
        val extension = runCatching { controller.install(url).await() }
            .onFailure { Log.w(TAG, "Install failed for $url", it) }
            .getOrNull() ?: return false
        attachDelegates(extension)
        refresh()
        return true
    }

    fun setEnabled(addon: Addon, enabled: Boolean) {
        if (isInternalAddonId(addon.id)) return
        val result = if (enabled) controller.enable(addon.extension, WebExtensionController.EnableSource.USER)
        else controller.disable(addon.extension, WebExtensionController.EnableSource.USER)
        scope.launch { runCatching { result.await() }; refresh() }
    }

    fun uninstall(addon: Addon) {
        if (isInternalAddonId(addon.id)) return
        scope.launch { runCatching { controller.uninstall(addon.extension).await() }; refresh() }
    }

    fun openOptions(addon: Addon) {
        addon.optionsUrl?.let { openTab?.invoke(it, true)?.loadUri(it) }
    }

    fun refresh() {
        scope.launch {
            val list = runCatching { controller.list().await() }.getOrNull().orEmpty()
            val visible = list.filterNot { isInternalAddonId(it.id) }
            visible.forEach(::attachDelegates)
            _addons.value = visible
                .map { ext ->
                    val icon = runCatching { ext.metaData.icon.getBitmap(96).await() }.getOrNull()
                    Addon(
                        id = ext.id,
                        name = ext.metaData.name?.ifBlank { null } ?: ext.id,
                        version = ext.metaData.version,
                        description = ext.metaData.description.orEmpty(),
                        enabled = ext.metaData.enabled,
                        optionsUrl = ext.metaData.optionsPageUrl,
                        icon = icon,
                        extension = ext,
                    )
                }.sortedBy { it.name.lowercase() }
            bumpActionRevision()
        }
    }

    private fun bumpActionRevision() {
        _actionRevision.update { it + 1 }
    }

    private fun ask(extension: WebExtension, permissions: Array<out String>, origins: Array<out String>, done: (Boolean) -> Unit) {
        _permissionRequest.value = PermissionRequest(
            addonName = extension.metaData.name ?: extension.id,
            permissions = permissions.toList(),
            origins = origins.toList(),
        ) { allow ->
            _permissionRequest.update { null }
            done(allow)
        }
    }

    private fun attachDelegates(extension: WebExtension) {
        if (isInternalAddonId(extension.id)) return
        extension.tabDelegate = object : WebExtension.TabDelegate {
            override fun onNewTab(source: WebExtension, details: WebExtension.CreateTabDetails): GeckoResult<GeckoSession>? {
                val open = openTab ?: return null
                closePopup()
                return GeckoResult.fromValue(open(details.url, details.active != false))
            }

            override fun onOpenOptionsPage(source: WebExtension) {
                closePopup()
                source.metaData.optionsPageUrl?.let { url -> openTab?.invoke(url, true)?.loadUri(url) }
            }
        }
        extension.setActionDelegate(object : WebExtension.ActionDelegate {
            override fun onBrowserAction(ext: WebExtension, session: GeckoSession?, action: WebExtension.Action) {
                recordAction(ext.id, session, action)
            }

            override fun onPageAction(ext: WebExtension, session: GeckoSession?, action: WebExtension.Action) {
                recordAction(ext.id, session, action)
            }

            override fun onTogglePopup(ext: WebExtension, action: WebExtension.Action): GeckoResult<GeckoSession>? =
                openPopupSession(ext)

            override fun onOpenPopup(ext: WebExtension, action: WebExtension.Action): GeckoResult<GeckoSession>? =
                openPopupSession(ext)
        })
        val sessions = synchronized(lock) { boundSessions.keys.toList() }
        sessions.forEach { session -> attachSessionActionDelegate(session, extension) }
    }

    private fun attachSessionActionDelegate(session: GeckoSession, extension: WebExtension) {
        if (isInternalAddonId(extension.id)) return
        runCatching {
            session.webExtensionController.setActionDelegate(extension, object : WebExtension.ActionDelegate {
                override fun onBrowserAction(ext: WebExtension, s: GeckoSession?, action: WebExtension.Action) {
                    recordAction(ext.id, s ?: session, action)
                }

                override fun onPageAction(ext: WebExtension, s: GeckoSession?, action: WebExtension.Action) {
                    recordAction(ext.id, s ?: session, action)
                }

                override fun onTogglePopup(ext: WebExtension, action: WebExtension.Action): GeckoResult<GeckoSession>? =
                    openPopupSession(ext)

                override fun onOpenPopup(ext: WebExtension, action: WebExtension.Action): GeckoResult<GeckoSession>? =
                    openPopupSession(ext)
            })
        }
    }

    private fun recordAction(addonId: String, session: GeckoSession?, action: WebExtension.Action) {
        synchronized(lock) {
            if (session == null) {
                defaultActions[addonId] = action
            } else {
                val map = sessionActions.getOrPut(session) { HashMap() }
                map[addonId] = action
            }
        }
        bumpActionRevision()
    }

    private fun openPopupSession(extension: WebExtension): GeckoResult<GeckoSession> {
        val current = _activePopup.value
        if (current != null && current.addonId == extension.id) {
            closePopup()
            return GeckoResult.fromValue(null)
        }
        closePopup()
        val (isPrivate, contextId) = activeTabContext?.invoke() ?: (false to null)
        val popupSession = GeckoSession(
            GeckoSessionSettings.Builder()
                .usePrivateMode(isPrivate)
                .contextId(if (isPrivate) null else contextId)
                .build()
        )
        popupSession.contentDelegate = object : GeckoSession.ContentDelegate {
            override fun onCloseRequest(session: GeckoSession) {
                if (_activePopup.value?.session === session) closePopup()
            }
        }
        popupSession.navigationDelegate = object : GeckoSession.NavigationDelegate {
            override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession>? {
                val open = openTab ?: return null
                closePopup()
                return GeckoResult.fromValue(open(uri, true))
            }

            override fun onLoadRequest(
                session: GeckoSession,
                request: GeckoSession.NavigationDelegate.LoadRequest,
            ): GeckoResult<AllowOrDeny> = GeckoResult.fromValue(AllowOrDeny.ALLOW)
        }
        popupSession.open(runtime)
        val addon = _addons.value.firstOrNull { it.id == extension.id }
        _activePopup.value = AddonPopup(
            addonId = extension.id,
            addonName = addon?.name ?: extension.metaData.name ?: extension.id,
            icon = addon?.icon,
            session = popupSession,
        )
        return GeckoResult.fromValue(popupSession)
    }

    private suspend fun installBundledUblock() {
        val file = withContext(Dispatchers.IO) {
            File(context.filesDir, "extensions").apply { mkdirs() }.resolve("$UBLOCK_ID.xpi").also { target ->
                context.assets.open("extensions/$UBLOCK_ID.xpi").use { input ->
                    target.outputStream().use { input.copyTo(it) }
                }
            }
        }
        bundledInstall = true
        try {
            val extension = controller.install("file://${file.absolutePath}").await()
            if (extension != null) {
                controller.setAllowedInPrivateBrowsing(extension, true).await()
                attachDelegates(extension)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Bundled uBlock Origin install failed", e)
        } finally {
            bundledInstall = false
        }
    }

    companion object {
        private const val TAG = "AddonController"
        private const val UBLOCK_ID = "uBlock0@raymondhill.net"

        internal fun isInternalAddonId(id: String): Boolean = id == LiveApplier.EXTENSION_ID
    }
}

suspend fun <T> GeckoResult<T>.await(): T? = suspendCancellableCoroutine { cont ->
    then<Void>(
        { value -> cont.resume(value); null },
        { error -> cont.resumeWith(Result.failure(error)); null },
    )
}
