package com.vastsea.hilal.data

import android.graphics.BitmapFactory
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.vastsea.hilal.search.hostOf
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONException
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.Base64

/** Hilal's website, which keeps the Boosts that are shared (www/api/boosts.ts). */
const val WEBSITE = "https://hilal-browser.vercel.app"

private val SHARED = Regex("""\Q$WEBSITE\E/boost/(\w{4}(?:-\w{4}){3})/?""", RegexOption.IGNORE_CASE)
private const val WHOLE = "hilal-boost://v1/"

/** A link that brings a Boost. */
sealed interface BoostLink {
    data class Shared(val id: String) : BoostLink

    /** Up to 2.3 the app put a Boost into the link itself when it could not reach the website. */
    data class Whole(val boost: Boost) : BoostLink

    companion object {
        fun from(url: String): BoostLink? {
            SHARED.matchEntire(url)?.let { return Shared(it.groupValues[1].uppercase()) }
            if (!url.startsWith(WHOLE)) return null
            return try {
                val json = Base64.getUrlDecoder().decode(url.removePrefix(WHOLE))
                Whole(sharedBoostFrom(JSONObject(String(json))).boost)
            } catch (_: IllegalArgumentException) {
                null
            } catch (_: JSONException) {
                null
            }
        }
    }
}

@Immutable
data class SharedBoost(val boost: Boost, val author: String = "", val preview: ImageBitmap? = null)

@Throws(IOException::class)
suspend fun fetchBoost(id: String): SharedBoost = try {
    sharedBoostFrom(request("/api/boosts?id=$id"))
} catch (e: JSONException) {
    throw IOException(e)
}

/** @return the address where others find it */
@Throws(IOException::class)
suspend fun shareBoost(boost: Boost, author: String): String {
    val shared = JSONObject()
        .put("type", "boost")
        .put("name", boost.name.ifBlank { boost.host })
        .put("domain", boost.host)
        .put("boostData", boost.toData())
    if (author.isNotBlank()) shared.put("author", author.trim())
    val answer = request("/api/boosts", JSONObject().put("version", "1").put("shared", shared).toString())
    return "$WEBSITE/boost/${answer.optString("id")}"
}

internal fun sharedBoostFrom(json: JSONObject): SharedBoost {
    val shared = (json.optJSONObject("data") ?: json).getJSONObject("shared")
    val boost = Boost(host = hostOf("https://${shared.getString("domain")}"), name = shared.optString("name"))
    return SharedBoost(
        boost = boost.with(shared.getJSONObject("boostData")),
        author = shared.optString("author"),
        preview = pictureFrom(shared.optString("preview")),
    )
}

/** Only pictures that come with the Boost, so that showing one asks no other server. */
private fun pictureFrom(dataUrl: String): ImageBitmap? {
    if (!dataUrl.startsWith("data:image/")) return null
    val bytes = try {
        Base64.getDecoder().decode(dataUrl.substringAfter(";base64,"))
    } catch (_: IllegalArgumentException) {
        return null
    }
    return BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
}

private suspend fun request(path: String, body: String? = null): JSONObject = withContext(Dispatchers.IO) {
    val connection = URL(WEBSITE + path).openConnection() as HttpURLConnection
    connection.connectTimeout = 10_000
    connection.readTimeout = 10_000
    try {
        if (body != null) {
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json")
            connection.outputStream.use { it.write(body.toByteArray()) }
        }
        JSONObject(connection.inputStream.use { String(it.readBytes()) })
    } catch (e: JSONException) {
        throw IOException(e)
    } finally {
        connection.disconnect()
    }
}
