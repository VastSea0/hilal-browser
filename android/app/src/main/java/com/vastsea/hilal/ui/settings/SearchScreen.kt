package com.vastsea.hilal.ui.settings

import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.search.BANGS
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.search.isSearchTemplate
import com.vastsea.hilal.search.ownBang
import com.vastsea.hilal.search.triggerFrom
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.OptionRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.group

/** What the editor on the screen changes; without an [old] one it makes a new one. */
private class Editing<T>(val old: T?)

@Composable
fun SearchScreen(hilal: HilalApplication, onBack: () -> Unit) {
    val settings = hilal.settings
    val search = hilal.search
    var engine by remember { mutableStateOf<Editing<SearchEngine>?>(null) }
    var bang by remember { mutableStateOf<Editing<Bang>?>(null) }

    ListScreen(stringResource(R.string.search_title), onBack) {
        group({ stringResource(R.string.search_engine) }) {
            for (item in search.engines) OptionRow(
                item.name,
                selected = item == search.engine,
                summary = hostOf(item.searchUrl),
                trailing = if (item !in settings.ownEngines) null else {
                    { EditMenu({ engine = Editing(item) }, { settings.ownEngines -= item }) }
                },
            ) { settings.searchEngine = item.name }
            ListRow(stringResource(R.string.search_add_engine), icon = Icons.Outlined.Add) { engine = Editing(null) }
        }
        group({ stringResource(R.string.search_own_bangs) }) {
            for (item in settings.ownBangs) BangRow(item) { EditMenu({ bang = Editing(item) }, { settings.ownBangs -= item }) }
            ListRow(
                stringResource(R.string.search_add_bang),
                summary = stringResource(R.string.search_add_bang_summary),
                icon = Icons.Outlined.Add,
            ) { bang = Editing(null) }
        }
        bangs()
    }

    engine?.let { editing ->
        EngineEditor(editing.old) {
            engine = null
            if (it != null) search.save(it, editing.old)
        }
    }
    bang?.let { editing ->
        BangEditor(editing.old) {
            bang = null
            if (it != null) search.save(it, editing.old)
        }
    }
}

private fun LazyListScope.bangs() = group({ stringResource(R.string.search_bangs) }) { for (bang in BANGS) BangRow(bang) }

@Composable
private fun BangRow(bang: Bang, trailing: (@Composable () -> Unit)? = null) =
    ListRow(bang.name, summary = bang.triggers.joinToString(", ") { "!$it" }, trailing = trailing)

@Composable
private fun EditMenu(onEdit: () -> Unit, onDelete: () -> Unit) = MenuButton {
    Item(stringResource(R.string.edit), Icons.Outlined.Edit, onClick = onEdit)
    Item(stringResource(R.string.delete), Icons.Outlined.Delete, onClick = onDelete)
}

@Composable
private fun EngineEditor(old: SearchEngine?, onDone: (SearchEngine?) -> Unit) {
    var name by remember { mutableStateOf(old?.name.orEmpty()) }
    var searchUrl by remember { mutableStateOf(old?.searchUrl.orEmpty()) }
    var suggestUrl by remember { mutableStateOf(old?.suggestUrl.orEmpty()) }
    Question(
        title = stringResource(if (old == null) R.string.search_add_engine else R.string.search_edit_engine),
        action = stringResource(R.string.save),
        isComplete = name.isNotBlank() && isSearchTemplate(searchUrl.trim()) && (suggestUrl.isBlank() || isSearchTemplate(suggestUrl.trim())),
        onAnswer = { save -> onDone(if (save) SearchEngine(name.trim(), searchUrl.trim(), suggestUrl.trim().ifEmpty { null }) else null) },
    ) {
        LabeledField(name, stringResource(R.string.name)) { name = it }
        LabeledField(searchUrl, stringResource(R.string.search_url), placeholder = "https://kagi.com/search?q=%s") { searchUrl = it }
        LabeledField(suggestUrl, stringResource(R.string.search_suggest_url)) { suggestUrl = it }
    }
}

@Composable
private fun BangEditor(old: Bang?, onDone: (Bang?) -> Unit) {
    var typedTrigger by remember { mutableStateOf(old?.triggers?.first().orEmpty()) }
    var name by remember { mutableStateOf(old?.name.orEmpty()) }
    var url by remember { mutableStateOf(old?.searchUrl.orEmpty()) }
    val trigger = triggerFrom(typedTrigger)
    Question(
        title = stringResource(if (old == null) R.string.search_add_bang else R.string.search_edit_bang),
        action = stringResource(R.string.save),
        isComplete = trigger != null && isSearchTemplate(url.trim()),
        onAnswer = { save -> onDone(if (save && trigger != null) ownBang(trigger, name.trim().ifEmpty { trigger }, url.trim()) else null) },
    ) {
        LabeledField(typedTrigger, stringResource(R.string.search_bang_word), placeholder = "hn", prefix = "!") { typedTrigger = it }
        LabeledField(name, stringResource(R.string.name), placeholder = "Hacker News") { name = it }
        LabeledField(url, stringResource(R.string.search_url), placeholder = "https://hn.algolia.com/?q=%s") { url = it }
    }
}
