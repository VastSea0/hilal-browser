package com.vastsea.hilal.ui.library

import android.content.Context
import android.net.Uri
import android.util.Log
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.DriveFileRenameOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.FileDownload
import androidx.compose.material.icons.outlined.FileUpload
import androidx.compose.material3.FilterChip
import androidx.compose.material3.SuggestionChip
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.data.Bookmark
import com.vastsea.hilal.data.readBookmarks
import com.vastsea.hilal.data.writeBookmarks
import com.vastsea.hilal.search.addressFrom
import com.vastsea.hilal.search.displayUrl
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.SearchField
import com.vastsea.hilal.ui.components.emptyText
import com.vastsea.hilal.ui.components.group
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun BookmarksScreen(hilal: HilalApplication, onBack: () -> Unit, onOpen: (String, Target) -> Unit) {
    val dao = remember { hilal.database.bookmarks() }
    val scope = rememberCoroutineScope()
    val bookmarks by remember { dao.all() }.collectAsState(null)
    var text by rememberSaveable { mutableStateOf("") }
    // An empty name stands for the bookmarks that are in no folder.
    var folder by rememberSaveable { mutableStateOf<String?>(null) }
    var editing by remember { mutableStateOf<Bookmark?>(null) }
    var isRenaming by remember { mutableStateOf(false) }

    val folders = remember(bookmarks) {
        bookmarks.orEmpty().map { it.folder }.filter { it.isNotEmpty() }.distinct().sortedWith(String.CASE_INSENSITIVE_ORDER)
    }
    val shown = remember(bookmarks, text, folder) {
        bookmarks?.filter { bookmark ->
            (folder == null || bookmark.folder == folder) &&
                listOf(bookmark.title, bookmark.url, bookmark.folder).any { it.contains(text.trim(), ignoreCase = true) }
        }
    }

    val context = LocalContext.current
    val importFile = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { file ->
        if (file != null) hilal.scope.launch { hilal.toast(hilal.importBookmarks(file)) }
    }
    val exportFile = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/html")) { file ->
        if (file != null) hilal.scope.launch { hilal.toast(hilal.exportBookmarks(file)) }
    }

    ListScreen(
        title = stringResource(R.string.bookmarks),
        onBack = onBack,
        actions = {
            MenuButton {
                if (folder in folders) Item(stringResource(R.string.bookmarks_rename_folder), Icons.Outlined.DriveFileRenameOutline) { isRenaming = true }
                // Many file managers do not know the type of an HTML file.
                Item(stringResource(R.string.bookmarks_import), Icons.Outlined.FileDownload) { importFile.launch(arrayOf("text/html", "*/*")) }
                Item(stringResource(R.string.bookmarks_export), Icons.Outlined.FileUpload) { exportFile.launch("hilal-bookmarks.html") }
            }
        },
    ) {
        item { SearchField(text, stringResource(R.string.bookmarks_search), Modifier.padding(bottom = 8.dp)) { text = it } }
        if (folders.isNotEmpty()) item {
            FlowRow(Modifier.padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for (option in listOf(null) + folders + "") {
                    FilterChip(option == folder, { folder = option }, label = { Text(option?.ifEmpty { null } ?: stringResource(if (option == null) R.string.bookmarks_all else R.string.bookmarks_no_folder)) })
                }
            }
        }
        group(null, shown.orEmpty(), { it.id }) { bookmark, shapes ->
            val summary = listOf(bookmark.folder, displayUrl(bookmark.url)).filter { it.isNotEmpty() }.joinToString(" · ")
            PageRow(bookmark.title, bookmark.url, shapes, summary, { onOpen(bookmark.url, it) }) {
                Item(stringResource(R.string.edit), Icons.Outlined.Edit) { editing = bookmark }
                Item(stringResource(R.string.delete), Icons.Outlined.Delete) { scope.launch { dao.deleteUrl(bookmark.url) } }
            }
        }
        if (shown?.isEmpty() == true) {
            emptyText { stringResource(if (bookmarks.isNullOrEmpty()) R.string.bookmarks_empty else R.string.nothing_found) }
        }
    }

    editing?.let { bookmark ->
        BookmarkEditor(bookmark, folders) {
            editing = null
            if (it != null) scope.launch { dao.update(it.id, it.title, it.url, it.folder) }
        }
    }
    val renamed = folder
    if (isRenaming && renamed != null) {
        FolderEditor(renamed) { name ->
            isRenaming = false
            if (name != null) {
                folder = name
                scope.launch { dao.renameFolder(renamed, name) }
            }
        }
    }
}

@Composable
private fun BookmarkEditor(bookmark: Bookmark, folders: List<String>, onDone: (Bookmark?) -> Unit) {
    var title by remember { mutableStateOf(bookmark.title) }
    var url by remember { mutableStateOf(bookmark.url) }
    var folder by remember { mutableStateOf(bookmark.folder) }
    val address = addressFrom(url.trim())
    Question(
        title = stringResource(R.string.bookmark_edit),
        action = stringResource(R.string.save),
        isComplete = address != null,
        onAnswer = { save -> onDone(if (save && address != null) bookmark.copy(title = title.trim(), url = address, folder = folder.trim()) else null) },
    ) {
        LabeledField(title, stringResource(R.string.name)) { title = it }
        LabeledField(url, stringResource(R.string.address)) { url = it }
        LabeledField(folder, stringResource(R.string.bookmarks_folder)) { folder = it.take(FOLDER_LENGTH) }
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            for (option in folders) SuggestionChip({ folder = option }, label = { Text(option) })
        }
    }
}

@Composable
private fun FolderEditor(old: String, onDone: (String?) -> Unit) {
    var name by remember { mutableStateOf(old) }
    Question(
        title = stringResource(R.string.bookmarks_rename_folder),
        action = stringResource(R.string.save),
        isComplete = name.isNotBlank(),
        onAnswer = { save -> onDone(if (save) name.trim() else null) },
    ) { LabeledField(name, stringResource(R.string.name)) { name = it.take(FOLDER_LENGTH) } }
}

private const val FOLDER_LENGTH = 64

private fun Context.toast(text: String) = Toast.makeText(this, text, Toast.LENGTH_SHORT).show()

/** Returns what to tell the user. */
private suspend fun HilalApplication.importBookmarks(file: Uri): String = withContext(Dispatchers.IO) {
    try {
        val html = contentResolver.openInputStream(file)?.bufferedReader()?.use { it.readText() }.orEmpty()
        val added = database.bookmarks().insertAll(readBookmarks(html)).count { it >= 0 }
        getString(R.string.bookmarks_imported, added)
    } catch (e: IOException) {
        Log.w("HilalBookmarks", "Cannot read $file", e)
        getString(R.string.bookmarks_import_failed)
    }
}

private suspend fun HilalApplication.exportBookmarks(file: Uri): String = withContext(Dispatchers.IO) {
    try {
        val html = writeBookmarks(database.bookmarks().snapshotAll())
        contentResolver.openOutputStream(file, "wt")?.bufferedWriter()?.use { it.write(html) }
        getString(R.string.bookmarks_exported)
    } catch (e: IOException) {
        Log.w("HilalBookmarks", "Cannot write $file", e)
        getString(R.string.bookmarks_export_failed)
    }
}
