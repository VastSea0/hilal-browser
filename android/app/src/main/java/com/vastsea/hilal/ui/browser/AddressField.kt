package com.vastsea.hilal.ui.browser

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.text.input.setTextAndPlaceCursorAtEnd
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Keyboard
import androidx.compose.material.icons.outlined.NorthWest
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Tab
import androidx.compose.material.icons.outlined.UnfoldLess
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material.icons.outlined.Workspaces
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.search.Suggestion
import com.vastsea.hilal.search.addressFrom
import com.vastsea.hilal.search.displayUrl
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Editor
import com.vastsea.hilal.ui.Panel
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.PlainField
import com.vastsea.hilal.ui.components.rowColor
import com.vastsea.hilal.ui.components.screenBackground
import kotlinx.coroutines.delay

/** A step that can be taken by typing its name into the address bar. */
private enum class Command(val title: Int, val icon: ImageVector, val run: AppState.() -> Unit) {
    Boost(R.string.boost, Icons.Outlined.AutoFixHigh, { panel = Panel.Boost }),
    Colors(R.string.colors_title, Icons.Outlined.Palette, { panel = Panel.Colors }),
    SplitView(R.string.split_view, Icons.Outlined.VerticalSplit, { toggleSplitView() }),
    NewPrivateTab(R.string.new_private_tab, Icons.Outlined.VisibilityOff, { newTab(isPrivate = true) }),
    NewTab(R.string.new_tab, Icons.Outlined.Add, { newTab() }),
    NewWorkspace(R.string.workspace_new, Icons.Outlined.Workspaces, { editor = Editor.ForWorkspace(null) }),
    CompactMode(R.string.compact_mode, Icons.Outlined.UnfoldLess, { toggleCompactMode() }),
    Bookmarks(R.string.bookmarks, Icons.Outlined.BookmarkBorder, { open(Screen.Bookmarks) }),
    History(R.string.history, Icons.Outlined.History, { open(Screen.History) }),
    Downloads(R.string.downloads, Icons.Outlined.Download, { open(Screen.Downloads) }),
    Addons(R.string.addons, Icons.Outlined.Extension, { open(Screen.Addons) }),
    Settings(R.string.settings, Icons.Outlined.Settings, { open(Screen.Settings) }),
    Shortcuts(R.string.shortcuts, Icons.Outlined.Keyboard, { open(Screen.Shortcuts) }),
}

/** The first ones, or those whose name has a word for every typed word. */
@Composable
private fun commandsFor(typed: String, tab: Tab): List<Command> {
    val resources = LocalResources.current
    return remember(typed, tab, resources) {
        val words = typed.lowercase().split(' ')
        val possible = Command.entries.filter { it != Command.Boost || tab.isWebsite }
        when {
            typed.isEmpty() -> possible.take(4)
            typed.length < 2 -> emptyList()
            else -> possible.filter { command ->
                val names = resources.getString(command.title).lowercase().split(' ')
                words.all { word -> names.any { it.startsWith(word) } }
            }.take(3)
        }
    }
}

/** Takes an address, a search, a bang or a command, and offers what fits while the user types. */
@Composable
fun AddressField(app: AppState, tab: Tab) {
    val isTop = app.hilal.settings.addressBarPosition == AddressBarPosition.Top
    val address = remember { if (tab.isBlank) "" else tab.url }
    val field = rememberTextFieldState(address, TextRange(0, address.length))
    val focus = remember { FocusRequester() }
    val title = stringResource(R.string.address_hint)
    BackHandler(onBack = app::closePanel)
    LaunchedEffect(focus) { focus.requestFocus() }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        // With a title, screen readers do not find what is below, just as fingers do not.
        modifier = Modifier.fillMaxSize().semantics { paneTitle = title }.pointerInput(Unit) {}.screenBackground().safeDrawingPadding(),
    ) {
        val bar = @Composable {
            Field(app, field, Modifier.widthIn(max = 640.dp).padding(horizontal = 12.dp, vertical = 8.dp).focusRequester(focus))
        }
        if (isTop) bar()
        Choices(app, tab, field, typed = if (field.text.toString() == address) "" else field.text.trim().toString(), isTop, Modifier.weight(1f).widthIn(max = 640.dp))
        if (!isTop) bar()
    }
}

@Composable
private fun Field(app: AppState, field: TextFieldState, modifier: Modifier) = Surface(modifier, CircleShape, rowColor) {
    Row(Modifier.height(BAR_HEIGHT).padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        IconButton(app::closePanel) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, stringResource(R.string.back)) }
        PlainField(
            field,
            stringResource(R.string.address_hint),
            Modifier.weight(1f),
            KeyboardOptions(autoCorrectEnabled = false, keyboardType = KeyboardType.Uri, imeAction = ImeAction.Go),
            onSubmit = { if (field.text.isBlank()) app.closePanel() else app.open(app.hilal.search.resolve(field.text.toString())) },
        )
        if (field.text.isNotEmpty()) {
            IconButton(field::clearText) { Icon(Icons.Outlined.Close, stringResource(R.string.clear)) }
        }
    }
}

/** A row of the list. With [fill] a button puts that into the field instead. */
private class Choice(
    val title: String,
    val icon: ImageVector,
    val summary: String? = null,
    val fill: String? = null,
    val run: () -> Unit,
)

/** The best choice is next to the field. */
@Composable
private fun Choices(app: AppState, tab: Tab, field: TextFieldState, typed: String, isTop: Boolean, modifier: Modifier) {
    val choices = choicesFor(app, tab, typed)
    LazyColumn(
        modifier,
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
        reverseLayout = !isTop,
        verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap, if (isTop) Alignment.Top else Alignment.Bottom),
    ) {
        itemsIndexed(choices) { index, choice ->
            ListRow(
                choice.title,
                summary = choice.summary,
                icon = choice.icon,
                trailing = choice.fill?.let { text ->
                    {
                        IconButton({ field.setTextAndPlaceCursorAtEnd("$text ") }) {
                            Icon(Icons.Outlined.NorthWest, stringResource(R.string.address_fill_in, text))
                        }
                    }
                },
                isSingleLine = true,
                shapes = ListItemDefaults.segmentedShapes(if (isTop) index else choices.lastIndex - index, choices.size),
                onClick = choice.run,
            )
        }
    }
}

@Composable
private fun choicesFor(app: AppState, tab: Tab, typed: String): List<Choice> {
    val hilal = app.hilal
    val suggestions by produceState(emptyList<Suggestion>(), typed) {
        delay(70)
        value = hilal.suggestions.local(typed, tab.isPrivate)
        val asksEngine = hilal.settings.searchSuggestions && !tab.isPrivate && value.none { it is Suggestion.UseBang }
        if (typed.isNotEmpty() && asksEngine) value += hilal.suggestions.queries(typed)
    }
    return buildList {
        if (typed.isNotEmpty() && !typed.startsWith("!")) {
            val address = addressFrom(typed)
            if (address != null) add(Choice(displayUrl(address), Icons.AutoMirrored.Outlined.ArrowForward) { app.open(address) })
            else add(Choice(typed, Icons.Outlined.Search, hilal.search.engine.name) { app.open(hilal.search.resolve(typed)) })
        }
        for (command in commandsFor(typed, tab)) add(
            Choice(stringResource(command.title), command.icon) {
                app.closePanel()
                command.run(app)
            },
        )
        for (suggestion in suggestions) add(suggestion.toChoice(app))
    }
}

@Composable
private fun Suggestion.toChoice(app: AppState): Choice = when (this) {
    is Suggestion.OpenTab -> Choice(
        tab.label,
        Icons.Outlined.Tab,
        workspace?.let { stringResource(R.string.address_switch_tab_in, it.name) } ?: stringResource(R.string.address_switch_tab),
    ) {
        app.closePanel()
        app.hilal.tabs.select(tab)
    }
    is Suggestion.SwitchTo -> Choice(workspace.name, workspace.icon.picture, stringResource(R.string.address_switch_workspace)) {
        app.closePanel()
        app.hilal.tabs.switchTo(workspace)
    }
    is Suggestion.Page -> Choice(
        title.ifBlank { displayUrl(url) },
        if (isBookmark) Icons.Outlined.BookmarkBorder else Icons.Outlined.History,
        displayUrl(url),
    ) { app.open(url) }
    is Suggestion.Query -> Choice(text, Icons.Outlined.Search, fill = text) { app.open(app.hilal.search.resolve(text)) }
    is Suggestion.UseBang -> Choice(
        if (match.terms.isEmpty()) match.bang.name else match.terms,
        Icons.Outlined.Search,
        if (match.terms.isEmpty()) "!${match.trigger}" else match.bang.name,
        fill = if (match.terms.isEmpty()) "!${match.trigger}" else null,
    ) { app.open(match.url) }
}
