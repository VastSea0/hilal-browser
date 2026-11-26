package com.vastsea.hilal.data

/**
 * Standard Netscape Bookmark HTML (`NETSCAPE-Bookmark-file-1`) serializer and parser,
 * compatible with Firefox, Chrome, Safari, Edge, Brave, and desktop Hilal.
 */
object BookmarkHtmlCodec {

    private val anchorRegex = Regex(
        pattern = """<A\b([^>]*)>(.*?)</A>""",
        options = setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL),
    )
    private val attrRegex = Regex(
        pattern = """([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""",
    )
    private val entityRegex = Regex("""&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);""")

    fun exportHtml(bookmarks: List<Bookmark>): String {
        val sb = StringBuilder(256 + bookmarks.size * 128)
        sb.appendLine("<!DOCTYPE NETSCAPE-Bookmark-file-1>")
        sb.appendLine("<!-- This is an automatically generated file.")
        sb.appendLine("     It will be read and overwritten.")
        sb.appendLine("     DO NOT EDIT! -->")
        sb.appendLine("<META HTTP-EQUIV=\"Content-Type\" CONTENT=\"text/html; charset=UTF-8\">")
        sb.appendLine("<TITLE>Bookmarks</TITLE>")
        sb.appendLine("<H1>Bookmarks</H1>")
        sb.appendLine("<DL><p>")
        for (bookmark in bookmarks) {
            val url = bookmark.url.trim()
            if (!isAllowedBookmarkUrl(url)) continue
            val addDateSec = (bookmark.created / 1000L).coerceAtLeast(0L)
            val title = bookmark.title.ifBlank { url }
            sb.append("    <DT><A HREF=\"")
                .append(escapeHtmlAttr(url))
                .append("\" ADD_DATE=\"")
                .append(addDateSec)
                .append("\">")
                .append(escapeHtmlText(title))
                .appendLine("</A>")
        }
        sb.appendLine("</DL><p>")
        return sb.toString()
    }

    fun parseHtml(html: String, defaultTimestampMs: Long = System.currentTimeMillis()): List<Bookmark> {
        if (html.isBlank()) return emptyList()
        val seenUrls = LinkedHashSet<String>()
        val results = ArrayList<Bookmark>()

        for (match in anchorRegex.findAll(html)) {
            val attrsRaw = match.groupValues[1]
            val innerHtml = match.groupValues[2]
            var href: String? = null
            var addDateRaw: String? = null

            for (attr in attrRegex.findAll(attrsRaw)) {
                val name = attr.groupValues[1]
                val value = attr.groups[2]?.value ?: attr.groups[3]?.value ?: attr.groups[4]?.value.orEmpty()
                when {
                    name.equals("HREF", ignoreCase = true) -> href = unescapeHtml(value).trim()
                    name.equals("ADD_DATE", ignoreCase = true) -> addDateRaw = value.trim()
                }
            }

            val validUrl = href?.takeIf(::isAllowedBookmarkUrl) ?: continue
            if (!seenUrls.add(validUrl)) continue

            val strippedTitle = unescapeHtml(innerHtml.replace(Regex("<[^>]+>"), ""))
                .replace(Regex("\\s+"), " ")
                .trim()
            val createdMs = parseBookmarkTimestampMs(addDateRaw, defaultTimestampMs)

            results.add(
                Bookmark(
                    url = validUrl,
                    title = strippedTitle.ifBlank { validUrl },
                    created = createdMs,
                ),
            )
        }
        return results
    }

    internal fun isAllowedBookmarkUrl(url: String): Boolean =
        url.startsWith("https://", ignoreCase = true) || url.startsWith("http://", ignoreCase = true)

    internal fun parseBookmarkTimestampMs(raw: String?, fallbackMs: Long): Long {
        val parsed = raw?.toLongOrNull()?.takeIf { it > 0L } ?: return fallbackMs
        return when {
            // Microseconds (e.g. Chrome internal timestamps > year 3000 in ms)
            parsed > 100_000_000_000_000L -> parsed / 1000L
            // Already milliseconds
            parsed > 100_000_000_000L -> parsed
            // Standard Netscape Unix seconds
            else -> parsed * 1000L
        }
    }

    internal fun escapeLikeQuery(query: String): String = buildString(query.length) {
        for (ch in query) {
            if (ch == '\\' || ch == '%' || ch == '_') append('\\')
            append(ch)
        }
    }

    private fun escapeHtmlAttr(value: String): String = buildString(value.length) {
        for (ch in value) {
            when (ch) {
                '&' -> append("&amp;")
                '"' -> append("&quot;")
                '<' -> append("&lt;")
                '>' -> append("&gt;")
                else -> append(ch)
            }
        }
    }

    private fun escapeHtmlText(value: String): String = buildString(value.length) {
        for (ch in value) {
            when (ch) {
                '&' -> append("&amp;")
                '<' -> append("&lt;")
                '>' -> append("&gt;")
                else -> append(ch)
            }
        }
    }

    internal fun unescapeHtml(input: String): String {
        if ('&' !in input) return input
        return entityRegex.replace(input) { m ->
            when (val token = m.groupValues[1]) {
                "amp", "AMP" -> "&"
                "lt", "LT" -> "<"
                "gt", "GT" -> ">"
                "quot", "QUOT" -> "\""
                "apos", "APOS" -> "'"
                "nbsp", "NBSP" -> " "
                else -> {
                    val codePoint = when {
                        token.startsWith("#x", ignoreCase = true) -> token.drop(2).toIntOrNull(16)
                        token.startsWith("#") -> token.drop(1).toIntOrNull(10)
                        else -> null
                    }
                    if (codePoint != null && codePoint in 1..0x10FFFF) {
                        String(Character.toChars(codePoint))
                    } else {
                        m.value
                    }
                }
            }
        }
    }
}

