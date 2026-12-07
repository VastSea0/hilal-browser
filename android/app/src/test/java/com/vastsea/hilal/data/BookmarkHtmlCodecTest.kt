package com.vastsea.hilal.data

import androidx.sqlite.db.SupportSQLiteDatabase
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.lang.reflect.Proxy

class BookmarkHtmlCodecTest {

    @Test
    fun exportAndParseRoundTripsSpecialCharactersTimestampsAndFolders() {
        val original = listOf(
            Bookmark(
                id = 1,
                url = "https://example.com/search?q=a&b=1",
                title = "Docs <A & B> \"Quoted\"",
                created = 1_732_572_000_000L,
                folder = "",
            ),
            Bookmark(
                id = 2,
                url = "https://vastsea.com/hilal",
                title = "Hilal Browser",
                created = 1_700_000_123_000L,
                folder = "Browsers",
            ),
            Bookmark(
                id = 3,
                url = "https://mozilla.github.io/geckoview/",
                title = "GeckoView Docs",
                created = 1_710_000_000_000L,
                folder = "Dev / Android",
            ),
        )

        val exported = BookmarkHtmlCodec.exportHtml(original)
        assertTrue(exported.startsWith("<!DOCTYPE NETSCAPE-Bookmark-file-1>"))
        assertTrue(exported.contains(">Browsers</H3>"))
        assertTrue(exported.contains(">Dev</H3>"))
        assertTrue(exported.contains(">Android</H3>"))

        val parsed = BookmarkHtmlCodec.parseHtml(exported)
        assertEquals(3, parsed.size)
        assertEquals("https://example.com/search?q=a&b=1", parsed[0].url)
        assertEquals("Docs <A & B> \"Quoted\"", parsed[0].title)
        assertEquals(1_732_572_000_000L, parsed[0].created)
        assertEquals("", parsed[0].folder)

        assertEquals("https://vastsea.com/hilal", parsed[1].url)
        assertEquals("Hilal Browser", parsed[1].title)
        assertEquals("Browsers", parsed[1].folder)

        assertEquals("https://mozilla.github.io/geckoview/", parsed[2].url)
        assertEquals("Dev / Android", parsed[2].folder)
    }

    @Test
    fun parseHandlesNestedFoldersSingleQuotesEntitiesAndRejectsUnsafeSchemes() {
        val sample = """
            <!DOCTYPE NETSCAPE-Bookmark-file-1>
            <DL><p>
                <DT><H3 PERSONAL_TOOLBAR_FOLDER="true">Bookmarks Toolbar</H3>
                <DL><p>
                    <DT><H3 ADD_DATE="1700000000">Dev</H3>
                    <DL><p>
                        <DT><A HREF='https://kotlinlang.org/docs?x=1&amp;y=2' ADD_DATE='1710000000'>Kotlin &#x2014; Docs</A>
                        <DT><A HREF="javascript:alert(1)">Evil</A>
                        <DT><A HREF="https://kotlinlang.org/docs?x=1&amp;y=2">Duplicate</A>
                    </DL><p>
                </DL><p>
            </DL><p>
        """.trimIndent()

        val parsed = BookmarkHtmlCodec.parseHtml(sample)
        assertEquals(1, parsed.size)
        assertEquals("https://kotlinlang.org/docs?x=1&y=2", parsed[0].url)
        assertEquals("Kotlin \u2014 Docs", parsed[0].title)
        assertEquals(1_710_000_000_000L, parsed[0].created)
        assertEquals("Dev", parsed[0].folder)
    }

    @Test
    fun roomMigration1To2ExecutesNonDestructiveFolderColumnAndIndexAddition() {
        val executedSql = ArrayList<String>()
        val fakeDb = Proxy.newProxyInstance(
            SupportSQLiteDatabase::class.java.classLoader,
            arrayOf(SupportSQLiteDatabase::class.java),
        ) { _, method, args ->
            if (method.name == "execSQL" && args != null && args.isNotEmpty()) {
                executedSql.add(args[0] as String)
            }
            null
        } as SupportSQLiteDatabase

        assertEquals(1, HilalDatabase.MIGRATION_1_2.startVersion)
        assertEquals(2, HilalDatabase.MIGRATION_1_2.endVersion)
        HilalDatabase.MIGRATION_1_2.migrate(fakeDb)

        assertEquals(2, executedSql.size)
        assertTrue(executedSql[0].contains("ALTER TABLE `bookmarks` ADD COLUMN `folder` TEXT NOT NULL DEFAULT ''"))
        assertTrue(executedSql[1].contains("CREATE INDEX IF NOT EXISTS `index_bookmarks_folder` ON `bookmarks` (`folder`)"))
    }

    @Test
    fun escapeLikeQueryEscapesSqlWildcards() {
        assertEquals("""100\% \_test\\path""", BookmarkHtmlCodec.escapeLikeQuery("""100% _test\path"""))
    }
}
