package com.vastsea.hilal.data

import android.content.SharedPreferences
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.os.Build
import android.util.Log
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.util.UUID

enum class NewTabHeader { Greeting, Clock, Name, Hidden }
enum class NewTabBackground { None, Aurora, Dusk, Midnight, Sunset, Emerald, CottonCandy }
enum class TileShape { Expressive, Square, Circle }
enum class TileSize { Small, Medium, Large }

@Immutable
data class SiteTile(val title: String, val url: String, val id: String = UUID.randomUUID().toString())

private val FIRST_SITES = listOf(
    SiteTile("Wikipedia", "https://www.wikipedia.org/"),
    SiteTile("YouTube", "https://www.youtube.com/"),
    SiteTile("Reddit", "https://www.reddit.com/"),
    SiteTile("GitHub", "https://github.com/"),
)

/** What the page of a new tab looks like. */
class NewTab(prefs: SharedPreferences, private val wallpaperFile: File) : Preferences(prefs) {
    var header by choice("header_style", NewTabHeader.Greeting)
    var greeting by string("custom_greeting", "")
    var background by choice("ambient_preset", NewTabBackground.None)
    var wallpaperDim by float("wallpaper_dim", 0.2f)
    var wallpaperBlur by float("wallpaper_blur", 0f)

    var showSearch by boolean("show_search", false)
    var showSites by boolean("show_shortcuts", true)
    var showFrequent by boolean("show_frequent", true)
    var showBookmarks by boolean("show_bookmarks", true)
    var showTools by boolean("show_quick_access", true)
    var showNotices by boolean("show_notices", true)

    var tileShape by choice("tile_shape", TileShape.Expressive)
    var tileSize by choice("tile_size", TileSize.Medium)
    var showNames by boolean("show_labels", true)
    var sites by text("pinned_shortcuts_json", ::decodeSites, ::encodeSites)
    var hiddenSites by strings("hidden_frequent_set")

    var wallpaper by mutableStateOf<ImageBitmap?>(null)
        private set

    suspend fun loadWallpaper() {
        wallpaper = withContext(Dispatchers.IO) {
            try {
                if (wallpaperFile.exists()) decodeWallpaper(wallpaperFile)?.asImageBitmap() else null
            } catch (e: IOException) {
                Log.w("HilalNewTab", "The wallpaper cannot be shown", e)
                null
            }
        }
    }

    suspend fun setWallpaper(picture: InputStream) {
        withContext(Dispatchers.IO) { picture.use { input -> wallpaperFile.outputStream().use(input::copyTo) } }
        loadWallpaper()
    }

    fun removeWallpaper() {
        wallpaperFile.delete()
        wallpaper = null
    }
}

private fun decodeWallpaper(file: File): Bitmap? {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        return ImageDecoder.decodeBitmap(ImageDecoder.createSource(file)) { decoder, info, _ ->
            decoder.setTargetSampleSize(sampleSize(info.size.width, info.size.height))
        }
    }
    val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(file.path, options)
    options.inSampleSize = sampleSize(options.outWidth, options.outHeight)
    options.inJustDecodeBounds = false
    return BitmapFactory.decodeFile(file.path, options)
}

/** By how much a picture is made smaller, so that it fills a screen but not the memory. */
internal fun sampleSize(width: Int, height: Int): Int {
    var size = 1
    while (minOf(width, height) / (size * 2) >= 1440 || maxOf(width, height) / size > 3840) size *= 2
    return size
}

private fun encodeSites(sites: List<SiteTile>): String = JSONArray(
    sites.map { JSONObject().put("id", it.id).put("title", it.title).put("url", it.url) },
).toString()

private fun decodeSites(text: String): List<SiteTile> =
    if (text.isEmpty()) FIRST_SITES
    else JSONArray(text).objects().map { SiteTile(it.getString("title"), it.getString("url"), it.getString("id")) }
