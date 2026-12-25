package com.vastsea.hilal.data

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

/** The Boosts of all sites. Of those for one site at most one is on. */
class BoostStore(prefs: SharedPreferences) : Preferences(prefs) {
    var boosts by text("site_boosts_v2_json", ::decodeBoosts, ::encodeBoosts)
        private set

    init {
        prefs.getString(FIRST_FORMAT, null)?.let { text ->
            boosts = boosts + text.lines().mapNotNull(::decodeFirstFormat)
            prefs.edit().remove(FIRST_FORMAT).apply()
        }
    }

    fun of(host: String): List<Boost> = boosts.filter { it.host.covers(host) }

    fun active(host: String): Boost? = of(host).filter { it.enabled }.maxByOrNull { it.host.length }

    /** Adds [boost] or replaces the one with its id. One that changes nothing is not kept. */
    fun save(boost: Boost) {
        val others = boosts.map { if (it.id != boost.id && it.host == boost.host && boost.enabled) it.copy(enabled = false) else it }
        boosts = when {
            boost.isEmpty -> others.filter { it.id != boost.id }
            others.any { it.id == boost.id } -> others.map { if (it.id == boost.id) boost else it }
            else -> others + boost
        }
    }

    fun remove(boost: Boost) {
        boosts = boosts.filter { it.id != boost.id }
    }

    private companion object {
        /** Lines that 2.2 wrote. */
        const val FIRST_FORMAT = "site_boosts_v1"
    }
}

/** Whether [host] is this one or a subdomain of it. */
fun String.covers(host: String): Boolean = host == this || host.endsWith(".$this")

internal fun encodeBoosts(boosts: List<Boost>): String = JSONArray(
    boosts.map {
        JSONObject()
            .put("id", it.id)
            .put("host", it.host)
            .put("name", it.name)
            .put("enabled", it.enabled)
            .put("boostData", it.toData())
    },
).toString()

internal fun decodeBoosts(text: String): List<Boost> {
    if (text.isEmpty()) return emptyList()
    return JSONArray(text).objects().map {
        Boost(host = it.getString("host"), name = it.optString("name"), enabled = it.optBoolean("enabled", true), id = it.getString("id"))
            .with(it.optJSONObject("boostData") ?: JSONObject())
    }
}

/** Host, on, inverted, size, selectors and CSS, with tabs between them. */
internal fun decodeFirstFormat(line: String): Boost? {
    val fields = line.split('\t').map(::unescape)
    if (fields.size < 6) return null
    return Boost(
        host = fields[0],
        enabled = fields[1] == "1",
        invert = fields[2] == "1",
        size = fields[3].toIntOrNull()?.coerceIn(Boost.SIZES) ?: 100,
        zapped = fields[4].split('\u001F').filter { it.isNotEmpty() },
        css = fields[5],
    )
}

private fun unescape(text: String) = Regex("""\\(.)""").replace(text) {
    when (val char = it.groupValues[1]) {
        "t" -> "\t"
        "n" -> "\n"
        "r" -> "\r"
        else -> char
    }
}
