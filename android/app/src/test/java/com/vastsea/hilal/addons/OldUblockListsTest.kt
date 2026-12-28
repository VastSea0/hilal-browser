package com.vastsea.hilal.addons

import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File

class OldUblockListsTest {
    @get:Rule
    val files = TemporaryFolder()

    private val uuid = "7867ea32-27ef-4b70-b41b-1d9bb2e348b0"
    private val other = "00000000-27ef-4b70-b41b-1d9bb2e348b0"

    private fun foldersLeftBy(version: String): Set<String> {
        val profile = File(files.root, "mozilla/a.default")
        val storage = File(profile, "storage/default")
        val folders = setOf("moz-extension+++$uuid", "moz-extension+++$uuid^userContextId=4294967295", "moz-extension+++$other")
        for (name in folders) File(storage, "$name/idb").apply { mkdirs() }.resolve("1.sqlite").writeText("")
        File(profile, "extensions.json").writeText(
            """{"addons":[{"id":"a@b","version":"1.57.2"},{"id":"uBlock0@raymondhill.net","version":"$version"}]}""",
        )
        File(profile, "prefs.js").writeText(
            """
            user_pref("extensions.lastAppVersion", "153.0");
            user_pref("extensions.webextensions.uuids", "{\"a@b\":\"$other\",\"uBlock0@raymondhill.net\":\"$uuid\"}");
            """.trimIndent(),
        )
        deleteListsOfOldUblock(files.root)
        return folders.filterTo(mutableSetOf()) { File(storage, "$it/idb/1.sqlite").exists() }
    }

    @Test
    fun `only the lists of the old uBlock Origin go`() {
        assertEquals(setOf("moz-extension+++$uuid^userContextId=4294967295", "moz-extension+++$other"), foldersLeftBy("1.57.2"))
    }

    @Test
    fun `the lists of a newer one stay`() {
        assertEquals(3, foldersLeftBy("1.78.0").size)
    }

    @Test
    fun `a first start has nothing to delete`() {
        deleteListsOfOldUblock(files.root)
        assertEquals(0, files.root.list()!!.size)
    }
}
