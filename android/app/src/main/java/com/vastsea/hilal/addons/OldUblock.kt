package com.vastsea.hilal.addons

import android.util.Log
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException

private const val UBLOCK_ID = "uBlock0@raymondhill.net"

/** The uBlock Origin of Hilal 2.3 and earlier. */
private const val OLD_VERSION = "1.57.2"

/** What uBlock Origin stores of its usual lists stays far below. */
private const val MAX_BYTES = 10_000_000L

/**
 * One of the lists that uBlock Origin 1.57.2 downloaded has grown to 1.8 million addresses. With it the add-on
 * needs so much memory that Android ends it, and then nothing is blocked. The update would read the
 * same stored list. When its file is missing, uBlock Origin takes the list that it brings.
 *
 * Has to run before Gecko, which applies the update at a start and only then writes the new version down.
 */
internal fun deleteHugeListsOfOldUblock(filesDir: File) {
    for (profile in File(filesDir, "mozilla").listFiles().orEmpty()) {
        try {
            val addons = File(profile, "extensions.json")
            if (!addons.exists() || versionOfUblock(addons.readText()) != OLD_VERSION) continue
            val origin = File(profile, "prefs.js").useLines { it.firstNotNullOfOrNull(::originOfUblock) } ?: continue
            // One folder is the add-on's own database, the other its storage.local.
            File(profile, "storage/default").listFiles { folder -> folder.name.startsWith(origin) }.orEmpty()
                .flatMap { it.walk() }
                .filter { it.isFile && it.parentFile?.extension == "files" && it.length() > MAX_BYTES }
                .forEach(File::delete)
        } catch (e: IOException) {
            Log.w("HilalAddons", "Cannot delete the old lists of uBlock Origin", e)
        } catch (e: JSONException) {
            Log.w("HilalAddons", "Cannot read the list of add-ons", e)
        }
    }
}

private fun versionOfUblock(addons: String): String? {
    val list = JSONObject(addons).getJSONArray("addons")
    return (0 until list.length()).map(list::getJSONObject).find { it.optString("id") == UBLOCK_ID }?.optString("version")
}

private val UUID = Regex(""""extensions\.webextensions\.uuids".*$UBLOCK_ID\\":\\"([0-9a-f-]{36})""")

private fun originOfUblock(pref: String) = UUID.find(pref)?.let { "moz-extension+++${it.groupValues[1]}" }
