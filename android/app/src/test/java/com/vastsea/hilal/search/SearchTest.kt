package com.vastsea.hilal.search

import com.vastsea.hilal.FakePreferences
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.live.LiveUpdates
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class SearchTest {
    private val settings = Settings(FakePreferences())
    private val search = Search(settings, LiveUpdates(FakePreferences(), File("none"), settings))

    @Test
    fun `addresses are told from words`() {
        assertEquals("https://a.org", addressFrom("a.org"))
        assertEquals("https://münchen.de/x?y=1", addressFrom("münchen.de/x?y=1"))
        assertEquals("http://localhost:3000/a", addressFrom("localhost:3000/a"))
        assertEquals("http://192.168.1.1", addressFrom("192.168.1.1"))
        assertEquals("HTTPS://a.org/a b", addressFrom("HTTPS://a.org/a b"))
        assertEquals("about:config", addressFrom("about:config"))
        for (words in listOf("hilal", "a.org b", "3.14", "what is a.org?", "javascript:alert(1)", "")) assertNull(words, addressFrom(words))
    }

    @Test
    fun `hosts are found`() {
        assertEquals("a.org", hostOf("https://user:pass@www.A.org:8080/x"))
        assertEquals("[::1]", hostOf("http://[::1]:3000/"))
        assertEquals("", hostOf("about:blank"))
        assertEquals(leftToRight("a.org/x"), displayUrl("https://www.a.org/x/"))
        assertEquals("wikipedia.org", siteOf("en.m.wikipedia.org"))
        assertEquals("x.com", siteOf("x.com"))
        assertEquals("10.0.2.2", siteOf("10.0.2.2"))
    }

    @Test
    fun `input leads to a page, a search or a bang's site`() {
        assertEquals("https://a.org", search.resolve(" a.org "))
        assertEquals("https://duckduckgo.com/?q=new+moon+%26+sun", search.resolve("new moon & sun"))
        assertEquals("https://github.com/search?q=hilal+browser", search.resolve("hilal !gh browser"))
        assertEquals("https://www.youtube.com", search.resolve("!YT"))
        assertEquals("https://duckduckgo.com/?q=%21unknown+x", search.resolve("!unknown x"))
        settings.searchEngine = "brave"
        assertEquals("https://search.brave.com/search?q=moon", search.resolve("moon"))
        settings.searchEngine = "Deleted"
        assertEquals("DuckDuckGo", search.engine.name)
    }

    @Test
    fun `own engines and bangs win`() {
        settings.ownEngines = listOf(SearchEngine("google", "https://a.org/?q={query}"))
        settings.ownBangs = listOf(ownBang("g", "Mine", "https://b.org/find?q=%s"))
        assertEquals(1, search.engines.count { it.name.equals("google", ignoreCase = true) })
        settings.searchEngine = "Google"
        assertEquals("https://a.org/?q=moon", search.resolve("moon"))
        assertEquals("https://b.org/find?q=moon", search.resolve("!g moon"))
        assertEquals("https://b.org", search.resolve("!g"))
    }

    @Test
    fun `bangs are completed`() {
        assertEquals(listOf("GitHub"), search.completeBang("!gi").map { it.bang.name })
        assertEquals(BANGS.size, search.completeBang("!").size)
        assertTrue(search.completeBang("moon").isEmpty())
        assertTrue(search.completeBang("!g moon").isEmpty())
    }

    @Test
    fun `what cannot work is not accepted`() {
        assertTrue(isSearchTemplate("https://a.org/?q=%s"))
        for (url in listOf("a.org/?q=%s", "https://a.org/", "javascript:%s", "https://a.org/ %s")) assertFalse(url, isSearchTemplate(url))
        assertEquals("ab", triggerFrom(" !AB "))
        assertNull(triggerFrom("a b"))
        assertNull(triggerFrom("!"))
    }
}
