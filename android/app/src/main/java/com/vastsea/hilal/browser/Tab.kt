package com.vastsea.hilal.browser

import androidx.compose.runtime.Immutable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.WebRequestError

enum class Security { None, Secure, Insecure }

enum class ErrorKind {
    Offline,
    DnsNotFound,
    ConnectionTimeout,
    ConnectionRefused,
    SslSecurity,
    HttpsOnly,
    MalformedUrl,
    Generic,
}

@Immutable
data class PageLoadError(
    val url: String,
    val kind: ErrorKind,
    val rawCode: Int = 0,
    val rawCategory: Int = 0,
) {
    companion object {
        fun fromGeckoError(url: String, code: Int, category: Int): PageLoadError {
            val kind = when {
                code == WebRequestError.ERROR_OFFLINE -> ErrorKind.Offline
                code == WebRequestError.ERROR_UNKNOWN_HOST ||
                    code == WebRequestError.ERROR_UNKNOWN_PROXY_HOST -> ErrorKind.DnsNotFound
                code == WebRequestError.ERROR_NET_TIMEOUT -> ErrorKind.ConnectionTimeout
                code == WebRequestError.ERROR_CONNECTION_REFUSED ||
                    code == WebRequestError.ERROR_PROXY_CONNECTION_REFUSED ||
                    code == WebRequestError.ERROR_NET_RESET ||
                    code == WebRequestError.ERROR_NET_INTERRUPT ||
                    code == WebRequestError.ERROR_PORT_BLOCKED -> ErrorKind.ConnectionRefused
                code == WebRequestError.ERROR_HTTPS_ONLY -> ErrorKind.HttpsOnly
                category == WebRequestError.ERROR_CATEGORY_SECURITY ||
                    code == WebRequestError.ERROR_SECURITY_SSL ||
                    code == WebRequestError.ERROR_SECURITY_BAD_CERT ||
                    code == WebRequestError.ERROR_BAD_HSTS_CERT -> ErrorKind.SslSecurity
                category == WebRequestError.ERROR_CATEGORY_URI ||
                    code == WebRequestError.ERROR_MALFORMED_URI ||
                    code == WebRequestError.ERROR_UNKNOWN_PROTOCOL -> ErrorKind.MalformedUrl
                else -> ErrorKind.Generic
            }
            return PageLoadError(url = url, kind = kind, rawCode = code, rawCategory = category)
        }
    }
}

@Immutable
data class TabState(
    val id: String,
    val url: String = "",
    val title: String = "",
    val progress: Int = 0,
    val isLoading: Boolean = false,
    val canGoBack: Boolean = false,
    val canGoForward: Boolean = false,
    val security: Security = Security.None,
    val certificateIssuer: String? = null,
    val blockedTrackersCount: Int = 0,
    val blockedTrackerHosts: List<String> = emptyList(),
    val isPrivate: Boolean = false,
    val isFullscreen: Boolean = false,
    val desktopMode: Boolean = false,
    /** Pinned tabs appear as compact tiles at the top of the tab overview and sidebar. */
    val isPinned: Boolean = false,
    /** Optional TabFolder id for normal tabs. */
    val folderId: String? = null,
    /** Extracted site theme-color / dominant accent ARGB for Follow Site Color mode. */
    val siteThemeColor: Long? = null,
    /** Populated when top-level navigation fails so native M3E error UI renders instead of raw HTML. */
    val pageError: PageLoadError? = null,
    /** Ignored for private tabs. */
    val workspaceId: String = Workspace.DEFAULT_ID,
    val lastAccessed: Long = System.currentTimeMillis(),
) {
    val isBlank: Boolean get() = url.isEmpty() || url == ABOUT_BLANK
    val displayTitle: String get() = title.ifBlank { url }

    companion object {
        const val ABOUT_BLANK = "about:blank"
        const val ERROR_COVER_DATA_URI = "data:text/html;charset=utf-8,<!doctype html><title></title>"
    }
}

/**
 * One browser tab: a GeckoSession plus the UI state derived from its delegates.
 * The session is opened lazily so restored background tabs cost nothing until selected.
 */
class Tab(
    val id: String,
    session: GeckoSession,
    initial: TabState,
    /** Last serialized GeckoSession.SessionState, kept for persistence and lazy restore. */
    var sessionState: String? = null,
) {
    /** Replaced when the content process crashes and the tab is rebuilt. */
    var session: GeckoSession = session
        internal set

    private val _state = MutableStateFlow(initial)
    val state: StateFlow<TabState> = _state.asStateFlow()
    val current: TabState get() = _state.value

    /** URL to load when the session is first opened, used for restored tabs without history. */
    var pendingUrl: String? = null

    internal fun update(transform: (TabState) -> TabState) = _state.update(transform)
}
