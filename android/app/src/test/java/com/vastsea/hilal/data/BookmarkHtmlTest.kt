package com.vastsea.hilal.data

import org.junit.Assert.assertEquals
import org.junit.Test

class BookmarkHtmlTest {
    @Test
    fun `what is written can be read`() {
        val bookmarks = listOf(
            Bookmark(url = "https://a.org/?x=1&y=\"2\"", title = "A & <B>", created = 1_700_000_000_000),
            Bookmark(url = "https://b.org/", title = "Çiçek", created = 1_700_000_100_000, folder = "Trips"),
            Bookmark(url = "https://c.org/", title = "C", created = 1_700_000_200_000, folder = "Trips / Summer & sun"),
        )
        assertEquals(bookmarks, readBookmarks(writeBookmarks(bookmarks)))
    }

    @Test
    fun `files of other browsers can be read`() {
        val bookmarks = readBookmarks(
            """
            <!DOCTYPE NETSCAPE-Bookmark-file-1>
            <DL><p>
                <DT><H3 ADD_DATE="1" PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>
                <DL><p>
                    <DT><A HREF="https://a.org/" ADD_DATE="1700000000" ICON="data:image/png;base64,AA">It&#39;s &quot;A&quot;</A>
                    <DT><H3>News</H3>
                    <DL><p>
                        <DT><a href="https://b.org/">B</a>
                    </DL><p>
                    <DT><A HREF="javascript:alert(1)">Script</A>
                    <DT><A HREF="https://c.org/"></A>
                </DL><p>
            </DL>
            """,
        )
        assertEquals(listOf("https://a.org/", "https://b.org/", "https://c.org/"), bookmarks.map { it.url })
        assertEquals(listOf("It's \"A\"", "B", "https://c.org/"), bookmarks.map { it.title })
        assertEquals(listOf("", "News", ""), bookmarks.map { it.folder })
        assertEquals(1_700_000_000_000, bookmarks.first().created)
    }
}
