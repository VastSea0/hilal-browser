package com.vastsea.hilal.downloads

import android.net.Uri
import android.webkit.MimeTypeMap
import org.mozilla.geckoview.WebResponse
import java.net.URLDecoder
import java.util.Base64

/** What servers say if they do not know what a file is. */
private val UNKNOWN_TYPES = setOf(null, "application/octet-stream", "binary/octet-stream", "application/unknown", "application/force-download")

private val ENCODED_NAME = Regex("""filename\*\s*=\s*([\w-]+)'[^']*'([^;\s]+)""", RegexOption.IGNORE_CASE)
private val PLAIN_NAME = Regex("""filename\s*=\s*(?:"((?:\\.|[^"\\])+)"|([^";\s]+))""", RegexOption.IGNORE_CASE)

/** Separators of folders, what some file systems refuse, and what turns the direction of a text around to hide its end. */
private val FORBIDDEN = Regex("""[\\/:*?"<>|\p{Cntrl}\u202A-\u202E\u2066-\u2069]""")

/** The name in the header Content-Disposition. RFC 6266 has two forms, and the encoded one is the better one. */
internal fun fileNameIn(disposition: String): String? {
    ENCODED_NAME.find(disposition)?.let { found ->
        val (charset, name) = found.destructured
        runCatching { URLDecoder.decode(name.replace("+", "%2B"), charset) }.onSuccess { return it }
    }
    val (quoted, plain) = PLAIN_NAME.find(disposition)?.destructured ?: return null
    return quoted.replace(Regex("""\\(.)"""), "$1").ifEmpty { plain }
}

internal fun cleanFileName(name: String) = name.replace(FORBIDDEN, "_").trim(' ', '.').ifEmpty { "download" }

internal fun typeOf(fileName: String): String? =
    MimeTypeMap.getSingleton().getMimeTypeFromExtension(fileName.substringAfterLast('.', "").lowercase())

/** The type that the server names often is wrong, so it only counts for a name without a proper ending. */
internal fun fileNameOf(response: WebResponse): String {
    val given = response.headers["content-disposition"]?.let(::fileNameIn)
    val name = cleanFileName(given ?: Uri.parse(response.uri).lastPathSegment.orEmpty())
    if (if (given != null) '.' in name else typeOf(name) != null) return name

    val type = response.headers["content-type"]?.substringBefore(';')?.trim()?.lowercase()
    val ending = if (type in UNKNOWN_TYPES) null else MimeTypeMap.getSingleton().getExtensionFromMimeType(type)
    return if (ending == null) name else "$name.$ending"
}

/** What an address with "data:" contains. Gecko does not fetch these for apps. */
internal fun embeddedFile(url: String): WebResponse {
    val type = url.substringAfter(':').substringBefore(',')
    val data = Uri.decode(url.substringAfter(',', "")).byteInputStream()
    return WebResponse.Builder(url)
        .header("content-type", type)
        .body(if (type.endsWith(";base64", ignoreCase = true)) Base64.getMimeDecoder().wrap(data) else data)
        .build()
}
