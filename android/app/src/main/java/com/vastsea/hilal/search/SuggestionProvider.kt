package com.vastsea.hilal.search

import androidx.compose.runtime.Immutable
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.data.BookmarkDao
import com.vastsea.hilal.data.HistoryDao
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale

enum class BrowserCommandId {
    NewTab,
    NewPrivateTab,
    BoostSite,
    CommunityBoosts,
    ColorPanel,
    ToggleSplitView,
    ToggleCompactMode,
    NewWorkspace,
    ClearBrowsingData,
    OpenBookmarks,
    OpenHistory,
    OpenDownloads,
    OpenAddons,
    OpenSettings,
    ToggleDarkTheme,
    ToggleUiStyle,
    KeyboardShortcuts,
    OpenWelcome,
}

@Immutable
data class CommandDescriptor(
    val id: BrowserCommandId,
    val title: String,
    val subtitle: String,
    val keywords: List<String> = emptyList(),
)

@Immutable
data class OpenTabSnapshot(
    val id: String,
    val title: String,
    val url: String,
    val workspaceId: String,
    val workspaceName: String,
    val isPrivate: Boolean,
    val lastAccessed: Long,
)

@Immutable
sealed interface Suggestion {
    data class Command(val id: BrowserCommandId, val title: String, val subtitle: String) : Suggestion
    data class WorkspaceMatch(val workspace: Workspace, val tabCount: Int) : Suggestion
    data class OpenTabMatch(val tabId: String, val title: String, val url: String, val workspaceName: String) : Suggestion
    data class Page(val url: String, val title: String, val isBookmark: Boolean, val folder: String = "") : Suggestion
    data class Query(val text: String) : Suggestion
    data class BangHint(val bang: Bang, val queryTerms: String = "") : Suggestion
}

class SuggestionProvider(
    private val history: HistoryDao,
    private val bookmarks: BookmarkDao,
) {
    suspend fun suggest(
        input: String,
        engine: SearchEngine,
        includeRemote: Boolean,
        commands: List<CommandDescriptor> = emptyList(),
        workspaces: List<Workspace> = emptyList(),
        activeWorkspaceId: String = Workspace.DEFAULT_ID,
        openTabs: List<OpenTabSnapshot> = emptyList(),
        activeTabId: String? = null,
        isPrivate: Boolean = false,
    ): List<Suggestion> {
        val text = input.trim()
        if (text.isEmpty()) {
            return matchIdleSuggestions(
                commands = commands,
                openTabs = openTabs,
                activeWorkspaceId = activeWorkspaceId,
                activeTabId = activeTabId,
                isPrivate = isPrivate,
            )
        }
        Bangs.parse(text)?.let { (bang, terms) ->
            val others = if (!text.contains(' ')) {
                Bangs.matching(text).filterNot { it.trigger.equals(bang.trigger, ignoreCase = true) }.take(5)
            } else emptyList()
            return listOf(Suggestion.BangHint(bang, terms)) + others.map { Suggestion.BangHint(it) }
        }
        Bangs.matching(text).takeIf { it.isNotEmpty() }?.let { bangs ->
            return bangs.take(6).map { Suggestion.BangHint(it) }
        }

        val omniMatches = matchLocalOmniResults(
            query = text,
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = activeWorkspaceId,
            openTabs = openTabs,
            activeTabId = activeTabId,
            isPrivate = isPrivate,
        )
        val openTabUrls = omniMatches.filterIsInstance<Suggestion.OpenTabMatch>().map { it.url }.toSet()

        return coroutineScope {
            val remote = async { if (includeRemote) remote(text, engine) else emptyList() }
            val likeText = text
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_")
            val marks = withContext(Dispatchers.IO) { bookmarks.search(likeText) }
            val visits = withContext(Dispatchers.IO) { history.search(likeText) }
            val pages = (marks.map { Suggestion.Page(it.url, it.title, true, it.folder) } +
                visits.map { Suggestion.Page(it.url, it.title, false) })
                .filterNot { it.url in openTabUrls }
                .distinctBy { it.url }
                .take(5)
            val queries = remote.await()
                .filterNot { it.equals(text, ignoreCase = true) }
                .take(5)
                .map { Suggestion.Query(it) }
            omniMatches + pages + queries
        }
    }

    private suspend fun remote(text: String, engine: SearchEngine): List<String> = withContext(Dispatchers.IO) {
        val template = engine.suggestUrl ?: return@withContext emptyList()
        runCatching {
            val url = URL(template.replace("%s", URLEncoder.encode(text, "UTF-8")))
            val connection = (url.openConnection() as HttpURLConnection).apply {
                connectTimeout = 2_500
                readTimeout = 2_500
                setRequestProperty("Accept", "application/json")
            }
            try {
                val body = connection.inputStream.bufferedReader().use { it.readText() }
                val list = JSONArray(body).getJSONArray(1)
                (0 until list.length()).map { list.getString(it) }
            } finally {
                connection.disconnect()
            }
        }.getOrDefault(emptyList())
    }

    companion object {
        fun matchIdleSuggestions(
            commands: List<CommandDescriptor>,
            openTabs: List<OpenTabSnapshot>,
            activeWorkspaceId: String,
            activeTabId: String?,
            isPrivate: Boolean,
        ): List<Suggestion> {
            val recentTabs = openTabs
                .filter { tab ->
                    tab.id != activeTabId &&
                        tab.url.isNotBlank() &&
                        tab.url != "about:blank" &&
                        tab.isPrivate == isPrivate &&
                        (isPrivate || tab.workspaceId == activeWorkspaceId)
                }
                .sortedByDescending { it.lastAccessed }
                .take(4)
                .map { Suggestion.OpenTabMatch(it.id, it.title, it.url, it.workspaceName) }

            val quickIds = setOf(
                BrowserCommandId.BoostSite,
                BrowserCommandId.ColorPanel,
                BrowserCommandId.ToggleSplitView,
                BrowserCommandId.NewPrivateTab,
            )
            val quickCommands = commands
                .filter { it.id in quickIds }
                .map { Suggestion.Command(it.id, it.title, it.subtitle) }

            return recentTabs + quickCommands
        }

        fun matchLocalOmniResults(
            query: String,
            commands: List<CommandDescriptor>,
            workspaces: List<Workspace>,
            activeWorkspaceId: String,
            openTabs: List<OpenTabSnapshot>,
            activeTabId: String?,
            isPrivate: Boolean,
        ): List<Suggestion> {
            val needle = query.trim().lowercase(Locale.ROOT)
            if (needle.isEmpty()) return emptyList()

            val matchedCommands = commands
                .mapNotNull { cmd ->
                    val titleLower = cmd.title.lowercase(Locale.ROOT)
                    val subLower = cmd.subtitle.lowercase(Locale.ROOT)
                    val score = when {
                        titleLower.startsWith(needle) -> 3
                        cmd.keywords.any { it.lowercase(Locale.ROOT).startsWith(needle) } -> 2
                        needle.length >= 2 && (needle in titleLower || needle in subLower || cmd.keywords.any { needle in it.lowercase(Locale.ROOT) }) -> 1
                        else -> 0
                    }
                    if (score > 0) score to Suggestion.Command(cmd.id, cmd.title, cmd.subtitle) else null
                }
                .sortedByDescending { it.first }
                .take(3)
                .map { it.second }

            val matchedWorkspaces = if (isPrivate) {
                emptyList()
            } else {
                val tabCounts = openTabs.filterNot { it.isPrivate }.groupingBy { it.workspaceId }.eachCount()
                workspaces
                    .filter { ws ->
                        ws.id != activeWorkspaceId && ws.name.lowercase(Locale.ROOT).contains(needle)
                    }
                    .take(3)
                    .map { ws -> Suggestion.WorkspaceMatch(ws, tabCounts[ws.id] ?: 0) }
            }

            val matchedTabs = openTabs
                .filter { tab ->
                    tab.id != activeTabId &&
                        tab.url.isNotBlank() &&
                        tab.url != "about:blank" &&
                        tab.isPrivate == isPrivate &&
                        (tab.title.lowercase(Locale.ROOT).contains(needle) ||
                            InputResolver.displayUrl(tab.url).lowercase(Locale.ROOT).contains(needle))
                }
                .sortedByDescending { it.lastAccessed }
                .distinctBy { it.url }
                .take(4)
                .map { tab ->
                    Suggestion.OpenTabMatch(
                        tabId = tab.id,
                        title = tab.title,
                        url = tab.url,
                        workspaceName = if (tab.workspaceId != activeWorkspaceId && !tab.isPrivate) tab.workspaceName else "",
                    )
                }

            return matchedCommands + matchedWorkspaces + matchedTabs
        }
    }
}
