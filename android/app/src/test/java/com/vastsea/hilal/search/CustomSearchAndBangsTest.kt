package com.vastsea.hilal.search

import com.vastsea.hilal.data.SettingsRepository
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CustomSearchAndBangsTest {

    @After
    fun tearDown() {
        SearchEngines.custom = emptyList()
        Bangs.custom = emptyList()
    }

    @Test
    fun customSearchEnginesRoundTripJsonAndOverrideOrExtendBuiltIns() {
        val kagi = SearchEngine("Kagi", "https://kagi.com/search?q=%s", "https://kagi.com/api/autosuggest?q=%s")
        val localSearx = SearchEngine("SearXNG", "http://127.0.0.1:8080/search?q=%s", null)

        val json = SettingsRepository.encodeCustomEngines(listOf(kagi, localSearx))
        val decoded = SettingsRepository.decodeCustomEngines(json)
        assertEquals(listOf(kagi, localSearx), decoded)

        SearchEngines.custom = decoded
        assertEquals("https://kagi.com/search?q=hilal+browser", InputResolver.resolve("hilal browser", SearchEngines.byName("Kagi")))
    }

    @Test
    fun customBangsRoundTripJsonAndOverrideBuiltInTriggers() {
        val customHn = Bang("hn", "Hacker News", "https://hn.algolia.com/?q=%s")
        val overrideMaps = Bang("m", "Apple Maps", "https://maps.apple.com/?q=%s")

        val json = SettingsRepository.encodeCustomBangs(listOf(customHn, overrideMaps))
        val decoded = SettingsRepository.decodeCustomBangs(json)
        assertEquals(listOf(customHn, overrideMaps), decoded)

        Bangs.custom = decoded
        assertEquals(
            "https://hn.algolia.com/?q=geckoview",
            InputResolver.resolve("!hn geckoview", SearchEngines.byName("DuckDuckGo")),
        )
        assertEquals(
            "https://maps.apple.com/?q=istanbul",
            InputResolver.resolve("!m istanbul", SearchEngines.byName("DuckDuckGo")),
        )
    }

    @Test
    fun templateAndTriggerValidatorsRejectInvalidInputs() {
        assertTrue(SearchEngines.isValidTemplate("https://example.com/?q=%s"))
        assertTrue(SearchEngines.isValidTemplate("http://localhost:8080/?q=%s"))
        assertFalse(SearchEngines.isValidTemplate("https://example.com/no-placeholder"))
        assertFalse(SearchEngines.isValidTemplate("javascript:alert(%s)"))

        assertEquals("arch", Bangs.normalizeTrigger("  !Arch "))
        assertNull(Bangs.normalizeTrigger("!has space"))
        assertNull(Bangs.normalizeTrigger("!"))
    }
}

