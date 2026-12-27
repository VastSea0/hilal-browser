package com.vastsea.hilal.data

import com.vastsea.hilal.FakePreferences
import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

class NewTabTest {
    @Test
    fun `sites are kept`() {
        val prefs = FakePreferences()
        val newTab = NewTab(prefs, File("none"))
        assertEquals("Wikipedia", newTab.sites.first().title)
        newTab.sites = listOf(SiteTile("Hilal", WEBSITE))
        assertEquals(newTab.sites, NewTab(prefs, File("none")).sites)
        newTab.sites = emptyList()
        assertEquals(emptyList<SiteTile>(), NewTab(prefs, File("none")).sites)
    }

    @Test
    fun `large wallpapers are made smaller`() {
        assertEquals(1, sampleSize(1080, 2400))
        assertEquals(2, sampleSize(3000, 4000))
        assertEquals(4, sampleSize(6000, 8000))
        assertEquals(4, sampleSize(12000, 1000))
    }
}
