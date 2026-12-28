package com.vastsea.hilal.addons

import android.util.Log
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException

private const val UBLOCK_ID = "uBlock0@raymondhill.net"

/** The uBlock Origin of Hilal 2.3 and earlier. */
private const val OLD_VERSION = "1.57.2"

/**
 * One of the lists that uBlock Origin 1.57.2 downloaded has grown to 1.8 million addresses. A phone needs so
 * long to read it that pages are not filtered until then, and the update would go on with the stored
 * copy. Without it, uBlock Origin starts with the lists that it brings. Its settings are kept elsewhere.
 *
 * Has to run before Gecko, which applies the update at a start and only then writes the new version down.
 */
internal fun deleteListsOfOldUblock(filesDir: File) {
    for (profile in File(filesDir, "mozilla").listFiles().orEmpty()) {
        try {
            val addons = File(profile, "extensions.json")
            if (!addons.exists() || versionOfUblock(addons.readText()) != OLD_VERSION) continue
            val folder = File(profile, "prefs.js").useLines { it.firstNotNullOfOrNull(::folderOfUblock) } ?: continue
            File(profile, "storage/default/$folder/idb").deleteRecursively()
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

private fun folderOfUblock(pref: String) = UUID.find(pref)?.let { "moz-extension+++${it.groupValues[1]}" }
