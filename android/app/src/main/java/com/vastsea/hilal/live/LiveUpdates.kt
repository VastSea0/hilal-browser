package com.vastsea.hilal.live

import android.content.SharedPreferences
import android.util.Log
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.data.Preferences
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.objects
import com.vastsea.hilal.data.strings
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.isSearchTemplate
import com.vastsea.hilal.search.ownBang
import com.vastsea.hilal.search.triggerFrom
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyFactory
import java.security.Signature
import java.security.SignatureException
import java.security.spec.X509EncodedKeySpec
import java.util.Base64

/** A message for the start page. Its texts are kept by language. */
@Immutable
data class Notice(val id: String, val title: Map<String, String>, val body: Map<String, String>, val url: String?)

/** CSS and a script for the sites in [matches], which are match patterns of web extensions. */
@Immutable
data class SiteFix(val id: String, val matches: List<String>, val css: String, val js: String, val runAt: String)

@Immutable
data class AppRelease(val versionCode: Int, val versionName: String, val url: String)

/** What a live update holds for this version of the app. */
@Immutable
data class LiveContent(
    val serial: Long = 0,
    val flags: Map<String, Boolean> = emptyMap(),
    val notices: List<Notice> = emptyList(),
    val siteFixes: List<SiteFix> = emptyList(),
    val engines: List<SearchEngine> = emptyList(),
    val bangs: List<Bang> = emptyList(),
    val newerApp: AppRelease? = null,
)

/**
 * Small changes that need no new version of the app, described in docs/ANDROID-LIVE-UPDATES.md.
 * They come in one file from the android-ota release on GitHub, and only one that is signed with
 * the key of [PUBLIC_KEY] and newer than the last is used.
 */
class LiveUpdates(
    prefs: SharedPreferences,
    private val file: File,
    private val settings: Settings,
) : Preferences(prefs) {
    var content by mutableStateOf(LiveContent())
        private set

    var dismissedNotices by strings("dismissed_notices")
    private var lastCheck by long("last_check", 0)

    fun start(scope: CoroutineScope) {
        scope.launch {
            snapshotFlow { settings.liveUpdates }.collectLatest { on ->
                if (!on) {
                    content = LiveContent()
                    withContext(Dispatchers.IO) { file.delete() }
                    return@collectLatest
                }
                withContext(Dispatchers.IO) { if (file.exists()) read(file.readText()) else null }?.let { content = it }
                while (true) {
                    if (System.currentTimeMillis() - lastCheck >= CHECK_INTERVAL) check()
                    delay(LOOP_INTERVAL)
                }
            }
        }
    }

    /** Whether the server gave an answer that the app can use, new or not. */
    suspend fun check(): Boolean {
        lastCheck = System.currentTimeMillis()
        val (text, next) = withContext(Dispatchers.IO) {
            download()?.let { text -> read(text)?.let { text to it } }
        } ?: return false
        if (next.serial > content.serial && settings.liveUpdates) {
            content = next
            withContext(Dispatchers.IO) { file.writeText(text) }
        }
        return true
    }

    private fun download(): String? {
        val connection = URL(ADDRESS).openConnection() as HttpURLConnection
        connection.connectTimeout = 15_000
        connection.readTimeout = 15_000
        return try {
            connection.inputStream.bufferedReader().use { it.readText() }
        } catch (e: IOException) {
            Log.i(TAG, "No live update: $e")
            null
        } finally {
            connection.disconnect()
        }
    }

    private fun read(text: String): LiveContent? = try {
        parseContent(JSONObject(openEnvelope(text, PUBLIC_KEY)), BuildConfig.VERSION_CODE)
    } catch (e: Exception) {
        Log.w(TAG, "The live update cannot be used", e)
        null
    }

    companion object {
        private const val TAG = "HilalLive"
        private const val ADDRESS = "https://github.com/VastSea0/hilal-browser/releases/download/android-ota/ota.json"
        private const val CHECK_INTERVAL = 6 * 60 * 60_000L

        // Shorter, because the time that the phone sleeps does not count.
        private const val LOOP_INTERVAL = 30 * 60_000L

        /** The public half of the signing key, as in android/ota/public-key.pem. */
        const val PUBLIC_KEY =
            "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEyjozO69psqKKMo4XKCV3fEXvMt2xfk7p8oJDJJznpxzN8ZLkz396q4kLbUfwuegAYQ9Ff58UyiNjl0HMty5ATA=="
    }
}

/**
 * What a file in the form {"payload": base64, "signature": base64(ECDSA)} holds.
 *
 * @throws SignatureException if it is not signed with the other half of [publicKey]
 */
internal fun openEnvelope(text: String, publicKey: String): String {
    val envelope = JSONObject(text)
    val decoder = Base64.getDecoder()
    val payload = decoder.decode(envelope.getString("payload"))
    val signature = Signature.getInstance("SHA256withECDSA")
    signature.initVerify(KeyFactory.getInstance("EC").generatePublic(X509EncodedKeySpec(decoder.decode(publicKey))))
    signature.update(payload)
    if (!signature.verify(decoder.decode(envelope.getString("signature")))) throw SignatureException("Wrong signature")
    return String(payload)
}

/** Leaves out what is not meant for [versionCode] of the app. */
internal fun parseContent(json: JSONObject, versionCode: Int): LiveContent {
    fun JSONObject.applies() =
        versionCode in optInt("minVersionCode", 0)..optInt("maxVersionCode", Int.MAX_VALUE)

    fun entries(name: String) = json.optJSONArray(name).objects().filter { it.applies() }

    require(json.getInt("format") == 1)
    val flags = json.optJSONObject("flags") ?: JSONObject()
    return LiveContent(
        serial = json.getLong("serial"),
        flags = buildMap {
            for (name in flags.keys()) {
                val flag = flags.optJSONObject(name)
                if (flag == null) put(name, flags.getBoolean(name)) else if (flag.applies()) put(name, flag.getBoolean("value"))
            }
        },
        notices = entries("notices").map {
            Notice(it.getString("id"), it.texts("title"), it.texts("body"), it.optString("url").ifEmpty { null })
        },
        siteFixes = entries("siteFixes").map {
            SiteFix(
                id = it.getString("id"),
                matches = it.getJSONArray("matches").strings(),
                css = it.optString("css"),
                js = it.optString("js"),
                runAt = it.optString("runAt", "document_idle"),
            )
        },
        engines = entries("searchEngines").map {
            SearchEngine(it.getString("name"), it.getString("searchUrl"), it.optString("suggestUrl").ifEmpty { null })
        }.filter { isSearchTemplate(it.searchUrl) },
        bangs = entries("bangs").mapNotNull {
            val trigger = triggerFrom(it.getString("trigger"))
            val url = it.getString("url")
            if (trigger == null || !isSearchTemplate(url)) null
            else ownBang(trigger, it.optString("name", trigger), url, it.optString("home").ifEmpty { null })
        },
        newerApp = json.optJSONObject("latestApk")
            ?.let { AppRelease(it.getInt("versionCode"), it.getString("versionName"), it.getString("url")) }
            ?.takeIf { it.versionCode > versionCode },
    )
}

/** Either one text, which is English, or one for each language. */
private fun JSONObject.texts(name: String): Map<String, String> {
    val texts = optJSONObject(name) ?: return mapOf("en" to optString(name))
    return texts.keys().asSequence().associateWith(texts::getString)
}
