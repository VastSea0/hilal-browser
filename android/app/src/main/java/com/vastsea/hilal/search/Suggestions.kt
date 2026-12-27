package com.vastsea.hilal.search

import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.data.HilalDatabase
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONException
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** What the address bar offers for a text. */
sealed interface Suggestion {
    /** [workspace] is set if it is another one than on the screen. */
    data class OpenTab(val tab: Tab, val workspace: Workspace?) : Suggestion
    data class SwitchTo(val workspace: Workspace) : Suggestion
    data class Page(val url: String, val title: String, val isBookmark: Boolean) : Suggestion
    data class Query(val text: String) : Suggestion
    data class UseBang(val match: BangMatch) : Suggestion
}

class Suggestions(private val tabs: TabStore, private val database: HilalDatabase, private val search: Search) {
    /** What the phone knows itself. Without a [text] these are the tabs used last. */
    suspend fun local(text: String, isPrivate: Boolean): List<Suggestion> {
        val bang = search.findBang(text)
        val bangs = listOfNotNull(bang) + search.completeBang(text).filter { it.bang != bang?.bang }
        if (bangs.isNotEmpty()) return bangs.take(6).map(Suggestion::UseBang)

        val open = tabs.tabs.filter {
            it != tabs.active && !it.isBlank && it.isPrivate == isPrivate &&
                (it.title.contains(text, ignoreCase = true) || displayUrl(it.url).contains(text, ignoreCase = true)) &&
                (text.isNotEmpty() || it.workspaceId == tabs.workspaceId)
        }.sortedByDescending { it.lastUsed }.distinctBy { it.url }.take(4).map { tab ->
            Suggestion.OpenTab(tab, tabs.workspaces.find { it.id == tab.workspaceId && !isPrivate && it.id != tabs.workspaceId })
        }
        if (text.isEmpty()) return open

        val workspaces = tabs.workspaces.filter { !isPrivate && it.id != tabs.workspaceId && it.name.contains(text, ignoreCase = true) }
        val pages = database.bookmarks().search(text, 4).map { Suggestion.Page(it.url, it.title, isBookmark = true) } +
            database.history().search(text, 6).map { Suggestion.Page(it.url, it.title, isBookmark = false) }
        return workspaces.take(3).map(Suggestion::SwitchTo) + open +
            pages.distinctBy { it.url }.filter { page -> open.none { it.tab.url == page.url } }.take(5)
    }

    /** What the search engine suggests. */
    suspend fun queries(text: String): List<Suggestion.Query> {
        val address = search.engine.suggestUrl ?: return emptyList()
        return withContext(Dispatchers.IO) {
            val connection = URL(address.fill(text)).openConnection() as HttpURLConnection
            connection.connectTimeout = 2_500
            connection.readTimeout = 2_500
            try {
                val answer = JSONArray(connection.inputStream.bufferedReader().use { it.readText() }).getJSONArray(1)
                (0 until answer.length()).map(answer::getString).filter { !it.equals(text, ignoreCase = true) }.take(5).map(Suggestion::Query)
            } catch (_: IOException) {
                emptyList()
            } catch (_: JSONException) {
                emptyList()
            } finally {
                connection.disconnect()
            }
        }
    }
}
