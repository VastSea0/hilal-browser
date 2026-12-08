package com.vastsea.hilal.ui.library

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.text.format.DateUtils
import android.text.format.Formatter
import android.widget.Toast
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.DeleteSweep
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.FileDownload
import androidx.compose.material.icons.outlined.FileUpload
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.Bookmark
import com.vastsea.hilal.data.BookmarkHtmlCodec
import com.vastsea.hilal.data.DownloadEntry
import com.vastsea.hilal.data.HistoryEntry
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.browser.Monogram
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.GlassTopBar
import com.vastsea.hilal.ui.glass.LocalAppBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.layerBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.rememberLayerBackdrop
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.liquidGlass
import com.vastsea.hilal.ui.glass.rememberBackdropPainter
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Calendar

typealias OpenUrl = (url: String, newTab: Boolean, isPrivate: Boolean) -> Unit

@Composable
fun LibraryScaffold(
    title: String,
    onBack: () -> Unit,
    actions: (@Composable RowScope.() -> Unit)? = null,
    content: @Composable (PaddingValues) -> Unit,
) {
    if (isLiquidGlassActive()) {
        val screenBackdrop = rememberLayerBackdrop(onDraw = rememberBackdropPainter())
        val statusTop = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
        val navBottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
        val innerPadding = PaddingValues(top = statusTop + 66.dp, bottom = navBottom)

        CompositionLocalProvider(LocalAppBackdrop provides screenBackdrop) {
            Box(Modifier.fillMaxSize()) {
                Box(
                    Modifier
                        .fillMaxSize()
                        .layerBackdrop(screenBackdrop),
                ) {
                    GlassAmbientCanvas()
                    content(innerPadding)
                }
                GlassTopBar(
                    title = title,
                    onBack = onBack,
                    actions = actions,
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 6.dp),
                )
            }
        }
    } else {
        val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
        Scaffold(
            modifier = Modifier.nestedScroll(scroll.nestedScrollConnection),
            containerColor = MaterialTheme.colorScheme.surfaceContainer,
            topBar = {
                MediumFlexibleTopAppBar(
                    title = { Text(title) },
                    navigationIcon = {
                        IconButton(onClick = onBack) {
                            Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = stringResource(R.string.back))
                        }
                    },
                    actions = { actions?.invoke(this) },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainer,
                        scrolledContainerColor = MaterialTheme.colorScheme.surfaceContainer,
                    ),
                    scrollBehavior = scroll,
                )
            },
            content = content,
        )
    }
}

@Composable
fun EmptyState(text: String, padding: PaddingValues) {
    val textColor = if (isLiquidGlassActive()) {
        glassContentColor().copy(alpha = 0.7f)
    } else {
        MaterialTheme.colorScheme.onSurfaceVariant
    }
    Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
        Text(text, style = MaterialTheme.typography.bodyLarge, color = textColor)
    }
}

/** A titled group of segmented list items, the expressive way to show grouped lists. */
fun <T> LazyListScope.segmentedGroup(
    header: String?,
    items: List<T>,
    key: (T) -> Any,
    row: @Composable androidx.compose.foundation.lazy.LazyItemScope.(item: T, shapes: androidx.compose.material3.ListItemShapes) -> Unit,
) {
    if (header != null) {
        item(key = "h:$header") {
            Text(
                header,
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier.padding(start = 28.dp, top = 16.dp, bottom = 8.dp),
            )
        }
    }
    itemsIndexed(items, key = { _, item -> key(item) }) { index, item ->
        row(item, ListItemDefaults.segmentedShapes(index, items.size))
    }
}

@Composable
fun HistoryScreen(container: AppContainer, onBack: () -> Unit, onOpen: OpenUrl) {
    val dao = container.database.history()
    val entries by remember { dao.recent() }.collectAsState(null)
    val scope = rememberCoroutineScope()
    var confirmClear by remember { mutableStateOf(false) }
    var searchOpen by rememberSaveable { mutableStateOf(false) }
    var searchQuery by rememberSaveable { mutableStateOf("") }

    BackHandler(enabled = searchOpen) {
        searchOpen = false
        searchQuery = ""
    }

    val trimmedQuery = searchQuery.trim()
    val searchedEntries by produceState<List<HistoryEntry>?>(initialValue = null, trimmedQuery, entries) {
        value = if (trimmedQuery.isEmpty()) {
            null
        } else {
            withContext(Dispatchers.IO) {
                dao.search(BookmarkHtmlCodec.escapeLikeQuery(trimmedQuery), limit = 200)
            }
        }
    }

    LibraryScaffold(
        title = stringResource(R.string.history),
        onBack = onBack,
        actions = {
            IconButton(
                onClick = {
                    searchOpen = !searchOpen
                    if (!searchOpen) searchQuery = ""
                },
            ) {
                Icon(Icons.Outlined.Search, contentDescription = stringResource(R.string.library_search_history))
            }
            IconButton(onClick = { confirmClear = true }) {
                Icon(Icons.Outlined.DeleteSweep, contentDescription = stringResource(R.string.clear_history))
            }
        },
    ) { padding ->
        val list = if (trimmedQuery.isNotEmpty()) searchedEntries else entries
        Column(Modifier.fillMaxSize()) {
            AnimatedVisibility(visible = searchOpen) {
                LibrarySearchField(
                    query = searchQuery,
                    placeholder = stringResource(R.string.library_search_history),
                    onQueryChange = { searchQuery = it },
                    onClear = {
                        if (searchQuery.isNotEmpty()) searchQuery = "" else searchOpen = false
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 12.dp, end = 12.dp, top = padding.calculateTopPadding() + 4.dp, bottom = 4.dp),
                )
            }
            val contentTop = if (searchOpen) 4.dp else padding.calculateTopPadding()
            when {
                list == null -> Unit
                list.isEmpty() -> EmptyState(
                    text = stringResource(if (trimmedQuery.isNotEmpty()) R.string.library_no_results else R.string.history_empty),
                    padding = PaddingValues(top = contentTop, bottom = padding.calculateBottomPadding()),
                )
                else -> {
                    val startOfToday = remember { startOfDay(0) }
                    val startOfYesterday = remember { startOfDay(-1) }
                    val groups = if (trimmedQuery.isNotEmpty()) {
                        listOf(null to list)
                    } else {
                        listOf(
                            stringResource(R.string.today) to list.filter { it.lastVisited >= startOfToday },
                            stringResource(R.string.yesterday) to list.filter { it.lastVisited in startOfYesterday until startOfToday },
                            stringResource(R.string.earlier) to list.filter { it.lastVisited < startOfYesterday },
                        ).filter { it.second.isNotEmpty() }
                    }
                    LazyColumn(
                        contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = contentTop, bottom = padding.calculateBottomPadding() + 24.dp),
                        verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
                    ) {
                        groups.forEach { (label, items) ->
                            segmentedGroup(label, items, key = { it.id }) { entry, shapes ->
                                PageRow(
                                    url = entry.url,
                                    title = entry.title,
                                    shapes = shapes,
                                    onOpen = onOpen,
                                    onDelete = { scope.launch { dao.delete(entry.id) } },
                                    modifier = Modifier.animateItem(),
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    if (confirmClear) {
        ClearHistoryDialog(
            onClear = { since ->
                confirmClear = false
                scope.launch { dao.deleteSince(since) }
            },
            onDismiss = { confirmClear = false },
        )
    }
}

@Composable
private fun ClearHistoryDialog(onClear: (since: Long) -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.clear_history_title)) },
        text = {
            Column {
                TextButton(onClick = { onClear(System.currentTimeMillis() - DateUtils.HOUR_IN_MILLIS) }) {
                    Text(stringResource(R.string.clear_history_last_hour))
                }
                TextButton(onClick = { onClear(startOfDay(0)) }) { Text(stringResource(R.string.clear_history_today)) }
                TextButton(onClick = { onClear(0) }) { Text(stringResource(R.string.clear_history_all)) }
            }
        },
        confirmButton = {},
        dismissButton = { TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) } },
    )
}

@Composable
fun BookmarksScreen(container: AppContainer, onBack: () -> Unit, onOpen: OpenUrl) {
    val dao = container.database.bookmarks()
    val bookmarks by remember { dao.all() }.collectAsState(null)
    val folders by remember { dao.folders() }.collectAsState(emptyList())
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var searchOpen by rememberSaveable { mutableStateOf(false) }
    var searchQuery by rememberSaveable { mutableStateOf("") }
    var selectedFolder by rememberSaveable { mutableStateOf<String?>(null) }
    var renamingFolder by remember { mutableStateOf<String?>(null) }
    var overflowOpen by remember { mutableStateOf(false) }
    var editingBookmark by remember { mutableStateOf<Bookmark?>(null) }

    BackHandler(enabled = searchOpen) {
        searchOpen = false
        searchQuery = ""
    }

    val importLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        val appContext = context.applicationContext
        container.appScope.launch {
            val importedCount = withContext(Dispatchers.IO) {
                runCatching {
                    val html = appContext.contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
                        ?: return@runCatching -1
                    val parsed = BookmarkHtmlCodec.parseHtml(html)
                    if (parsed.isEmpty()) 0
                    else dao.insertAll(parsed).count { it != -1L }
                }.getOrDefault(-1)
            }
            if (importedCount >= 0) {
                Toast.makeText(
                    appContext,
                    appContext.getString(R.string.bookmarks_imported_count, importedCount),
                    Toast.LENGTH_SHORT,
                ).show()
            } else {
                Toast.makeText(appContext, R.string.bookmarks_io_failed, Toast.LENGTH_SHORT).show()
            }
        }
    }

    val exportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/html")) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        val appContext = context.applicationContext
        container.appScope.launch {
            val ok = withContext(Dispatchers.IO) {
                runCatching {
                    val all = dao.snapshotAll()
                    val html = BookmarkHtmlCodec.exportHtml(all)
                    appContext.contentResolver.openOutputStream(uri, "wt")?.bufferedWriter(Charsets.UTF_8)?.use {
                        it.write(html)
                    } != null
                }.getOrDefault(false)
            }
            Toast.makeText(
                appContext,
                if (ok) R.string.bookmarks_exported else R.string.bookmarks_io_failed,
                Toast.LENGTH_SHORT,
            ).show()
        }
    }

    val trimmedQuery = searchQuery.trim()
    val filtered = remember(bookmarks, trimmedQuery, selectedFolder) {
        val list = bookmarks ?: return@remember null
        val byFolder = when (selectedFolder) {
            null -> list
            "" -> list.filter { it.folder.isBlank() }
            else -> list.filter { it.folder == selectedFolder }
        }
        if (trimmedQuery.isEmpty()) byFolder
        else byFolder.filter { bm ->
            bm.title.contains(trimmedQuery, ignoreCase = true) ||
                bm.url.contains(trimmedQuery, ignoreCase = true) ||
                bm.folder.contains(trimmedQuery, ignoreCase = true)
        }
    }

    LibraryScaffold(
        title = stringResource(R.string.bookmarks),
        onBack = onBack,
        actions = {
            IconButton(
                onClick = {
                    searchOpen = !searchOpen
                    if (!searchOpen) searchQuery = ""
                },
            ) {
                Icon(Icons.Outlined.Search, contentDescription = stringResource(R.string.library_search_bookmarks))
            }
            Box {
                IconButton(onClick = { overflowOpen = true }) {
                    Icon(Icons.Outlined.MoreVert, contentDescription = stringResource(R.string.menu))
                }
                DropdownMenu(expanded = overflowOpen, onDismissRequest = { overflowOpen = false }) {
                    if (!selectedFolder.isNullOrBlank()) {
                        DropdownMenuItem(
                            text = { Text(stringResource(R.string.bookmark_folder_rename)) },
                            leadingIcon = { Icon(Icons.Outlined.Edit, null) },
                            onClick = {
                                overflowOpen = false
                                renamingFolder = selectedFolder
                            },
                        )
                    }
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.bookmarks_import)) },
                        leadingIcon = { Icon(Icons.Outlined.FileDownload, null) },
                        onClick = {
                            overflowOpen = false
                            importLauncher.launch(arrayOf("text/html", "application/xhtml+xml", "*/*"))
                        },
                    )
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.bookmarks_export)) },
                        leadingIcon = { Icon(Icons.Outlined.FileUpload, null) },
                        enabled = !bookmarks.isNullOrEmpty(),
                        onClick = {
                            overflowOpen = false
                            exportLauncher.launch("hilal-bookmarks.html")
                        },
                    )
                }
            }
        },
    ) { padding ->
        Column(Modifier.fillMaxSize()) {
            AnimatedVisibility(visible = searchOpen) {
                LibrarySearchField(
                    query = searchQuery,
                    placeholder = stringResource(R.string.library_search_bookmarks),
                    onQueryChange = { searchQuery = it },
                    onClear = {
                        if (searchQuery.isNotEmpty()) searchQuery = "" else searchOpen = false
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 12.dp, end = 12.dp, top = padding.calculateTopPadding() + 4.dp, bottom = 4.dp),
                )
            }

            if (folders.isNotEmpty()) {
                val topChipPad = if (searchOpen) 2.dp else padding.calculateTopPadding() + 4.dp
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState())
                        .padding(start = 16.dp, end = 16.dp, top = topChipPad, bottom = 4.dp),
                ) {
                    FilterChip(
                        selected = selectedFolder == null,
                        onClick = { selectedFolder = null },
                        label = { Text(stringResource(R.string.bookmark_folder_all)) },
                    )
                    folders.forEach { folderName ->
                        FilterChip(
                            selected = selectedFolder == folderName,
                            onClick = { selectedFolder = if (selectedFolder == folderName) null else folderName },
                            leadingIcon = { Icon(Icons.Outlined.Folder, null, modifier = Modifier.size(16.dp)) },
                            label = { Text(folderName) },
                        )
                    }
                    if (bookmarks?.any { it.folder.isBlank() } == true) {
                        FilterChip(
                            selected = selectedFolder == "",
                            onClick = { selectedFolder = if (selectedFolder == "") null else "" },
                            label = { Text(stringResource(R.string.bookmark_folder_none)) },
                        )
                    }
                }
            }

            val contentTop = if (searchOpen || folders.isNotEmpty()) 4.dp else padding.calculateTopPadding() + 8.dp
            val list = filtered
            when {
                list == null -> Unit
                list.isEmpty() -> EmptyState(
                    text = stringResource(if (trimmedQuery.isNotEmpty() || selectedFolder != null) R.string.library_no_results else R.string.bookmarks_empty),
                    padding = PaddingValues(top = contentTop, bottom = padding.calculateBottomPadding()),
                )
                else -> LazyColumn(
                    contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = contentTop, bottom = padding.calculateBottomPadding() + 24.dp),
                    verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
                ) {
                    segmentedGroup(null, list, key = { it.id }) { bookmark, shapes ->
                        PageRow(
                            url = bookmark.url,
                            title = bookmark.title,
                            folderBadge = bookmark.folder.takeIf { it.isNotBlank() && selectedFolder == null },
                            shapes = shapes,
                            onOpen = onOpen,
                            onEdit = { editingBookmark = bookmark },
                            onDelete = { scope.launch { dao.deleteUrl(bookmark.url) } },
                            modifier = Modifier.animateItem(),
                        )
                    }
                }
            }
        }
    }

    editingBookmark?.let { target ->
        EditBookmarkDialog(
            bookmark = target,
            existingFolders = folders,
            onSave = { title, url, folder ->
                editingBookmark = null
                scope.launch { dao.update(target.id, title, url, folder) }
            },
            onDismiss = { editingBookmark = null },
        )
    }

    renamingFolder?.let { oldName ->
        var newName by remember(oldName) { mutableStateOf(oldName) }
        AlertDialog(
            onDismissRequest = { renamingFolder = null },
            title = { Text(stringResource(R.string.bookmark_folder_rename)) },
            text = {
                OutlinedTextField(
                    value = newName,
                    onValueChange = { newName = it.take(64) },
                    label = { Text(stringResource(R.string.bookmark_folder_label)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            },
            confirmButton = {
                TextButton(
                    enabled = newName.isNotBlank(),
                    onClick = {
                        val targetName = newName.trim()
                        renamingFolder = null
                        selectedFolder = targetName
                        scope.launch { dao.renameFolder(oldName, targetName) }
                    },
                ) {
                    Text(stringResource(R.string.save))
                }
            },
            dismissButton = {
                TextButton(onClick = { renamingFolder = null }) {
                    Text(stringResource(R.string.cancel))
                }
            },
        )
    }
}

@Composable
private fun LibrarySearchField(
    query: String,
    placeholder: String,
    onQueryChange: (String) -> Unit,
    onClear: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val glass = isLiquidGlassActive()
    val focusRequester = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.6f) else MaterialTheme.colorScheme.onSurfaceVariant

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    val fieldRow: @Composable () -> Unit = {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .padding(start = 16.dp, end = 6.dp),
        ) {
            Icon(Icons.Outlined.Search, contentDescription = null, tint = subColor, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(12.dp))
            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                if (query.isEmpty()) {
                    Text(placeholder, style = MaterialTheme.typography.bodyLarge, color = subColor, maxLines = 1)
                }
                BasicTextField(
                    value = query,
                    onValueChange = onQueryChange,
                    singleLine = true,
                    textStyle = MaterialTheme.typography.bodyLarge.copy(color = fgColor),
                    cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                    keyboardActions = KeyboardActions(onSearch = { keyboard?.hide() }),
                    modifier = Modifier
                        .fillMaxWidth()
                        .focusRequester(focusRequester),
                )
            }
            IconButton(onClick = onClear, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.clear_text), tint = subColor, modifier = Modifier.size(18.dp))
            }
        }
    }

    if (glass) {
        Box(modifier = modifier.liquidGlass(CircleShape)) { fieldRow() }
    } else {
        Surface(
            shape = CircleShape,
            color = MaterialTheme.colorScheme.surfaceContainerHigh,
            modifier = modifier,
        ) {
            fieldRow()
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun EditBookmarkDialog(
    bookmark: Bookmark,
    existingFolders: List<String> = emptyList(),
    onSave: (title: String, url: String, folder: String) -> Unit,
    onDismiss: () -> Unit,
) {
    var title by remember(bookmark.id) { mutableStateOf(bookmark.title) }
    var url by remember(bookmark.id) { mutableStateOf(bookmark.url) }
    var folder by remember(bookmark.id) { mutableStateOf(bookmark.folder) }
    val normalizedUrl = remember(url) {
        val trimmed = url.trim()
        if (trimmed.isNotEmpty() && !trimmed.contains("://")) "https://$trimmed" else trimmed
    }
    val valid = normalizedUrl.startsWith("https://", ignoreCase = true) ||
        normalizedUrl.startsWith("http://", ignoreCase = true)

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.edit_bookmark)) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text(stringResource(R.string.newtab_shortcut_name)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = url,
                    onValueChange = { url = it },
                    label = { Text(stringResource(R.string.newtab_shortcut_url)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = folder,
                    onValueChange = { folder = it.take(64) },
                    label = { Text(stringResource(R.string.bookmark_folder_label)) },
                    placeholder = { Text(stringResource(R.string.bookmark_folder_hint)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                if (existingFolders.isNotEmpty()) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        FilterChip(
                            selected = folder.isBlank(),
                            onClick = { folder = "" },
                            label = { Text(stringResource(R.string.bookmark_folder_none)) },
                        )
                        existingFolders.forEach { f ->
                            FilterChip(
                                selected = folder.trim() == f,
                                onClick = { folder = f },
                                label = { Text(f) },
                            )
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                enabled = valid,
                onClick = { onSave(title.trim().ifBlank { normalizedUrl }, normalizedUrl, folder.trim()) },
            ) {
                Text(stringResource(R.string.save))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.cancel))
            }
        },
    )
}

@Composable
private fun PageRow(
    url: String,
    title: String,
    shapes: androidx.compose.material3.ListItemShapes,
    onOpen: OpenUrl,
    folderBadge: String? = null,
    onEdit: (() -> Unit)? = null,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var menu by remember { mutableStateOf(false) }
    val host = InputResolver.host(url)
    SegmentedListItem(
        onClick = { onOpen(url, false, false) },
        onLongClick = { menu = true },
        shapes = shapes,
        modifier = modifier,
        leadingContent = { Monogram(host, Modifier.size(40.dp)) },
        supportingContent = {
            val display = InputResolver.displayUrl(url)
            val subtitle = if (!folderBadge.isNullOrBlank()) "$folderBadge · $display" else display
            Text(subtitle, maxLines = 1, overflow = TextOverflow.Ellipsis)
        },
        trailingContent = {
            Box {
                IconButton(onClick = { menu = true }) {
                    Icon(Icons.Outlined.MoreVert, contentDescription = stringResource(R.string.menu))
                }
                DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                    DropdownMenuItem(text = { Text(stringResource(R.string.open_in_new_tab)) }, onClick = { menu = false; onOpen(url, true, false) })
                    DropdownMenuItem(text = { Text(stringResource(R.string.open_in_private_tab)) }, onClick = { menu = false; onOpen(url, true, true) })
                    if (onEdit != null) {
                        DropdownMenuItem(
                            text = { Text(stringResource(R.string.edit_bookmark)) },
                            leadingIcon = { Icon(Icons.Outlined.Edit, null) },
                            onClick = { menu = false; onEdit() },
                        )
                    }
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.delete)) },
                        leadingIcon = { Icon(Icons.Outlined.Delete, null) },
                        onClick = { menu = false; onDelete() },
                    )
                }
            }
        },
    ) {
        Text(title.ifBlank { host }, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun DownloadsScreen(container: AppContainer, onBack: () -> Unit) {
    val downloads by remember { container.downloads.downloads }.collectAsState(null)
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    fun open(entry: DownloadEntry) {
        val uri = entry.contentUri?.let(Uri::parse) ?: return
        val intent = Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, entry.mimeType ?: "*/*")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            context.startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(context, R.string.no_app_to_open, Toast.LENGTH_SHORT).show()
        }
    }

    LibraryScaffold(title = stringResource(R.string.downloads), onBack = onBack) { padding ->
        val list = downloads
        when {
            list == null -> Unit
            list.isEmpty() -> EmptyState(stringResource(R.string.downloads_empty), padding)
            else -> LazyColumn(
                contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = padding.calculateTopPadding() + 8.dp, bottom = padding.calculateBottomPadding() + 24.dp),
                verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
            ) {
                segmentedGroup(null, list, key = { it.id }) { entry, shapes ->
                    SegmentedListItem(
                        onClick = { open(entry) },
                        enabled = entry.status == DownloadEntry.STATUS_DONE,
                        shapes = shapes,
                        modifier = Modifier.animateItem(),
                        leadingContent = {
                            when (entry.status) {
                                DownloadEntry.STATUS_RUNNING -> LoadingIndicator(Modifier.size(40.dp))
                                DownloadEntry.STATUS_FAILED -> Icon(Icons.Outlined.ErrorOutline, null, tint = MaterialTheme.colorScheme.error)
                                else -> Icon(Icons.Outlined.Description, null)
                            }
                        },
                        supportingContent = {
                            Text(
                                when (entry.status) {
                                    DownloadEntry.STATUS_RUNNING -> stringResource(R.string.download_running_status)
                                    DownloadEntry.STATUS_FAILED -> stringResource(R.string.download_failed_status)
                                    else -> Formatter.formatShortFileSize(context, entry.sizeBytes) + " · " +
                                        InputResolver.host(entry.url)
                                },
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        },
                        trailingContent = {
                            IconButton(onClick = { scope.launch { container.downloads.delete(entry) } }) {
                                Icon(Icons.Outlined.Delete, contentDescription = stringResource(R.string.delete))
                            }
                        },
                    ) {
                        Text(entry.fileName, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}

private fun startOfDay(offsetDays: Int): Long = Calendar.getInstance().apply {
    add(Calendar.DAY_OF_YEAR, offsetDays)
    set(Calendar.HOUR_OF_DAY, 0)
    set(Calendar.MINUTE, 0)
    set(Calendar.SECOND, 0)
    set(Calendar.MILLISECOND, 0)
}.timeInMillis
