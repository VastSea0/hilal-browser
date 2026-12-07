package com.vastsea.hilal.data

/**
 * Standard Netscape Bookmark HTML (`NETSCAPE-Bookmark-file-1`) serializer and parser,
 * compatible with Firefox, Chrome, Safari, Edge, Brave, and desktop Hilal, including
 * nested `<DT><H3>Folder</H3><DL><p>...</DL><p>` folder structure.
 */
object BookmarkHtmlCodec {

    private val tokenRegex = Regex(
        pattern = """<H3\b([^>]*)>(.*?)</H3>|<DL\b[^>]*>|</DL\s*>|<A\b([^>]*)>(.*?)</A>""",
        options = setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL),
    )
    private val attrRegex = Regex(
        pattern = """([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""",
    )
    private val entityRegex = Regex("""&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);""")

    private val GENERIC_ROOT_CONTAINERS = setOf(
        "bookmarks",
        "bookmarks bar",
        "bookmarks menu",
        "bookmarks toolbar",
        "other bookmarks",
        "yer imleri",
        "yer imleri çubuğu",
        "yer imleri menüsü",
    )

    fun normalizeFolderPath(raw: String?): String =
        raw.orEmpty()
            .split('/')
            .map { it.trim().replace(Regex("\\s+"), " ") }
            .filter { it.isNotEmpty() }
            .joinToString(" / ")

    fun exportHtml(bookmarks: List<Bookmark>): String {
        val sb = StringBuilder(256 + bookmarks.size * 140)
        sb.appendLine("<!DOCTYPE NETSCAPE-Bookmark-file-1>")
        sb.appendLine("<!-- This is an automatically generated file.")
        sb.appendLine("     It will be read and overwritten.")
        sb.appendLine("     DO NOT EDIT! -->")
        sb.appendLine("<META HTTP-EQUIV=\"Content-Type\" CONTENT=\"text/html; charset=UTF-8\">")
        sb.appendLine("<TITLE>Bookmarks</TITLE>")
        sb.appendLine("<H1>Bookmarks</H1>")
        sb.appendLine("<DL><p>")

        val valid = bookmarks.filter { isAllowedBookmarkUrl(it.url.trim()) }
        val rootItems = valid.filter { normalizeFolderPath(it.folder).isEmpty() }
        val byFolder = LinkedHashMap<String, MutableList<Bookmark>>()
        for (bm in valid) {
            val folder = normalizeFolderPath(bm.folder)
            if (folder.isNotEmpty()) {
                byFolder.getOrPut(folder) { ArrayList() }.add(bm)
            }
        }

        for (bookmark in rootItems) {
            appendBookmarkAnchor(sb, indent = "    ", bookmark = bookmark)
        }

        for ((folderPath, items) in byFolder) {
            val segments = folderPath.split(" / ").filter { it.isNotEmpty() }
            val addDateSec = ((items.minOfOrNull { it.created } ?: System.currentTimeMillis()) / 1000L).coerceAtLeast(0L)
            segments.forEachIndexed { depth, segment ->
                val pad = "    ".repeat(depth + 1)
                sb.append(pad)
                    .append("<DT><H3 ADD_DATE=\"")
                    .append(addDateSec)
                    .append("\">")
                    .append(escapeHtmlText(segment))
                    .appendLine("</H3>")
                sb.append(pad).appendLine("<DL><p>")
            }
            val leafPad = "    ".repeat(segments.size + 1)
            for (bookmark in items) {
                appendBookmarkAnchor(sb, indent = leafPad, bookmark = bookmark)
            }
            for (depth in segments.indices.reversed()) {
                val pad = "    ".repeat(depth + 1)
                sb.append(pad).appendLine("</DL><p>")
            }
        }

        sb.appendLine("</DL><p>")
        return sb.toString()
    }

    private fun appendBookmarkAnchor(sb: StringBuilder, indent: String, bookmark: Bookmark) {
        val url = bookmark.url.trim()
        val addDateSec = (bookmark.created / 1000L).coerceAtLeast(0L)
        val title = bookmark.title.ifBlank { url }
        sb.append(indent)
            .append("<DT><A HREF=\"")
            .append(escapeHtmlAttr(url))
            .append("\" ADD_DATE=\"")
            .append(addDateSec)
            .append("\">")
            .append(escapeHtmlText(title))
            .appendLine("</A>")
    }

    fun parseHtml(html: String, defaultTimestampMs: Long = System.currentTimeMillis()): List<Bookmark> {
        if (html.isBlank()) return emptyList()
        val seenUrls = LinkedHashSet<String>()
        val results = ArrayList<Bookmark>()

        val dlFolderStack = ArrayDeque<String?>()
        var pendingFolderTitle: String? = null

        for (match in tokenRegex.findAll(html)) {
            val rawToken = match.value
            when {
                rawToken.startsWith("<H3", ignoreCase = true) -> {
                    val inner = match.groupValues[2]
                    val title = unescapeHtml(inner.replace(Regex("<[^>]+>"), ""))
                        .replace(Regex("\\s+"), " ")
                        .trim()
                    pendingFolderTitle = title.ifEmpty { null }
                }

                rawToken.startsWith("<DL", ignoreCase = true) -> {
                    dlFolderStack.addLast(pendingFolderTitle)
                    pendingFolderTitle = null
                }

                rawToken.startsWith("</DL", ignoreCase = true) -> {
                    pendingFolderTitle = null
                    if (dlFolderStack.isNotEmpty()) dlFolderStack.removeLast()
                }

                rawToken.startsWith("<A", ignoreCase = true) -> {
                    val attrsRaw = match.groupValues[3]
                    val innerHtml = match.groupValues[4]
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

                    val activeSegments = dlFolderStack.filterNotNull()
                        .let { segs ->
                            if (segs.isNotEmpty() && segs.first().lowercase() in GENERIC_ROOT_CONTAINERS) {
                                segs.drop(1)
                            } else {
                                segs
                            }
                        }
                    val folderPath = normalizeFolderPath(activeSegments.joinToString(" / "))

                    results.add(
                        Bookmark(
                            url = validUrl,
                            title = strippedTitle.ifBlank { validUrl },
                            created = createdMs,
                            folder = folderPath,
                        ),
                    )
                }
            }
        }
        return results
    }

    internal fun isAllowedBookmarkUrl(url: String): Boolean =
        url.startsWith("https://", ignoreCase = true) || url.startsWith("http://", ignoreCase = true)

    internal fun parseBookmarkTimestampMs(raw: String?, fallbackMs: Long): Long {
        val parsed = raw?.toLongOrNull()?.takeIf { it > 0L } ?: return fallbackMs
        return when {
            parsed > 100_000_000_000_000L -> parsed / 1000L
            parsed > 100_000_000_000L -> parsed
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
