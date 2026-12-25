package com.vastsea.hilal.data

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import com.vastsea.hilal.FakePreferences
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Base64

class BoostTest {
    private val accent = Color(0xFF8E6CEF)

    @Test
    fun `colors change as on the desktop`() {
        // What recolor() in www/src/home/boost.ts makes of them, whose tests compare it with the desktop's.
        fun check(boost: Boost, color: Long, expected: Long) {
            val rgb = boost.recolor(Color(color), accent).toArgb()
            for (shift in listOf(16, 8, 0)) {
                assertEquals("%x of %x".format(rgb, color), (expected.toInt() shr shift and 255).toDouble(), (rgb shr shift and 255).toDouble(), 1.0)
            }
        }
        val fresh = Boost("a.org", recolor = true)
        check(fresh, 0xFFFFFFFF, 0xFFFFF7FF)
        check(fresh, 0xFF1C1C1C, 0xFF16202B)
        check(fresh, 0xFF0B57D0, 0xFF265BC3)
        val strong = Boost("a.org", recolor = true, hue = 282f, vividness = 0.66f, strength = 0.8f, brightness = 0.48f)
        check(strong, 0xFFFFFFFF, 0xFFFF99A4)
        check(strong, 0xFF1C1C1C, 0xFF4E0082)
        check(Boost("a.org", recolor = true, hue = 20f, vividness = 1f, strength = 1f, brightness = 0f), 0xFF181818, 0xFF320C05)
    }

    @Test
    fun `the background below a dark page is as dark as the page`() {
        val color = Color(0xFFFFF3FD).inverted()
        // As Gecko draws it
        assertEquals(34f, color.red * 255, 1f)
        assertEquals(24f, color.green * 255, 1f)
        assertEquals(32f, color.blue * 255, 1f)
    }

    @Test
    fun `the style sheet has what the Boost changes`() {
        assertEquals("", Boost("a.org").styleSheet(accent))
        val css = Boost("a.org", size = 120, textCase = TextCase.Uppercase, zapped = listOf("#ad"), css = "p { margin: 0 }").styleSheet(accent)
        assertTrue("html { zoom: 120% !important; }" in css)
        assertTrue("text-transform: uppercase !important;" in css)
        assertTrue("#ad { display: none !important; }" in css)
        assertTrue(css.endsWith("p { margin: 0 }"))
        // A name cannot get out of its quotes.
        assertTrue("font-family: \"x; } * { color: red\", sans-serif !important;" in Boost("a.org", font = "x\"; } * { color: red").styleSheet(accent))
        assertTrue("font-family: serif !important;" in Boost("a.org", font = "serif").styleSheet(accent))
    }

    @Test
    fun `boosts are kept, and one for a site is on`() {
        val prefs = FakePreferences()
        val store = BoostStore(prefs)
        val first = Boost("a.org", size = 90)
        val second = Boost("a.org", invert = true)
        val inner = Boost("news.a.org", font = "serif")
        store.save(first)
        store.save(second)
        store.save(inner)
        store.save(Boost("b.org"))
        assertEquals(listOf(first.copy(enabled = false), second, inner), store.boosts)
        assertEquals(store.boosts, BoostStore(prefs).boosts)

        assertEquals(second, store.active("a.org"))
        assertEquals(inner, store.active("news.a.org"))
        assertEquals(second, store.active("shop.a.org"))
        assertNull(store.active("nota.org"))

        store.save(inner.copy(font = ""))
        store.remove(second)
        assertEquals(listOf(first.id), store.boosts.map { it.id })
    }

    @Test
    fun `boosts of earlier versions are read`() {
        val prefs = FakePreferences(
            "site_boosts_v1" to "a.org\t1\t0\t130\t#ad\u001F.x > p\tp { }\\n\\t\\\\",
            "site_boosts_v2_json" to """[{"id": "1", "host": "b.org", "name": "Night", "enabled": true, "boostData": {
                "enableColorBoost": true, "dotAngleDeg": 282, "dotDistance": 0.66, "contrast": 0.76, "nightOnly": true,
                "fontFamily": "Charter, \"Bitstream Charter\", serif", "sizeOverride": 1.15, "textCaseOverride": "capitalize",
                "zapSelectors": ["#a", "} body { display: none"]}}]""",
        )
        val store = BoostStore(prefs)
        val second = store.active("b.org")!!
        assertEquals("Night", second.name)
        assertEquals(0.66f, second.vividness, 0.001f)
        assertEquals(0.24f, second.strength, 0.001f)
        assertEquals("serif", second.font)
        assertEquals(TextCase.Capitalize, second.textCase)
        assertEquals(115, second.size)
        assertEquals(listOf("#a"), second.zapped)
        assertTrue(second.recolor && second.onlyInDark)

        val first = store.active("a.org")!!
        assertEquals(130, first.size)
        assertEquals(listOf("#ad", ".x > p"), first.zapped)
        assertEquals("p { }\n\t\\", first.css)
        assertFalse(prefs.contains("site_boosts_v1"))
    }

    @Test
    fun `links bring Boosts`() {
        assertEquals(BoostLink.Shared("XBZ8-AVVH-6W8Q-U2HV"), BoostLink.from("$WEBSITE/boost/xbz8-avvh-6w8q-u2hv"))
        assertNull(BoostLink.from("$WEBSITE/boosts"))
        assertNull(BoostLink.from("https://example.org/boost/xbz8-avvh-6w8q-u2hv"))

        val json = """{"version": "1", "shared": {"type": "boost", "name": "Calm", "domain": "www.A.org", "boostData": {"smartInvert": true}}}"""
        val whole = BoostLink.from("hilal-boost://v1/" + Base64.getUrlEncoder().withoutPadding().encodeToString(json.toByteArray()))
        val boost = (whole as BoostLink.Whole).boost
        assertEquals("a.org", boost.host)
        assertEquals("Calm", boost.name)
        assertTrue(boost.invert)
        assertNull(BoostLink.from("hilal-boost://v1/%%%"))
    }
}
