package com.vastsea.hilal.search

// How the user's own engines and bangs are kept: one on each line, with tabs between the fields.

fun encodeEngines(engines: List<SearchEngine>): String =
    engines.joinToString("\n") { listOf(it.name, it.searchUrl, it.suggestUrl.orEmpty()).joinToString("\t") }

fun decodeEngines(text: String): List<SearchEngine> = text.lines().mapNotNull { line ->
    val fields = line.split('\t')
    if (fields.size < 2) null else SearchEngine(fields[0], fields[1], fields.getOrNull(2)?.ifEmpty { null })
}

fun encodeBangs(bangs: List<Bang>): String =
    bangs.joinToString("\n") { listOf(it.triggers.first(), it.name, it.searchUrl, it.home).joinToString("\t") }

fun decodeBangs(text: String): List<Bang> = text.lines().mapNotNull { line ->
    val fields = line.split('\t')
    if (fields.size < 3) null else ownBang(fields[0], fields[1], fields[2], fields.getOrNull(3))
}

/** Without a [home] page of its own, a bang opens the site it searches. */
fun ownBang(trigger: String, name: String, searchUrl: String, home: String? = null): Bang {
    val (scheme, rest) = searchUrl.split("://", limit = 2)
    return Bang(name, home ?: "$scheme://${rest.substringBefore('/').substringBefore('?')}", searchUrl, listOf(trigger))
}
