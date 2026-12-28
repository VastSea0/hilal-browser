package com.vastsea.hilal.browser

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.WebExtension
import org.mozilla.geckoview.WebRequestError
import java.util.UUID

enum class Security { None, Secure, Insecure }

/** Why a page could not be shown. */
enum class PageError {
    Offline, UnknownHost, Timeout, Refused, Insecure, HttpsOnly, BadAddress, Crashed, Other;

    companion object {
        fun of(error: WebRequestError): PageError = when (error.code) {
            WebRequestError.ERROR_OFFLINE -> Offline
            WebRequestError.ERROR_UNKNOWN_HOST, WebRequestError.ERROR_UNKNOWN_PROXY_HOST -> UnknownHost
            WebRequestError.ERROR_NET_TIMEOUT -> Timeout
            WebRequestError.ERROR_CONNECTION_REFUSED, WebRequestError.ERROR_PROXY_CONNECTION_REFUSED,
            WebRequestError.ERROR_NET_RESET, WebRequestError.ERROR_NET_INTERRUPT,
            WebRequestError.ERROR_PORT_BLOCKED -> Refused
            WebRequestError.ERROR_HTTPS_ONLY -> HttpsOnly
            WebRequestError.ERROR_BAD_HSTS_CERT -> Insecure
            WebRequestError.ERROR_UNKNOWN_PROTOCOL -> BadAddress
            else -> when (error.category) {
                WebRequestError.ERROR_CATEGORY_SECURITY -> Insecure
                WebRequestError.ERROR_CATEGORY_URI -> BadAddress
                else -> Other
            }
        }
    }
}

/** What Gecko's tracking protection stopped on a page. */
@Immutable
data class BlockedTrackers(val count: Int = 0, val hosts: List<String> = emptyList()) {
    operator fun plus(host: String): BlockedTrackers {
        val isNew = host.isNotEmpty() && host !in hosts && hosts.size < MAX_HOSTS
        return BlockedTrackers(count + 1, if (isNew) hosts + host else hosts)
    }

    private companion object {
        const val MAX_HOSTS = 25
    }
}

/** A tab or a folder in a list of tabs. */
sealed interface TabRow {
    val id: String
}

/**
 * A tab and what is known about its page. The page is opened when the tab is first shown, so that
 * the tabs of the last session cost nothing until then.
 */
class Tab(
    session: GeckoSession,
    val isPrivate: Boolean,
    workspaceId: String,
    override val id: String = UUID.randomUUID().toString(),
) : TabRow {
    /** Another one takes its place when the tab moves to a workspace with its own cookies. */
    var session by mutableStateOf(session)

    var url by mutableStateOf("")
    var title by mutableStateOf("")

    /** Whether the first page is on its way. Until then Gecko reports an empty one. */
    var isOpening = false
    var isLoading by mutableStateOf(false)
    var progress by mutableIntStateOf(0)
    var canGoBack by mutableStateOf(false)
    var canGoForward by mutableStateOf(false)
    var security by mutableStateOf(Security.None)
    var certificateIssuer by mutableStateOf<String?>(null)
    var blockedTrackers by mutableStateOf(BlockedTrackers())
    var isFullscreen by mutableStateOf(false)
    var error by mutableStateOf<PageError?>(null)

    /** The color a site gives itself. */
    var siteColor by mutableStateOf<Color?>(null)

    /** What add-ons show for the page in place of their usual button, by their ids. */
    val addonActions = mutableStateMapOf<String, WebExtension.Action>()

    /** Whether Gecko has drawn the page since it came on the screen. */
    var isPainted by mutableStateOf(false)
    var thumbnail by mutableStateOf<ImageBitmap?>(null)

    var workspaceId by mutableStateOf(workspaceId)
    var folderId by mutableStateOf<String?>(null)
    var isPinned by mutableStateOf(false)
    var isDesktop by mutableStateOf(false)
    var lastUsed by mutableLongStateOf(System.currentTimeMillis())

    /** History, scroll position and form fields as Gecko describes them; null for a new page. */
    var pageState by mutableStateOf<String?>(null)

    val isBlank: Boolean get() = url.isEmpty() || url == "about:blank"
    val isWebsite: Boolean get() = isWebsite(url)
    val name: String get() = title.ifBlank { url }
}

fun isWebsite(url: String): Boolean = url.startsWith("http://") || url.startsWith("https://")
