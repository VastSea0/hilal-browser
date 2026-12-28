package com.vastsea.hilal.browser

import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.net.http.SslCertificate
import androidx.core.content.ContextCompat
import com.vastsea.hilal.data.BoostLink
import com.vastsea.hilal.data.HistoryDao
import com.vastsea.hilal.data.ProtectionLevel
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.search.hostOf
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.ContentDelegate
import org.mozilla.geckoview.GeckoSession.HistoryDelegate
import org.mozilla.geckoview.GeckoSession.NavigationDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission
import org.mozilla.geckoview.GeckoSession.ProgressDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate.PromptResponse
import org.mozilla.geckoview.WebRequestError
import org.mozilla.geckoview.WebResponse

/** An empty page under the app's own screen for [Tab.error]. */
private const val ERROR_PAGE = "data:text/html;charset=utf-8,<!doctype html><title></title>"

private const val EMPTY_PAGE = "about:blank"

/** What Gecko opens itself. Everything else belongs to another app. */
private val PAGE_SCHEMES = setOf(
    null, "http", "https", "about", "data", "blob", "file", "resource", "moz-extension", "view-source", "javascript",
)

/** Keeps [tab] in step with its page. */
internal class PageDelegate(
    private val tab: Tab,
    private val tabs: TabStore,
    private val settings: Settings,
    private val history: HistoryDao,
    private val scope: CoroutineScope,
) : NavigationDelegate, ProgressDelegate, ContentDelegate, HistoryDelegate, ContentBlocking.Delegate {
    private val keepsHistory get() = !tab.isPrivate && settings.protectionLevel != ProtectionLevel.Maximum

    override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) {
        tab.canGoBack = canGoBack
    }

    override fun onCanGoForward(session: GeckoSession, canGoForward: Boolean) {
        tab.canGoForward = canGoForward
    }

    override fun onLoadRequest(session: GeckoSession, request: NavigationDelegate.LoadRequest): GeckoResult<AllowOrDeny>? {
        val boost = BoostLink.from(request.uri)
        val uri = Uri.parse(request.uri)
        when {
            boost != null -> tabs.sharedBoost = boost
            uri.scheme?.lowercase() in PAGE_SCHEMES -> return GeckoResult.allow()
            else -> tabs.requests += PageRequest.OpenApp(tab, uri)
        }
        stayEmpty()
        return GeckoResult.deny()
    }

    override fun onPageStart(session: GeckoSession, url: String) {
        if (url == ERROR_PAGE || tab.isOpening && url == EMPTY_PAGE) return
        if (url != tab.url) tab.title = ""
        moveTo(url)
        tab.error = null
        tab.isLoading = true
        tab.progress = 0
    }

    override fun onLocationChange(
        session: GeckoSession,
        url: String?,
        perms: MutableList<ContentPermission>,
        hasUserGesture: Boolean,
    ) {
        if (url == null || url == ERROR_PAGE || tab.isOpening && url == EMPTY_PAGE) return
        tab.isOpening = false
        moveTo(url)
    }

    /** The address of a new tab turned out to be a download or something for another app. */
    private fun stayEmpty() {
        if (!tab.isOpening) return
        tab.isOpening = false
        moveTo(EMPTY_PAGE)
    }

    private fun moveTo(url: String) {
        val host = hostOf(url)
        if (host != hostOf(tab.url)) {
            tab.siteColor = null
            tab.security = Security.None
            tab.certificateIssuer = null
            tab.blockedTrackers = BlockedTrackers()
        }
        tab.url = url
        tab.session.settings.useTrackingProtection = host !in settings.trackersAllowedOn
    }

    override fun onProgressChange(session: GeckoSession, progress: Int) {
        tab.progress = progress
    }

    override fun onPageStop(session: GeckoSession, success: Boolean) {
        tab.isLoading = false
    }

    override fun onSecurityChange(session: GeckoSession, info: ProgressDelegate.SecurityInformation) {
        tab.security = when {
            info.isSecure && info.mixedModeActive != ProgressDelegate.SecurityInformation.CONTENT_LOADED -> Security.Secure
            tab.url.startsWith("http://") -> Security.Insecure
            else -> Security.None
        }
        tab.certificateIssuer = info.certificate?.let { SslCertificate(it).issuedBy }?.run { oName.ifEmpty { cName } }
    }

    override fun onSessionStateChange(session: GeckoSession, state: GeckoSession.SessionState) {
        if (tab.error == null) tab.pageState = state.toString()
    }

    override fun onLoadError(session: GeckoSession, uri: String?, error: WebRequestError): GeckoResult<String>? {
        if (uri != null && uri != ERROR_PAGE) moveTo(uri)
        tab.isOpening = false
        tab.isLoading = false
        tab.error = PageError.of(error)
        return GeckoResult.fromValue(ERROR_PAGE)
    }

    // Both close the session. A page that Android ended comes back by itself when it is on the
    // screen; one that crashed waits for the user, because it may well crash again.
    override fun onKill(session: GeckoSession) = tabs.showPages()

    override fun onCrash(session: GeckoSession) {
        tab.isLoading = false
        tab.error = PageError.Crashed
    }

    override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession>? =
        GeckoResult.fromValue(tabs.openWindow(uri, tab, select = true))

    override fun onCloseRequest(session: GeckoSession) = tabs.close(tab)

    override fun onFirstComposite(session: GeckoSession) {
        tab.isPainted = true
    }

    override fun onTitleChange(session: GeckoSession, title: String?) {
        if (tab.error != null || tab.isOpening) return
        tab.title = title.orEmpty()
        if (keepsHistory && tab.title.isNotBlank()) scope.launch { history.updateTitle(tab.url, tab.title) }
    }

    override fun onFullScreen(session: GeckoSession, fullScreen: Boolean) {
        tab.isFullscreen = fullScreen
    }

    override fun onContextMenu(session: GeckoSession, screenX: Int, screenY: Int, element: ContentDelegate.ContextElement) {
        if (element.linkUri != null || element.type == ContentDelegate.ContextElement.TYPE_IMAGE) tabs.requests += PageRequest.Menu(tab, element)
    }

    override fun onExternalResponse(session: GeckoSession, response: WebResponse) {
        stayEmpty()
        tabs.save(response, tab.isPrivate)
    }

    override fun onVisited(session: GeckoSession, url: String, lastVisitedURL: String?, flags: Int): GeckoResult<Boolean>? {
        val isPage = flags and HistoryDelegate.VISIT_TOP_LEVEL != 0 && flags and IGNORED_VISITS == 0
        if (!keepsHistory || !isPage || !url.startsWith("http")) return GeckoResult.fromValue(false)
        scope.launch { history.recordVisit(url, tab.title) }
        return GeckoResult.fromValue(true)
    }

    override fun getVisited(session: GeckoSession, urls: Array<out String>): GeckoResult<BooleanArray>? {
        if (!keepsHistory) return null
        val result = GeckoResult<BooleanArray>()
        scope.launch {
            // SQLite takes at most 999 values in one query on older phones.
            val visited = urls.asList().chunked(900).flatMap { history.visitedAmong(it) }.toSet()
            result.complete(BooleanArray(urls.size) { urls[it] in visited })
        }
        return result
    }

    override fun onContentBlocked(session: GeckoSession, event: ContentBlocking.BlockEvent) {
        if (event.isBlocking) tab.blockedTrackers += hostOf(event.uri)
    }

    private companion object {
        const val IGNORED_VISITS = HistoryDelegate.VISIT_REDIRECT_SOURCE or
            HistoryDelegate.VISIT_REDIRECT_SOURCE_PERMANENT or HistoryDelegate.VISIT_UNRECOVERABLE_ERROR
    }
}

/** Turns what a page asks into a [PageRequest]. */
internal class QuestionDelegate(
    private val tab: Tab,
    private val tabs: TabStore,
    private val settings: Settings,
    private val context: Context,
) : PromptDelegate, PermissionDelegate {
    private fun ask(prompt: PromptDelegate.BasePrompt): GeckoResult<PromptResponse> {
        val result = GeckoResult<PromptResponse>()
        val request = PageRequest.Prompt(tab, prompt, result)
        prompt.delegate = object : PromptDelegate.PromptInstanceDelegate {
            // The page is gone, or it took the question back.
            override fun onPromptDismiss(prompt: PromptDelegate.BasePrompt) {
                tabs.requests -= request
            }
        }
        tabs.requests += request
        return result
    }

    override fun onAlertPrompt(session: GeckoSession, prompt: PromptDelegate.AlertPrompt) = ask(prompt)
    override fun onButtonPrompt(session: GeckoSession, prompt: PromptDelegate.ButtonPrompt) = ask(prompt)
    override fun onTextPrompt(session: GeckoSession, prompt: PromptDelegate.TextPrompt) = ask(prompt)
    override fun onAuthPrompt(session: GeckoSession, prompt: PromptDelegate.AuthPrompt) = ask(prompt)
    override fun onChoicePrompt(session: GeckoSession, prompt: PromptDelegate.ChoicePrompt) = ask(prompt)
    override fun onDateTimePrompt(session: GeckoSession, prompt: PromptDelegate.DateTimePrompt) = ask(prompt)
    override fun onFilePrompt(session: GeckoSession, prompt: PromptDelegate.FilePrompt) = ask(prompt)
    override fun onSharePrompt(session: GeckoSession, prompt: PromptDelegate.SharePrompt) = ask(prompt)
    override fun onBeforeUnloadPrompt(session: GeckoSession, prompt: PromptDelegate.BeforeUnloadPrompt) = ask(prompt)
    override fun onRepostConfirmPrompt(session: GeckoSession, prompt: PromptDelegate.RepostConfirmPrompt) = ask(prompt)
    override fun onPopupPrompt(session: GeckoSession, prompt: PromptDelegate.PopupPrompt) = ask(prompt)

    override fun onContentPermissionRequest(session: GeckoSession, permission: ContentPermission): GeckoResult<Int>? {
        val asks = when (permission.permission) {
            PermissionDelegate.PERMISSION_AUTOPLAY_INAUDIBLE,
            PermissionDelegate.PERMISSION_PERSISTENT_STORAGE,
            -> return GeckoResult.fromValue(ContentPermission.VALUE_ALLOW)
            PermissionDelegate.PERMISSION_GEOLOCATION -> settings.protectionLevel != ProtectionLevel.Maximum
            PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION,
            PermissionDelegate.PERMISSION_XR,
            PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS,
            PermissionDelegate.PERMISSION_STORAGE_ACCESS,
            PermissionDelegate.PERMISSION_LOCAL_DEVICE_ACCESS,
            PermissionDelegate.PERMISSION_LOCAL_NETWORK_ACCESS,
            -> true
            else -> false
        }
        if (!asks) return GeckoResult.fromValue(ContentPermission.VALUE_DENY)
        val result = GeckoResult<Int>()
        tabs.requests += PageRequest.Permission(tab, hostOf(permission.uri), permission.permission) { allowed ->
            result.complete(if (allowed) ContentPermission.VALUE_ALLOW else ContentPermission.VALUE_DENY)
        }
        return result
    }

    override fun onMediaPermissionRequest(
        session: GeckoSession,
        uri: String,
        video: Array<out PermissionDelegate.MediaSource>?,
        audio: Array<out PermissionDelegate.MediaSource>?,
        callback: PermissionDelegate.MediaCallback,
    ) {
        if (settings.protectionLevel == ProtectionLevel.Maximum) return callback.reject()
        tabs.requests += PageRequest.Media(tab, hostOf(uri), video?.firstOrNull(), audio?.firstOrNull(), callback)
    }

    override fun onAndroidPermissionsRequest(
        session: GeckoSession,
        permissions: Array<out String>?,
        callback: PermissionDelegate.Callback,
    ) {
        val missing = permissions.orEmpty().filter {
            ContextCompat.checkSelfPermission(context, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isEmpty()) callback.grant() else tabs.requests += PageRequest.SystemPermissions(tab, missing, callback)
    }
}
