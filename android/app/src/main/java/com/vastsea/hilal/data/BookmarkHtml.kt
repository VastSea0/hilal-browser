package com.vastsea.hilal.data

// The file that every browser exports its bookmarks to: links in lists, which can be nested. A
// folder's name stands before its list. Hilal keeps the folders of a bookmark as one path.

const val FOLDER_SEPARATOR = " / "

fun writeBookmarks(bookmarks: List<Bookmark>): String = buildString {
    append("<!DOCTYPE NETSCAPE-Bookmark-file-1>\n")
    append("<META HTTP-EQUIV=\"Content-Type\" CONTENT=\"text/html; charset=UTF-8\">\n")
    append("<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n")
    writeList(bookmarks.map { it to it.folder.split(FOLDER_SEPARATOR).filter(String::isNotBlank) })
}

private fun StringBuilder.writeList(entries: List<Pair<Bookmark, List<String>>>) {
    append("<DL><p>\n")
    val (here, inFolders) = entries.partition { (_, path) -> path.isEmpty() }
    for ((bookmark) in here) {
        append("<DT><A HREF=\"${escape(bookmark.url)}\" ADD_DATE=\"${bookmark.created / 1000}\">${escape(bookmark.title)}</A>\n")
    }
    for ((folder, members) in inFolders.groupBy { (_, path) -> path.first() }) {
        append("<DT><H3>${escape(folder)}</H3>\n")
        writeList(members.map { (bookmark, path) -> bookmark to path.drop(1) })
    }
    append("</DL><p>\n")
}

fun readBookmarks(html: String): List<Bookmark> {
    val bookmarks = LinkedHashMap<String, Bookmark>()
    val path = ArrayDeque<String>()
    var folder = ""
    for (match in PARTS.findAll(html)) {
        val (tag, attributes, text, list) = match.destructured
        when {
            list.startsWith("/") -> path.removeLastOrNull()
            list.isNotEmpty() -> {
                path += folder
                folder = ""
            }
            // The toolbar and the unsorted bookmarks of other browsers are not folders of the user.
            tag.equals("H3", ignoreCase = true) -> folder = if (OWN_FOLDERS in attributes) "" else plain(text)
            else -> {
                val url = plain(HREF.find(attributes)?.groupValues?.get(1).orEmpty())
                if (!url.startsWith("http", ignoreCase = true)) continue
                val added = ADDED.find(attributes)?.groupValues?.get(1)?.toLongOrNull()?.times(1000)
                val now = System.currentTimeMillis()
                bookmarks.getOrPut(url) {
                    Bookmark(
                        url = url,
                        title = plain(text).ifEmpty { url },
                        created = if (added == null || added > now) now else added,
                        folder = path.filter(String::isNotEmpty).joinToString(FOLDER_SEPARATOR),
                    )
                }
            }
        }
    }
    return bookmarks.values.toList()
}

private val PARTS = Regex("""<(H3|A)\b([^>]*)>(.*?)</\1>|<(/?DL)\b""", setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL))
private val HREF = Regex("""HREF="([^"]*)"""", RegexOption.IGNORE_CASE)
private val ADDED = Regex("""ADD_DATE="(\d+)"""", RegexOption.IGNORE_CASE)
private val OWN_FOLDERS = Regex("PERSONAL_TOOLBAR_FOLDER|UNFILED_BOOKMARKS_FOLDER")
private val TAG = Regex("<[^>]+>")
private val ENTITY = Regex("&(?:#(\\d+)|#x([0-9a-f]+)|(\\w+));", RegexOption.IGNORE_CASE)
private val ENTITIES = mapOf("amp" to "&", "lt" to "<", "gt" to ">", "quot" to "\"", "apos" to "'", "nbsp" to " ")

private operator fun String.contains(regex: Regex) = regex.containsMatchIn(this)

private fun escape(text: String) =
    text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")

private fun plain(html: String): String = ENTITY.replace(html.replace(TAG, "")) { match ->
    val (decimal, hexadecimal, name) = match.destructured
    val code = decimal.toIntOrNull() ?: hexadecimal.toIntOrNull(16)
    if (code != null && Character.isValidCodePoint(code)) String(Character.toChars(code)) else ENTITIES[name.lowercase()] ?: match.value
}.trim()
