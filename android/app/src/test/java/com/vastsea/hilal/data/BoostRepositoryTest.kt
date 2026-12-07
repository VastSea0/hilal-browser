package com.vastsea.hilal.data

import com.vastsea.hilal.live.LiveApplier
import org.json.JSONObject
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
    fun compileCssSupportsColorsTypographyFocusNightOnlyAndMultipleDomainBoosts() {
        val colorAndFocus = SiteBoost(
            id = "b1",
            host = "en.wikipedia.org",
            name = "Night Focus",
            enabled = true,
            enableColorBoost = true,
            dotAngleDeg = 282f,
            dotDistance = 0.66f,
            darkMode = true,
            tintBrowser = true,
            nightOnly = true,
            fontChoice = BoostFont.Serif,
            textCase = BoostTextCase.Capitalize,
            focusSelectors = listOf("#mw-content-text"),
        )
        // Night-only Boost skips compilation in light theme
        assertEquals("", BoostRepository.compileCss(colorAndFocus, isDarkTheme = false))

        val darkCss = BoostRepository.compileCss(colorAndFocus, isDarkTheme = true)
        assertTrue(darkCss.contains("oklch("))
        assertTrue(darkCss.contains("Charter"))
        assertTrue(darkCss.contains("text-transform: capitalize !important"))
        assertTrue(darkCss.contains("html:has(:is(#mw-content-text))"))

        val secondBoost = BoostRepository.buildPreset("en.wikipedia.org", BoostPreset.BigType)
        val combined = BoostRepository.compileDomainCss(listOf(colorAndFocus, secondBoost), isDarkTheme = true)
        assertTrue(combined.contains("font-size: 115% !important"))
        assertTrue(combined.contains("line-height: 1.85 !important"))
    }

    @Test
    fun shareLinkV2AndLegacyV1MigrationPreserveAllFields() {
        val boost = SiteBoost(
            id = "boost-news-1",
            host = "WWW.News.Example.ORG",
            name = "Clean Reader",
            enabled = true,
            enableColorBoost = true,
            dotAngleDeg = 165f,
            dotDistance = 0.7f,
            darkMode = true,
            autoTheme = false,
            tintBrowser = true,
            nightOnly = true,
            contrast = 0.8f,
            brightness = 0.45f,
            saturation = 0.6f,
            fontChoice = BoostFont.Georgia,
            fontScalePercent = 135,
            textCase = BoostTextCase.Lowercase,
            zapSelectors = listOf("#paywall", ".sticky-header"),
            focusSelectors = listOf("article.story"),
            customCss = "article {\n  line-height: 1.7;\n}",
        )
        val normalized = BoostRepository.sanitize(boost.copy(host = BoostRepository.normalizeHost(boost.host)!!))
        val share = BoostRepository.encodeShareLink(normalized)
        assertTrue(share.startsWith(BoostRepository.SHARE_PREFIX))

        val decoded = BoostRepository.decodeShareLink(share)
        assertNotNull(decoded)
        assertEquals("news.example.org", decoded?.host)
        assertEquals("Clean Reader", decoded?.name)
        assertEquals(true, decoded?.enableColorBoost)
        assertEquals(true, decoded?.darkMode)
        assertEquals(true, decoded?.tintBrowser)
        assertEquals(true, decoded?.nightOnly)
        assertEquals(BoostFont.Georgia, decoded?.fontChoice)
        assertEquals(135, decoded?.fontScalePercent)
        assertEquals(BoostTextCase.Lowercase, decoded?.textCase)
        assertEquals(listOf("#paywall", ".sticky-header"), decoded?.zapSelectors)
        assertEquals(listOf("article.story"), decoded?.focusSelectors)
        assertEquals("article {\n  line-height: 1.7;\n}", decoded?.customCss)

        assertNull(BoostRepository.decodeShareLink("https://not-a-boost"))

        val v2Dump = BoostRepository.encodeAllV2(listOf(normalized))
        val restoredList = BoostRepository.decodeAllV2(v2Dump)
        assertEquals(listOf(normalized), restoredList)

        // Legacy v1 TSV line migration check
        val legacyTsv = "wikipedia.org\t1\t1\t120\t#banner\u001F.ad\tbody { color: #eee; }"
        val migrated = BoostRepository.decodeAll(legacyTsv)
        val wiki = migrated["wikipedia.org"]
        assertNotNull(wiki)
        assertEquals(true, wiki?.darkMode)
        assertEquals(120, wiki?.fontScalePercent)
        assertEquals(listOf("#banner", ".ad"), wiki?.zapSelectors)

        assertFalse(SiteBoost(host = "example.com").hasActiveChanges)
    }

    @Test
    fun boostShareClientMatchesWebsiteApiSchemaAndParsesShareUrls() {
        val preset = BoostRepository.buildPreset("en.wikipedia.org", BoostPreset.CalmReading)
        val uploadDoc = BoostShareClient.buildUploadDocument(preset, author = "egehan")
        assertEquals("1", uploadDoc.getString("version"))
        val shared = uploadDoc.getJSONObject("shared")
        assertEquals("boost", shared.getString("type"))
        assertEquals("en.wikipedia.org", shared.getString("domain"))
        assertEquals("Calm reading", shared.getString("name"))
        assertEquals("egehan", shared.getString("author"))
        val data = shared.getJSONObject("boostData")
        assertTrue(data.getBoolean("enableColorBoost"))
        assertTrue(data.getBoolean("tintBrowser"))
        assertNotNull(data.optJSONObject("dotPos"))
        assertNotNull(data.optJSONObject("secondaryDotPos"))

        val storedEnvelope = JSONObject()
            .put("id", "XBZ8-AVVH-6W8Q-U2HV")
            .put("name", "egehan")
            .put("data", uploadDoc)
            .toString()

        val parsedPreview = BoostShareClient.parseApiResponse(storedEnvelope)
        assertNotNull(parsedPreview)
        assertEquals("XBZ8-AVVH-6W8Q-U2HV", parsedPreview?.id)
        assertEquals("egehan", parsedPreview?.author)
        assertEquals("en.wikipedia.org", parsedPreview?.boost?.host)
        assertEquals(true, parsedPreview?.boost?.tintBrowser)

        val remoteRef = BoostShareClient.parseShareReference("https://hilal-browser.vercel.app/boost/xbz8-avvh-6w8q-u2hv")
        assertEquals(SharedBoostRef.RemoteId("XBZ8-AVVH-6W8Q-U2HV", "https://hilal-browser.vercel.app"), remoteRef)

        val inlineLink = BoostRepository.encodeShareLink(preset)
        assertEquals(SharedBoostRef.InlineLink(inlineLink), BoostShareClient.parseShareReference(inlineLink))
        assertNull(BoostShareClient.parseShareReference("https://example.com/boost/XBZ8-AVVH-6W8Q-U2HV"))

        assertEquals(0xFFAF51F5L, LiveApplier.parseHexColorArgb("#af51f5"))
        assertNull(LiveApplier.parseHexColorArgb("not-a-color"))
    }
}
