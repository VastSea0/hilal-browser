package com.vastsea.hilal.addons

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.io.RandomAccessFile

class OldUblockTest {
    @get:Rule
    val files = TemporaryFolder()

    private val own = "moz-extension+++7867ea32-27ef-4b70-b41b-1d9bb2e348b0"
    private val settings = "$own^userContextId=4294967295"
    private val other = "moz-extension+++00000000-27ef-4b70-b41b-1d9bb2e348b0"

    private fun filesLeftBy(version: String): Set<String> {
        val profile = File(files.root, "mozilla/a.default")
        val storage = File(profile, "storage/default")
        for (folder in listOf(own, settings, other)) {
            for ((name, size) in listOf("1.sqlite" to 11_000_000L, "1.files/1" to 1_000L, "1.files/2" to 11_000_000L)) {
                val file = File(storage, "$folder/idb/$name")
                file.parentFile!!.mkdirs()
                RandomAccessFile(file, "rw").use { it.setLength(size) }
            }
        }
        File(profile, "extensions.json").writeText(
            """{"addons":[{"id":"a@b","version":"1.57.2"},{"id":"uBlock0@raymondhill.net","version":"$version"}]}""",
        )
        val uuids = listOf("a@b" to other, "uBlock0@raymondhill.net" to own)
            .joinToString(",") { (id, folder) -> """\"$id\":\"${folder.substringAfter("+++")}\"""" }
        File(profile, "prefs.js").writeText(
            """
            user_pref("extensions.lastAppVersion", "153.0");
            user_pref("extensions.webextensions.uuids", "{$uuids}");
            """.trimIndent(),
        )
        deleteHugeListsOfOldUblock(files.root)
        return storage.walk().filter { it.isFile }.mapTo(mutableSetOf()) { it.relativeTo(storage).path }
    }

    @Test
    fun `only the huge lists of the old uBlock Origin go`() {
        val left = filesLeftBy("1.57.2")
        assertEquals(7, left.size)
        assertFalse("$own/idb/1.files/2" in left)
        assertFalse("$settings/idb/1.files/2" in left)
    }

    @Test
    fun `the files of a newer one stay`() {
        assertEquals(9, filesLeftBy("1.78.0").size)
    }

    @Test
    fun `a first start has nothing to delete`() {
        deleteHugeListsOfOldUblock(files.root)
        assertEquals(0, files.root.list()!!.size)
    }
}
