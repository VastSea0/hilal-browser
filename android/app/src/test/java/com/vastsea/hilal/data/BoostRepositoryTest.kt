package com.vastsea.hilal.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class BoostRepositoryTest {

    @Test
    fun compileCssGeneratesDarkModeFontScaleZapsAndCustomCssWhenEnabled() {
        val boost = SiteBoost(
            host = "example.com",
            enabled = true,
            darkMode = true,
            fontScalePercent = 120,
            zapSelectors = listOf("#cookie-banner", "div.promo > aside"),
            customCss = "body { max-width: 720px; }",
        )
        val css = BoostRepository.compileCss(boost)
        assertTrue(css.contains("font-size: 120% !important"))
        assertTrue(css.contains("invert(0.92) hue-rotate(180deg)"))
        assertTrue(css.contains("#cookie-banner { display: none !important; }"))
        assertTrue(css.contains("div.promo > aside { display: none !important; }"))
        assertTrue(css.contains("body { max-width: 720px; }"))

        assertEquals("", BoostRepository.compileCss(boost.copy(enabled = false)))
    }

    @Test
    fun shareLinkAndStorageRoundTripPreservesSelectorsMultilineCssAndFlags() {
        val boost = SiteBoost(
            host = "WWW.News.Example.ORG",
            enabled = true,
            darkMode = true,
            fontScalePercent = 135,
            zapSelectors = listOf("#paywall", ".sticky-header"),
            customCss = "article {\n  line-height: 1.7;\n}",
        )
        val normalized = boost.copy(host = BoostRepository.normalizeHost(boost.host)!!)
        val share = BoostRepository.encodeShareLink(normalized)
        assertTrue(share.startsWith(BoostRepository.SHARE_PREFIX))

        val decoded = BoostRepository.decodeShareLink(share)
        assertNotNull(decoded)
        assertEquals("news.example.org", decoded?.host)
        assertEquals(true, decoded?.darkMode)
        assertEquals(135, decoded?.fontScalePercent)
        assertEquals(listOf("#paywall", ".sticky-header"), decoded?.zapSelectors)
        assertEquals("article {\n  line-height: 1.7;\n}", decoded?.customCss)

        assertNull(BoostRepository.decodeShareLink("https://not-a-boost"))

        val storageDump = BoostRepository.encodeAll(listOf(normalized))
        val restoredMap = BoostRepository.decodeAll(storageDump)
        assertEquals(normalized, restoredMap["news.example.org"])
        assertFalse(SiteBoost(host = "example.com").hasActiveChanges)
    }
}
