package com.vastsea.hilal.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.Bangs
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.SearchEngines
import com.vastsea.hilal.ui.library.LibraryScaffold
import com.vastsea.hilal.ui.library.segmentedGroup

@Composable
fun SearchSettingsScreen(
    container: AppContainer,
    onBack: () -> Unit,
) {
    val repo = container.settings
    val settings by repo.settings.collectAsState()
    val allEngines = remember(settings.customSearchEngines) { SearchEngines.all }
    val customEngineNames = remember(settings.customSearchEngines) {
        settings.customSearchEngines.map { it.name.lowercase() }.toSet()
    }

    var editingEngine by remember { mutableStateOf<SearchEngine?>(null) }
    var creatingEngine by remember { mutableStateOf(false) }
    var editingBang by remember { mutableStateOf<Bang?>(null) }
    var creatingBang by remember { mutableStateOf(false) }

    val enginesTitle = stringResource(R.string.settings_search_engine)
    val customBangsTitle = stringResource(R.string.search_custom_bangs_header)
    val builtInBangsTitle = stringResource(R.string.search_builtin_bangs_header)

    LibraryScaffold(title = stringResource(R.string.search_settings_title), onBack = onBack) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(
                start = 12.dp,
                end = 12.dp,
                top = padding.calculateTopPadding(),
                bottom = padding.calculateBottomPadding() + 24.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
        ) {
            segmentedGroup(enginesTitle, allEngines, key = { "e:${it.name.lowercase()}" }) { engine, shapes ->
                val isSelected = settings.searchEngine.equals(engine.name, ignoreCase = true)
                val isCustom = engine.name.lowercase() in customEngineNames
                SegmentedListItem(
                    selected = isSelected,
                    onClick = { repo.update { it.copy(searchEngine = engine.name) } },
                    shapes = shapes,
                    leadingContent = { RadioButton(selected = isSelected, onClick = null) },
                    supportingContent = {
                        Text(
                            InputResolver.host(engine.searchUrl),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    },
                    trailingContent = if (isCustom) {
                        {
                            Row {
                                IconButton(onClick = { editingEngine = engine }) {
                                    Icon(Icons.Outlined.Edit, contentDescription = stringResource(R.string.search_edit_engine))
                                }
                                IconButton(
                                    onClick = {
                                        repo.update { cur ->
                                            val remaining = cur.customSearchEngines.filterNot {
                                                it.name.equals(engine.name, ignoreCase = true)
                                            }
                                            val fallbackSelected = if (
                                                cur.searchEngine.equals(engine.name, ignoreCase = true) &&
                                                engine.name.lowercase() !in SearchEngines.builtInNames
                                            ) {
                                                "DuckDuckGo"
                                            } else {
                                                cur.searchEngine
                                            }
                                            cur.copy(customSearchEngines = remaining, searchEngine = fallbackSelected)
                                        }
                                    },
                                ) {
                                    Icon(Icons.Outlined.Delete, contentDescription = stringResource(R.string.delete))
                                }
                            }
                        }
                    } else {
                        null
                    },
                ) {
                    Text(engine.name, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }

            item(key = "add_engine") {
                Spacer(Modifier.height(6.dp))
                SegmentedListItem(
                    onClick = { creatingEngine = true },
                    shapes = ListItemDefaults.segmentedShapes(0, 1),
                    leadingContent = { Icon(Icons.Outlined.Add, contentDescription = null) },
                ) {
                    Text(stringResource(R.string.search_add_engine))
                }
            }

            if (settings.customBangs.isNotEmpty()) {
                segmentedGroup(customBangsTitle, settings.customBangs, key = { "cb:${it.trigger}" }) { bang, shapes ->
                    SegmentedListItem(
                        onClick = { editingBang = bang },
                        shapes = shapes,
                        supportingContent = {
                            Text(
                                "!${bang.trigger} · ${InputResolver.host(bang.urlTemplate)}",
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        },
                        trailingContent = {
                            Row {
                                IconButton(onClick = { editingBang = bang }) {
                                    Icon(Icons.Outlined.Edit, contentDescription = stringResource(R.string.search_edit_bang))
                                }
                                IconButton(
                                    onClick = {
                                        repo.update { cur ->
                                            cur.copy(
                                                customBangs = cur.customBangs.filterNot {
                                                    it.trigger.equals(bang.trigger, ignoreCase = true)
                                                },
                                            )
                                        }
                                    },
                                ) {
                                    Icon(Icons.Outlined.Delete, contentDescription = stringResource(R.string.delete))
                                }
                            }
                        },
                    ) {
                        Text(bang.name, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            } else {
                item(key = "cb_header") {
                    Text(
                        customBangsTitle,
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.padding(start = 28.dp, top = 16.dp, bottom = 8.dp),
                    )
                }
            }

            item(key = "add_bang") {
                Spacer(Modifier.height(4.dp))
                SegmentedListItem(
                    onClick = { creatingBang = true },
                    shapes = ListItemDefaults.segmentedShapes(0, 1),
                    leadingContent = { Icon(Icons.Outlined.Add, contentDescription = null) },
                    supportingContent = { Text(stringResource(R.string.search_add_bang_summary)) },
                ) {
                    Text(stringResource(R.string.search_add_bang))
                }
            }

            segmentedGroup(builtInBangsTitle, Bangs.builtInList, key = { "bb:${it.trigger}" }) { bang, shapes ->
                SegmentedListItem(
                    onClick = {},
                    shapes = shapes,
                    supportingContent = { Text("!${bang.trigger} · ${InputResolver.host(bang.urlTemplate)}") },
                ) {
                    Text(bang.name)
                }
            }
        }
    }

    if (creatingEngine || editingEngine != null) {
        val target = editingEngine
        CustomEngineDialog(
            initial = target,
            onSave = { saved ->
                val previousName = target?.name
                creatingEngine = false
                editingEngine = null
                repo.update { cur ->
                    val withoutOld = cur.customSearchEngines.filterNot {
                        it.name.equals(saved.name, ignoreCase = true) ||
                            (previousName != null && it.name.equals(previousName, ignoreCase = true))
                    }
                    val nextSelected = if (previousName != null && cur.searchEngine.equals(previousName, ignoreCase = true)) {
                        saved.name
                    } else if (target == null) {
                        saved.name
                    } else {
                        cur.searchEngine
                    }
                    cur.copy(customSearchEngines = withoutOld + saved, searchEngine = nextSelected)
                }
            },
            onDismiss = {
                creatingEngine = false
                editingEngine = null
            },
        )
    }

    if (creatingBang || editingBang != null) {
        val target = editingBang
        CustomBangDialog(
            initial = target,
            onSave = { saved ->
                val previousTrigger = target?.trigger
                creatingBang = false
                editingBang = null
                repo.update { cur ->
                    val withoutOld = cur.customBangs.filterNot {
                        it.trigger.equals(saved.trigger, ignoreCase = true) ||
                            (previousTrigger != null && it.trigger.equals(previousTrigger, ignoreCase = true))
                    }
                    cur.copy(customBangs = withoutOld + saved)
                }
            },
            onDismiss = {
                creatingBang = false
                editingBang = null
            },
        )
    }
}

@Composable
private fun CustomEngineDialog(
    initial: SearchEngine?,
    onSave: (SearchEngine) -> Unit,
    onDismiss: () -> Unit,
) {
    var name by remember(initial) { mutableStateOf(initial?.name.orEmpty()) }
    var searchUrl by remember(initial) { mutableStateOf(initial?.searchUrl.orEmpty()) }
    var suggestUrl by remember(initial) { mutableStateOf(initial?.suggestUrl.orEmpty()) }

    val valid = name.trim().isNotEmpty() &&
        SearchEngines.isValidTemplate(searchUrl) &&
        (suggestUrl.isBlank() || SearchEngines.isValidTemplate(suggestUrl))

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(stringResource(if (initial == null) R.string.search_add_engine else R.string.search_edit_engine))
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(stringResource(R.string.newtab_shortcut_name)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = searchUrl,
                    onValueChange = { searchUrl = it },
                    label = { Text(stringResource(R.string.search_url_template_label)) },
                    placeholder = { Text("https://kagi.com/search?q=%s") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = suggestUrl,
                    onValueChange = { suggestUrl = it },
                    label = { Text(stringResource(R.string.search_suggest_url_label)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        },
        confirmButton = {
            TextButton(
                enabled = valid,
                onClick = {
                    onSave(
                        SearchEngine(
                            name = name.trim(),
                            searchUrl = searchUrl.trim(),
                            suggestUrl = suggestUrl.trim().takeIf { it.isNotEmpty() },
                        ),
                    )
                },
            ) {
                Text(stringResource(R.string.save))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        },
    )
}

@Composable
private fun CustomBangDialog(
    initial: Bang?,
    onSave: (Bang) -> Unit,
    onDismiss: () -> Unit,
) {
    var trigger by remember(initial) { mutableStateOf(initial?.trigger.orEmpty()) }
    var name by remember(initial) { mutableStateOf(initial?.name.orEmpty()) }
    var urlTemplate by remember(initial) { mutableStateOf(initial?.urlTemplate.orEmpty()) }

    val normalizedTrigger = Bangs.normalizeTrigger(trigger)
    val valid = normalizedTrigger != null && SearchEngines.isValidTemplate(urlTemplate)

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(stringResource(if (initial == null) R.string.search_add_bang else R.string.search_edit_bang))
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = trigger,
                    onValueChange = { trigger = it },
                    label = { Text(stringResource(R.string.search_bang_trigger_label)) },
                    placeholder = { Text("hn") },
                    prefix = { Text("!") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(stringResource(R.string.newtab_shortcut_name)) },
                    placeholder = { Text("Hacker News") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = urlTemplate,
                    onValueChange = { urlTemplate = it },
                    label = { Text(stringResource(R.string.search_url_template_label)) },
                    placeholder = { Text("https://hn.algolia.com/?q=%s") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        },
        confirmButton = {
            TextButton(
                enabled = valid,
                onClick = {
                    val cleanTrigger = normalizedTrigger ?: return@TextButton
                    onSave(
                        Bang(
                            trigger = cleanTrigger,
                            name = name.trim().ifEmpty { cleanTrigger },
                            urlTemplate = urlTemplate.trim(),
                        ),
                    )
                },
            ) {
                Text(stringResource(R.string.save))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        },
    )
}

