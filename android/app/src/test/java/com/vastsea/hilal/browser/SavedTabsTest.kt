package com.vastsea.hilal.browser

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test

class SavedTabsTest {
    @Test
    fun `tabs are kept as they are`() {
        val work = Workspace("Work", WorkspaceIcon.Work, WorkspaceColor.Turquoise, isolated = true)
        val folder = TabFolder("Trip", WorkspaceColor.Red, work.id, collapsed = true)
        val tab = SavedTab(
            id = "1", url = "https://a.org/", title = "A", pageState = "{}", workspaceId = work.id,
            folderId = folder.id, isPinned = false, isDesktop = true, lastUsed = 5,
        )
        val saved = SavedTabs(
            tabs = listOf(tab, tab.copy(id = "2", pageState = null, folderId = null, isPinned = true)),
            folders = listOf(folder),
            workspaces = listOf(work),
            workspaceId = work.id,
            selectedId = "1",
            splitRatio = 0.25f,
        )
        assertEquals(saved, savedTabsFrom(JSONObject(saved.toJson().toString())))
    }

    @Test
    fun `the first version's file can be read`() {
        val saved = savedTabsFrom(JSONObject("""{"selected": "1", "tabs": [{"id": "1", "url": "https://a.org/", "title": "A"}]}"""))
        assertEquals("1", saved.selectedId)
        assertEquals(Workspace.DEFAULT_ID, saved.tabs.single().workspaceId)
        assertEquals(Workspace.DEFAULT_ID, saved.workspaceId)
    }

    @Test
    fun `only isolated workspaces have their own cookies`() {
        assertEquals("hilal-ws-1", Workspace("Work", isolated = true, id = "1").contextId)
        assertEquals(null, Workspace("Work", id = "1").contextId)
        assertEquals(null, Workspace("Personal", isolated = true, id = Workspace.DEFAULT_ID).contextId)
    }
}
