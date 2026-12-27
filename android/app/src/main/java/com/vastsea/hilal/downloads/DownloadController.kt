package com.vastsea.hilal.downloads

import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore.Downloads
import android.util.Log
import androidx.core.content.FileProvider
import androidx.core.content.contentValuesOf
import com.vastsea.hilal.data.DownloadDao
import com.vastsea.hilal.data.DownloadEntry
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.job
import kotlinx.coroutines.withContext
import org.mozilla.geckoview.WebResponse
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.ConcurrentHashMap

/** Saves what Gecko does not show itself. The data comes from Gecko, so that cookies, forms and blob: addresses work. */
class DownloadController(private val context: Context, private val dao: DownloadDao) {
    val downloads = dao.all()
    private val running = ConcurrentHashMap<Long, Job>()

    /** Saves the file under [name], and says whether that worked. Private downloads do not get into the list. */
    suspend fun save(response: WebResponse, name: String, isPrivate: Boolean): Boolean {
        val body = response.body ?: return false
        val type = typeOf(name)
        // An address with "data:" contains the whole file.
        val url = response.uri.takeUnless { it.startsWith("data:", ignoreCase = true) }.orEmpty()
        val id = if (isPrivate) null else dao.insert(DownloadEntry(fileName = name, url = url, mimeType = type))
        if (id != null) running[id] = currentCoroutineContext().job
        try {
            val (uri, size) = withContext(Dispatchers.IO) { body.use { write(it, name, type) } }
            if (id != null) dao.finish(id, DownloadEntry.STATUS_DONE, size, uri.toString())
            return true
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            // The connection broke, the storage is full, or Android refuses the file.
            Log.w("Downloads", "Could not save a file", e)
            if (id != null) dao.finish(id, DownloadEntry.STATUS_FAILED, 0, null)
            return false
        } finally {
            if (id != null) running.remove(id)
        }
    }

    /** Deletes the file, too, and stops the download if it is not finished. */
    suspend fun delete(entry: DownloadEntry) {
        running[entry.id]?.cancel()
        dao.delete(entry.id)
        val uri = Uri.parse(entry.contentUri ?: return)
        withContext(Dispatchers.IO) {
            try {
                context.contentResolver.delete(uri, null, null)
            } catch (_: SecurityException) {
                // Another app has replaced the file.
            }
        }
    }

    /** Empties the list and keeps the files. */
    suspend fun forget() = dao.clearCompleted()

    suspend fun failInterrupted() = dao.failInterrupted()

    /** Returns the address and the size of the new file. */
    private suspend fun write(body: InputStream, name: String, type: String?): Pair<Uri, Long> {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return writeToOwnFolder(body, name)

        val files = context.contentResolver
        val values = contentValuesOf(Downloads.DISPLAY_NAME to name, Downloads.MIME_TYPE to type, Downloads.IS_PENDING to 1)
        val uri = files.insert(Downloads.EXTERNAL_CONTENT_URI, values) ?: throw IOException("No place for the file")
        try {
            val size = files.openOutputStream(uri)!!.use { body.copyWhileActive(it) }
            files.update(uri, contentValuesOf(Downloads.IS_PENDING to 0), null, null)
            return uri to size
        } catch (e: Exception) {
            files.delete(uri, null, null)
            throw e
        }
    }

    /** Before Android 10, the common folder needs a permission. */
    private suspend fun writeToOwnFolder(body: InputStream, name: String): Pair<Uri, Long> {
        val folder = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: throw IOException("No storage")
        val (start, end) = name.lastIndexOf('.').let { if (it < 0) name to "" else name.take(it) to name.drop(it) }
        val file = generateSequence(1) { it + 1 }
            .map { File(folder, if (it == 1) name else "$start ($it)$end") }
            .first { !it.exists() }
        try {
            val size = file.outputStream().use { body.copyWhileActive(it) }
            return FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file) to size
        } catch (e: Exception) {
            file.delete()
            throw e
        }
    }

    private suspend fun InputStream.copyWhileActive(out: OutputStream): Long {
        val buffer = ByteArray(64 * 1024)
        var size = 0L
        while (true) {
            currentCoroutineContext().ensureActive()
            val count = read(buffer)
            if (count < 0) return size
            out.write(buffer, 0, count)
            size += count
        }
    }
}
