package com.vastsea.hilal.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class BookmarkHtmlCodecTest {

    @Test
    fun exportAndParseRoundTripsSpecialCharactersAndTimestamps() {
        val original = listOf(
            Bookmark(
                id = 1,
                url = "https://example.com/search?q=a&b=1",
                title = "Docs <A & B> \"Quoted\"",
                created = 1_732_572_000_000L,
            ),
            Bookmark(
                id = 2,
                url = "https://vastsea.com/hilal",
                title = "Hilal Browser",
                created = 1_700_000_123_000L,
            ),
        )

        val exported = BookmarkHtmlCodec.exportHtml(original)
        assertTrue(exported.startsWith("<!DOCTYPE NETSCAPE-Bookmark-file-1>"))

        val parsed = BookmarkHtmlCodec.parseHtml(exported)
        assertEquals(2, parsed.size)
        assertEquals("https://example.com/search?q=a&b=1", parsed[0].url)
        assertEquals("Docs <A & B> \"Quoted\"", parsed[0].title)
        assertEquals(1_732_572_000_000L, parsed[0].created)
        assertEquals("https://vastsea.com/hilal", parsed[1].url)
        assertEquals("Hilal Browser", parsed[1].title)
        assertEquals(1_700_000_123_000L, parsed[1].created)
    }

    @Test
    fun parseHandlesNestedFoldersSingleQuotesEntitiesAndRejectsUnsafeSchemes() {
        val sample = """
            <!DOCTYPE NETSCAPE-Bookmark-file-1>
            <DL><p>
                <DT><H3 ADD_DATE="1700000000">Dev</H3>
                <DL><p>
                    <DT><A HREF='https://kotlinlang.org/docs?x=1&amp;y=2' ADD_DATE='1710000000'>Kotlin &#x2014; Docs</A>
                    <DT><A HREF="javascript:alert(1)">Evil</A>
                    <DT><A HREF="https://kotlinlang.org/docs?x=1&amp;y=2">Duplicate</A>
                </DL><p>
            </DL><p>
        """.trimIndent()

        val parsed = BookmarkHtmlCodec.parseHtml(sample)
        assertEquals(1, parsed.size)
        assertEquals("https://kotlinlang.org/docs?x=1&y=2", parsed[0].url)
        assertEquals("Kotlin \u2014 Docs", parsed[0].title)
        assertEquals(1_710_000_000_000L, parsed[0].created)
    }

    @Test
    fun escapeLikeQueryEscapesSqlWildcards() {
        assertEquals("""100\% \_test\\path""", BookmarkHtmlCodec.escapeLikeQuery("""100% _test\path"""))
    }
}

