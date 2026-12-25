package com.vastsea.hilal.browser

import android.util.AtomicFile
import android.util.Log
import com.vastsea.hilal.data.objects
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException

internal data class SavedTab(
    val id: String,
    val url: String,
    val title: String,
    val pageState: String?,
    val workspaceId: String,
    val folderId: String?,
    val isPinned: Boolean,
    val isDesktop: Boolean,
    val lastUsed: Long,
)

/** The tabs, folders and workspaces that outlive the app. Private tabs never do. */
internal data class SavedTabs(
    val tabs: List<SavedTab> = emptyList(),
    val folders: List<TabFolder> = emptyList(),
    val workspaces: List<Workspace> = emptyList(),
    val workspaceId: String = Workspace.DEFAULT_ID,
    val selectedId: String? = null,
    val secondId: String? = null,
    val splitRatio: Float = 0.5f,
)

internal class SavedTabsFile(file: File) {
    private val file = AtomicFile(file)

    fun read(): SavedTabs = try {
        savedTabsFrom(JSONObject(file.readFully().decodeToString()))
    } catch (_: IOException) {
        SavedTabs()
    } catch (e: JSONException) {
        Log.w("HilalTabs", "The saved tabs are damaged", e)
        SavedTabs()
    }

    fun write(tabs: SavedTabs) {
        val stream = file.startWrite()
        try {
            stream.write(tabs.toJson().toString().encodeToByteArray())
            file.finishWrite(stream)
        } catch (e: IOException) {
            Log.w("HilalTabs", "The tabs were not saved", e)
            file.failWrite(stream)
        }
    }
}

internal fun SavedTabs.toJson(): JSONObject = JSONObject()
    .put("selected", selectedId)
    .put("splitSecondary", secondId)
    .put("splitRatio", splitRatio.toDouble())
    .put("activeWorkspace", workspaceId)
    .put("workspaces", JSONArray(workspaces.map {
        JSONObject()
            .put("id", it.id)
            .put("name", it.name)
            .put("icon", it.icon.name)
            .put("color", it.color.name)
            .put("isolated", it.isolated)
    }))
    .put("folders", JSONArray(folders.map {
        JSONObject()
            .put("id", it.id)
            .put("name", it.name)
            .put("color", it.color.name)
            .put("workspace", it.workspaceId)
            .put("collapsed", it.collapsed)
    }))
    .put("tabs", JSONArray(tabs.map {
        JSONObject()
            .put("id", it.id)
            .put("url", it.url)
            .put("title", it.title)
            .put("state", it.pageState)
            .put("workspace", it.workspaceId)
            .put("folder", it.folderId)
            .put("pinned", it.isPinned)
            .put("desktop", it.isDesktop)
            .put("lastAccessed", it.lastUsed)
    }))

internal fun savedTabsFrom(json: JSONObject) = SavedTabs(
    selectedId = json.text("selected"),
    secondId = json.text("splitSecondary"),
    splitRatio = json.optDouble("splitRatio", 0.5).toFloat(),
    workspaceId = json.text("activeWorkspace") ?: Workspace.DEFAULT_ID,
    workspaces = json.optJSONArray("workspaces").objects().map {
        Workspace(
            id = it.getString("id"),
            name = it.getString("name"),
            icon = WorkspaceIcon.entries.find { icon -> icon.name == it.text("icon") } ?: WorkspaceIcon.Circle,
            color = it.color(),
            isolated = it.optBoolean("isolated"),
        )
    },
    folders = json.optJSONArray("folders").objects().map {
        TabFolder(
            id = it.getString("id"),
            name = it.getString("name"),
            color = it.color(),
            workspaceId = it.text("workspace") ?: Workspace.DEFAULT_ID,
            collapsed = it.optBoolean("collapsed"),
        )
    },
    tabs = json.optJSONArray("tabs").objects().map {
        SavedTab(
            id = it.getString("id"),
            url = it.optString("url"),
            title = it.optString("title"),
            pageState = it.text("state"),
            workspaceId = it.text("workspace") ?: Workspace.DEFAULT_ID,
            folderId = it.text("folder"),
            isPinned = it.optBoolean("pinned"),
            isDesktop = it.optBoolean("desktop"),
            lastUsed = it.optLong("lastAccessed"),
        )
    },
)

private fun JSONObject.text(name: String): String? = if (isNull(name)) null else getString(name).ifEmpty { null }

private fun JSONObject.color() =
    WorkspaceColor.entries.find { it.name == text("color") } ?: WorkspaceColor.Blue
