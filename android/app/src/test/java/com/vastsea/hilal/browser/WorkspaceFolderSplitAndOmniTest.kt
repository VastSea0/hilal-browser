package com.vastsea.hilal.browser

import androidx.compose.ui.graphics.luminance
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.search.BrowserCommandId
import com.vastsea.hilal.search.CommandDescriptor
import com.vastsea.hilal.search.OpenTabSnapshot
import com.vastsea.hilal.search.Suggestion
import com.vastsea.hilal.search.SuggestionProvider
import com.vastsea.hilal.ui.theme.TonalPaletteGenerator
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.mozilla.geckoview.WebRequestError

class WorkspaceFolderSplitAndOmniTest {

    @Test
    fun tonalPaletteGeneratesDistinctReadableLightAndDarkSchemesForEveryWorkspaceColor() {
        val lightPrimaries = mutableSetOf<Int>()
        for (wsColor in WorkspaceColor.entries) {
            val light = TonalPaletteGenerator.buildColorScheme(wsColor.argb, dark = false)
            val dark = TonalPaletteGenerator.buildColorScheme(wsColor.argb, dark = true)

            assertTrue(
                "Light background should be bright for ${wsColor.name}",
                light.background.luminance() > 0.80f,
            )
            assertTrue(
                "Light onBackground should be dark for ${wsColor.name}",
                light.onBackground.luminance() < 0.10f,
            )
            assertTrue(
                "Dark background should be dark for ${wsColor.name}",
                dark.background.luminance() < 0.08f,
            )
            assertTrue(
                "Dark onBackground should be light for ${wsColor.name}",
                dark.onBackground.luminance() > 0.65f,
            )
            assertTrue(
                "Dark primary should be brighter than light primary for ${wsColor.name}",
                dark.primary.luminance() > light.primary.luminance(),
            )
            lightPrimaries += light.primary.hashCode()
        }
        assertEquals(WorkspaceColor.entries.size, lightPrimaries.size)
    }

    @Test
    fun activeSeedResolutionPrioritizesBoostTintThenFollowSiteThenMode() {
        val wsArgb = WorkspaceColor.Purple.argb
        val globalArgb = WorkspaceColor.Turquoise.argb
        val siteArgb = WorkspaceColor.Orange.argb
        val boostArgb = WorkspaceColor.Red.argb

        assertEquals(
            boostArgb,
            TonalPaletteGenerator.resolveActiveSeedArgb(
                accentMode = AccentMode.Workspace,
                workspaceColorArgb = wsArgb,
                globalAccentArgb = globalArgb,
                siteColorArgb = siteArgb,
                boostTintArgb = boostArgb,
            ),
        )
        assertEquals(
            siteArgb,
            TonalPaletteGenerator.resolveActiveSeedArgb(
                accentMode = AccentMode.FollowSite,
                workspaceColorArgb = wsArgb,
                globalAccentArgb = globalArgb,
                siteColorArgb = siteArgb,
                boostTintArgb = null,
            ),
        )
        assertEquals(
            wsArgb,
            TonalPaletteGenerator.resolveActiveSeedArgb(
                accentMode = AccentMode.FollowSite,
                workspaceColorArgb = wsArgb,
                globalAccentArgb = globalArgb,
                siteColorArgb = null,
                boostTintArgb = null,
            ),
        )
        assertEquals(
            globalArgb,
            TonalPaletteGenerator.resolveActiveSeedArgb(
                accentMode = AccentMode.Global,
                workspaceColorArgb = wsArgb,
                globalAccentArgb = globalArgb,
                siteColorArgb = siteArgb,
                boostTintArgb = null,
            ),
        )
        assertEquals(
            wsArgb,
            TonalPaletteGenerator.resolveActiveSeedArgb(
                accentMode = AccentMode.Workspace,
                workspaceColorArgb = wsArgb,
                globalAccentArgb = globalArgb,
                siteColorArgb = siteArgb,
                boostTintArgb = null,
            ),
        )
    }

    @Test
    fun tabSessionCodecRoundTripsWorkspacesFoldersPinnedTabsAndSplitView() {
        val defaultWs = Workspace.default("Default")
        val workWs = Workspace("ws-work", "Work", WorkspaceIcon.Work, WorkspaceColor.Turquoise, isolated = true)
        val folderA = TabFolder("f-docs", "Docs", WorkspaceColor.Green, workWs.id, collapsed = false)
        val folderB = TabFolder("f-read", "Reading", WorkspaceColor.Orange, defaultWs.id, collapsed = true)

        val original = SavedSessionState(
            selectedId = "t-1",
            splitSecondaryId = "t-2",
            splitRatio = 0.62f,
            activeWorkspaceId = workWs.id,
            workspaces = listOf(defaultWs, workWs),
            folders = listOf(folderA, folderB),
            tabs = listOf(
                SavedTabEntry(
                    id = "t-1",
                    url = "https://mozilla.org",
                    title = "Mozilla",
                    sessionState = null,
                    workspaceId = workWs.id,
                    lastAccessed = 1000L,
                    desktopMode = true,
                    isPinned = true,
                    folderId = null,
                ),
                SavedTabEntry(
                    id = "t-2",
                    url = "https://developer.mozilla.org",
                    title = "MDN",
                    sessionState = "{\"entries\":[]}",
                    workspaceId = workWs.id,
                    lastAccessed = 2000L,
                    desktopMode = false,
                    isPinned = false,
                    folderId = folderA.id,
                ),
            ),
        )

        val encoded = TabSessionCodec.encode(original)
        val decoded = TabSessionCodec.decode(encoded, defaultWs)
        assertNotNull(decoded)
        decoded!!

        assertEquals("t-1", decoded.selectedId)
        assertEquals("t-2", decoded.splitSecondaryId)
        assertEquals(0.62f, decoded.splitRatio, 0.001f)
        assertEquals(workWs.id, decoded.activeWorkspaceId)
        assertEquals(2, decoded.workspaces.size)
        assertTrue(decoded.workspaces.first { it.id == workWs.id }.isolated)

        assertEquals(2, decoded.folders.size)
        val restoredFolderB = decoded.folders.first { it.id == folderB.id }
        assertEquals("Reading", restoredFolderB.name)
        assertEquals(WorkspaceColor.Orange, restoredFolderB.color)
        assertTrue(restoredFolderB.collapsed)

        val tab1 = decoded.tabs.first { it.id == "t-1" }
        assertTrue(tab1.isPinned)
        assertTrue(tab1.desktopMode)
        assertNull(tab1.folderId)

        val tab2 = decoded.tabs.first { it.id == "t-2" }
        assertFalse(tab2.isPinned)
        assertEquals(folderA.id, tab2.folderId)
        assertEquals("{\"entries\":[]}", tab2.sessionState)
    }

    @Test
    fun pageLoadErrorMapsGeckoErrorCodesAndCategoriesAccurately() {
        assertEquals(
            ErrorKind.Offline,
            PageLoadError.fromGeckoError("https://example.com", WebRequestError.ERROR_OFFLINE, WebRequestError.ERROR_CATEGORY_NETWORK).kind,
        )
        assertEquals(
            ErrorKind.DnsNotFound,
            PageLoadError.fromGeckoError("https://missing.invalid", WebRequestError.ERROR_UNKNOWN_HOST, WebRequestError.ERROR_CATEGORY_NETWORK).kind,
        )
        assertEquals(
            ErrorKind.ConnectionTimeout,
            PageLoadError.fromGeckoError("https://slow.example", WebRequestError.ERROR_NET_TIMEOUT, WebRequestError.ERROR_CATEGORY_NETWORK).kind,
        )
        assertEquals(
            ErrorKind.ConnectionRefused,
            PageLoadError.fromGeckoError("https://127.0.0.1:9999", WebRequestError.ERROR_CONNECTION_REFUSED, WebRequestError.ERROR_CATEGORY_NETWORK).kind,
        )
        assertEquals(
            ErrorKind.HttpsOnly,
            PageLoadError.fromGeckoError("http://plain.example", WebRequestError.ERROR_HTTPS_ONLY, WebRequestError.ERROR_CATEGORY_SECURITY).kind,
        )
        assertEquals(
            ErrorKind.SslSecurity,
            PageLoadError.fromGeckoError("https://expired.badssl.com", WebRequestError.ERROR_SECURITY_BAD_CERT, WebRequestError.ERROR_CATEGORY_SECURITY).kind,
        )
        assertEquals(
            ErrorKind.MalformedUrl,
            PageLoadError.fromGeckoError("ht!tp://bad", WebRequestError.ERROR_MALFORMED_URI, WebRequestError.ERROR_CATEGORY_URI).kind,
        )
    }

    @Test
    fun omniSearchMatchesCommandsWorkspacesAndCrossWorkspaceOpenTabsWhileIsolatingPrivateMode() {
        val commands = listOf(
            CommandDescriptor(BrowserCommandId.BoostSite, "Boost this site", "Restyle colors, fonts, and zap elements", listOf("boost", "style", "zap")),
            CommandDescriptor(BrowserCommandId.ToggleSplitView, "Split view", "View two tabs side by side", listOf("split", "dual")),
            CommandDescriptor(BrowserCommandId.ColorPanel, "Color panel", "Change browser accent and automatic Boosts", listOf("theme", "accent")),
        )
        val defaultWs = Workspace.default("Personal")
        val studyWs = Workspace("ws-study", "Study Research", WorkspaceIcon.School, WorkspaceColor.Green, isolated = false)
        val workspaces = listOf(defaultWs, studyWs)

        val tabs = listOf(
            OpenTabSnapshot("t-active", "Current Page", "https://current.example", defaultWs.id, "Personal", isPrivate = false, lastAccessed = 5000L),
            OpenTabSnapshot("t-study", "Rust Async Book", "https://rust-lang.github.io/async-book", studyWs.id, "Study Research", isPrivate = false, lastAccessed = 4000L),
            OpenTabSnapshot("t-priv", "Secret Research", "https://secret.example", defaultWs.id, "Personal", isPrivate = true, lastAccessed = 6000L),
        )

        val commandHits = SuggestionProvider.matchLocalOmniResults(
            query = "zap",
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = defaultWs.id,
            openTabs = tabs,
            activeTabId = "t-active",
            isPrivate = false,
        )
        assertTrue(commandHits.any { it is Suggestion.Command && it.id == BrowserCommandId.BoostSite })

        val studyHits = SuggestionProvider.matchLocalOmniResults(
            query = "study",
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = defaultWs.id,
            openTabs = tabs,
            activeTabId = "t-active",
            isPrivate = false,
        )
        val wsMatch = studyHits.filterIsInstance<Suggestion.WorkspaceMatch>().firstOrNull()
        assertNotNull(wsMatch)
        assertEquals("ws-study", wsMatch!!.workspace.id)
        assertEquals(1, wsMatch.tabCount)

        val rustHits = SuggestionProvider.matchLocalOmniResults(
            query = "rust",
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = defaultWs.id,
            openTabs = tabs,
            activeTabId = "t-active",
            isPrivate = false,
        )
        val tabMatch = rustHits.filterIsInstance<Suggestion.OpenTabMatch>().firstOrNull()
        assertNotNull(tabMatch)
        assertEquals("t-study", tabMatch!!.tabId)
        assertEquals("Study Research", tabMatch.workspaceName)

        // Private tabs must never leak into normal omni-search
        val secretInNormal = SuggestionProvider.matchLocalOmniResults(
            query = "secret",
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = defaultWs.id,
            openTabs = tabs,
            activeTabId = "t-active",
            isPrivate = false,
        )
        assertTrue(secretInNormal.filterIsInstance<Suggestion.OpenTabMatch>().isEmpty())

        // In private mode, private open tabs match and normal workspaces are hidden
        val secretInPrivate = SuggestionProvider.matchLocalOmniResults(
            query = "secret",
            commands = commands,
            workspaces = workspaces,
            activeWorkspaceId = defaultWs.id,
            openTabs = tabs,
            activeTabId = null,
            isPrivate = true,
        )
        assertEquals(1, secretInPrivate.filterIsInstance<Suggestion.OpenTabMatch>().size)
        assertNotEquals("t-study", secretInPrivate.filterIsInstance<Suggestion.OpenTabMatch>().first().tabId)
    }
}
