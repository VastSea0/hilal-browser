package com.vastsea.hilal.ui.browser

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Bookmark
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CollectionsBookmark
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.DeleteSweep
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.Fullscreen
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Keyboard
import androidx.compose.material.icons.outlined.NorthWest
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Public
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Style
import androidx.compose.material.icons.outlined.Tab
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material.icons.outlined.Workspaces
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.search.BrowserCommandId
import com.vastsea.hilal.search.CommandDescriptor
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.search.OpenTabSnapshot
import com.vastsea.hilal.search.SearchEngines
import com.vastsea.hilal.search.Suggestion
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.glass.liquidGlass
import kotlinx.coroutines.delay

/**
 * Full-screen omni-search and address entry ("Search Bar for Everything"):
 * URLs, web search, 25+ !bangs (with queryless home navigation), open tabs across workspaces,
 * workspace switching, bookmarks with folders, history, and browser commands.
 */
@Composable
fun AddressEditor(
    container: AppContainer,
    currentUrl: String,
    initialText: String?,
    isPrivate: Boolean,
    onSubmit: (url: String) -> Unit,
    onSelectTab: (tabId: String) -> Unit = {},
    onSwitchWorkspace: (workspaceId: String) -> Unit = {},
    onExecuteCommand: (BrowserCommandId) -> Unit = {},
    onDismiss: () -> Unit,
) {
    val settings by container.settings.settings.collectAsState()
    val tabs by container.tabs.tabs.collectAsState()
    val workspaces by container.tabs.workspaces.collectAsState()
    val activeWorkspaceId by container.tabs.activeWorkspaceId.collectAsState()
    val selectedTabId by container.tabs.selectedId.collectAsState()

    val engine = SearchEngines.byName(settings.searchEngine)
    val start = initialText ?: currentUrl
    var field by remember {
        mutableStateOf(TextFieldValue(start, selection = TextRange(if (initialText != null) start.length else 0, start.length)))
    }
    var suggestions by remember { mutableStateOf<List<Suggestion>>(emptyList()) }
    val focus = remember { FocusRequester() }
    val text = field.text
    val editingCurrent = text == currentUrl && text.isNotEmpty()
    val barAtTop = settings.addressBarPosition == AddressBarPosition.Top

    val commandCatalog = buildCommandCatalog()
    val openTabSnapshots = remember(tabs, workspaces) {
        val wsNames = workspaces.associate { it.id to it.name }
        tabs.map { t ->
            val st = t.current
            OpenTabSnapshot(
                id = t.id,
                title = st.title,
                url = st.url,
                workspaceId = st.workspaceId,
                workspaceName = wsNames[st.workspaceId].orEmpty(),
                isPrivate = st.isPrivate,
                lastAccessed = st.lastAccessed,
            )
        }
    }

    LaunchedEffect(Unit) { focus.requestFocus() }
    LaunchedEffect(text, engine, settings.searchSuggestions, openTabSnapshots, workspaces, activeWorkspaceId, isPrivate) {
        if (editingCurrent) {
            suggestions = container.suggestions.suggest(
                input = "",
                engine = engine,
                includeRemote = false,
                commands = commandCatalog,
                workspaces = workspaces,
                activeWorkspaceId = activeWorkspaceId,
                openTabs = openTabSnapshots,
                activeTabId = selectedTabId,
                isPrivate = isPrivate,
            )
            return@LaunchedEffect
        }
        if (text.isNotBlank()) delay(70)
        suggestions = container.suggestions.suggest(
            input = text,
            engine = engine,
            includeRemote = settings.searchSuggestions && !isPrivate,
            commands = commandCatalog,
            workspaces = workspaces,
            activeWorkspaceId = activeWorkspaceId,
            openTabs = openTabSnapshots,
            activeTabId = selectedTabId,
            isPrivate = isPrivate,
        )
    }

    fun submit(input: String) {
        val trimmed = input.trim()
        if (trimmed.isEmpty()) return
        onSubmit(InputResolver.resolve(trimmed, engine))
    }

    val glass = isLiquidGlassActive()

    val listBlock: @Composable (Modifier) -> Unit = { listModifier ->
        LazyColumn(
            reverseLayout = !barAtTop,
            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(
                if (glass) 8.dp else 2.dp,
                if (barAtTop) Alignment.Top else Alignment.Bottom,
            ),
            modifier = listModifier.fillMaxWidth(),
        ) {
            if (text.isNotBlank() && !editingCurrent && !text.trimStart().startsWith("!")) {
                item(key = "search") {
                    val address = InputResolver.looksLikeAddress(text.trim())
                    SuggestionRow(
                        icon = if (address) Icons.Outlined.Public else Icons.Outlined.Search,
                        title = text.trim(),
                        subtitle = if (address) null else stringResource(R.string.search_with, engine.name),
                        onClick = { submit(text) },
                    )
                }
            }
            items(suggestions, key = { it.key() }) { suggestion ->
                when (suggestion) {
                    is Suggestion.Command -> SuggestionRow(
                        icon = commandIcon(suggestion.id),
                        iconTint = MaterialTheme.colorScheme.primary,
                        title = suggestion.title,
                        subtitle = suggestion.subtitle,
                        badge = "CMD",
                        onClick = { onExecuteCommand(suggestion.id) },
                    )
                    is Suggestion.WorkspaceMatch -> SuggestionRow(
                        icon = suggestion.workspace.icon.vector,
                        iconTint = suggestion.workspace.color.color,
                        title = suggestion.workspace.name,
                        subtitle = stringResource(R.string.omni_switch_workspace, suggestion.tabCount),
                        onClick = { onSwitchWorkspace(suggestion.workspace.id) },
                    )
                    is Suggestion.OpenTabMatch -> SuggestionRow(
                        icon = Icons.Outlined.Tab,
                        iconTint = MaterialTheme.colorScheme.primary,
                        title = suggestion.title.ifBlank { InputResolver.displayUrl(suggestion.url) },
                        subtitle = buildString {
                            if (suggestion.workspaceName.isNotBlank()) {
                                append(stringResource(R.string.omni_switch_to_tab_in, suggestion.workspaceName))
                            } else {
                                append(stringResource(R.string.omni_switch_to_tab))
                            }
                            append(" · ")
                            append(InputResolver.displayUrl(suggestion.url))
                        },
                        onClick = { onSelectTab(suggestion.tabId) },
                    )
                    is Suggestion.Page -> SuggestionRow(
                        icon = if (suggestion.isBookmark) Icons.Outlined.Bookmark else Icons.Outlined.History,
                        title = suggestion.title.ifBlank { InputResolver.displayUrl(suggestion.url) },
                        subtitle = InputResolver.displayUrl(suggestion.url),
                        badge = suggestion.folder.takeIf { suggestion.isBookmark && it.isNotBlank() },
                        onClick = { onSubmit(suggestion.url) },
                    )
                    is Suggestion.Query -> SuggestionRow(
                        icon = Icons.Outlined.Search,
                        title = suggestion.text,
                        subtitle = null,
                        onClick = { submit(suggestion.text) },
                        onFill = { field = TextFieldValue(suggestion.text + " ", TextRange(suggestion.text.length + 1)) },
                    )
                    is Suggestion.BangHint -> {
                        val hasQuery = suggestion.queryTerms.isNotBlank()
                        val titleText = if (hasQuery) {
                            stringResource(R.string.bang_search_for, suggestion.bang.trigger, suggestion.bang.name, suggestion.queryTerms)
                        } else {
                            stringResource(R.string.bang_open_home, suggestion.bang.trigger, suggestion.bang.name)
                        }
                        SuggestionRow(
                            icon = Icons.Outlined.Bolt,
                            iconTint = MaterialTheme.colorScheme.primary,
                            title = titleText,
                            subtitle = if (hasQuery) null else InputResolver.displayUrl(suggestion.bang.homeUrl),
                            onClick = {
                                if (hasQuery) {
                                    submit("!${suggestion.bang.trigger} ${suggestion.queryTerms}")
                                } else {
                                    submit("!${suggestion.bang.trigger}")
                                }
                            },
                            onFill = {
                                val filled = "!${suggestion.bang.trigger} "
                                field = TextFieldValue(filled, TextRange(filled.length))
                            },
                        )
                    }
                }
            }
        }
    }

    val editorBody: @Composable () -> Unit = {
        Column(
            Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.statusBars.union(WindowInsets.navigationBars).union(WindowInsets.ime))
        ) {
            if (barAtTop) {
                InputField(
                    value = field,
                    onValueChange = { field = it },
                    onSubmit = { submit(field.text) },
                    onClear = { field = TextFieldValue("") },
                    onBack = onDismiss,
                    isPrivate = isPrivate,
                    focus = focus,
                )
                listBlock(Modifier.weight(1f))
            } else {
                listBlock(Modifier.weight(1f))
                InputField(
                    value = field,
                    onValueChange = { field = it },
                    onSubmit = { submit(field.text) },
                    onClear = { field = TextFieldValue("") },
                    onBack = onDismiss,
                    isPrivate = isPrivate,
                    focus = focus,
                )
            }
        }
    }

    if (glass) {
        Box(
            Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background.copy(alpha = 0.76f))
        ) {
            editorBody()
        }
    } else {
        Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, modifier = Modifier.fillMaxSize()) {
            editorBody()
        }
    }
}

private fun Suggestion.key(): String = when (this) {
    is Suggestion.Command -> "cmd:${id.name}"
    is Suggestion.WorkspaceMatch -> "ws:${workspace.id}"
    is Suggestion.OpenTabMatch -> "tab:$tabId"
    is Suggestion.Page -> "p:$url"
    is Suggestion.Query -> "q:$text"
    is Suggestion.BangHint -> "b:${bang.trigger}:$queryTerms"
}

@Composable
private fun buildCommandCatalog(): List<CommandDescriptor> = listOf(
    CommandDescriptor(BrowserCommandId.BoostSite, stringResource(R.string.boost_menu_label), stringResource(R.string.cmd_boost_desc), listOf("boost", "zap", "focus", "css", "font")),
    CommandDescriptor(BrowserCommandId.CommunityBoosts, stringResource(R.string.boost_community_button), stringResource(R.string.cmd_community_boosts_desc), listOf("gallery", "community", "boosts", "preset")),
    CommandDescriptor(BrowserCommandId.ColorPanel, stringResource(R.string.color_panel_menu_label), stringResource(R.string.cmd_color_panel_desc), listOf("color", "theme", "accent", "palette", "renk")),
    CommandDescriptor(BrowserCommandId.ToggleSplitView, stringResource(R.string.split_view_open), stringResource(R.string.cmd_split_desc), listOf("split", "dual", "pane", "bol")),
    CommandDescriptor(BrowserCommandId.ToggleCompactMode, stringResource(R.string.compact_mode_label), stringResource(R.string.cmd_compact_desc), listOf("compact", "immersive", "hide", "kompakt")),
    CommandDescriptor(BrowserCommandId.NewTab, stringResource(R.string.new_tab), stringResource(R.string.cmd_new_tab_desc), listOf("new tab", "sekme")),
    CommandDescriptor(BrowserCommandId.NewPrivateTab, stringResource(R.string.new_private_tab), stringResource(R.string.cmd_new_private_desc), listOf("private", "incognito", "gizli")),
    CommandDescriptor(BrowserCommandId.NewWorkspace, stringResource(R.string.workspace_new), stringResource(R.string.cmd_workspace_desc), listOf("workspace", "space", "calisma")),
    CommandDescriptor(BrowserCommandId.OpenBookmarks, stringResource(R.string.bookmarks), stringResource(R.string.cmd_bookmarks_desc), listOf("bookmarks", "yer imleri")),
    CommandDescriptor(BrowserCommandId.OpenHistory, stringResource(R.string.history), stringResource(R.string.cmd_history_desc), listOf("history", "gecmis")),
    CommandDescriptor(BrowserCommandId.OpenDownloads, stringResource(R.string.downloads), stringResource(R.string.cmd_downloads_desc), listOf("downloads", "indirilenler")),
    CommandDescriptor(BrowserCommandId.OpenAddons, stringResource(R.string.addons), stringResource(R.string.cmd_addons_desc), listOf("addons", "extensions", "ublock", "eklentiler")),
    CommandDescriptor(BrowserCommandId.OpenSettings, stringResource(R.string.settings), stringResource(R.string.cmd_settings_desc), listOf("settings", "preferences", "privacy", "ayarlar")),
    CommandDescriptor(BrowserCommandId.ClearBrowsingData, stringResource(R.string.settings_clear_data), stringResource(R.string.cmd_clear_data_desc), listOf("clear", "cookies", "cache", "temizle")),
    CommandDescriptor(BrowserCommandId.ToggleDarkTheme, stringResource(R.string.settings_theme), stringResource(R.string.cmd_theme_desc), listOf("dark", "light", "mode", "koyu")),
    CommandDescriptor(BrowserCommandId.ToggleUiStyle, stringResource(R.string.settings_ui_style), stringResource(R.string.cmd_ui_style_desc), listOf("liquid glass", "material", "style")),
    CommandDescriptor(BrowserCommandId.KeyboardShortcuts, stringResource(R.string.shortcuts_title), stringResource(R.string.cmd_shortcuts_desc), listOf("shortcuts", "hotkeys", "keyboard", "kisayol")),
    CommandDescriptor(BrowserCommandId.OpenWelcome, stringResource(R.string.welcome_reopen), stringResource(R.string.cmd_welcome_desc), listOf("welcome", "onboarding", "tour", "setup")),
)

private fun commandIcon(id: BrowserCommandId): ImageVector = when (id) {
    BrowserCommandId.NewTab -> Icons.Outlined.Tab
    BrowserCommandId.NewPrivateTab -> Icons.Outlined.VisibilityOff
    BrowserCommandId.BoostSite -> Icons.Outlined.AutoFixHigh
    BrowserCommandId.CommunityBoosts -> Icons.Outlined.Explore
    BrowserCommandId.ColorPanel -> Icons.Outlined.Palette
    BrowserCommandId.ToggleSplitView -> Icons.Outlined.VerticalSplit
    BrowserCommandId.ToggleCompactMode -> Icons.Outlined.Fullscreen
    BrowserCommandId.NewWorkspace -> Icons.Outlined.Workspaces
    BrowserCommandId.ClearBrowsingData -> Icons.Outlined.DeleteSweep
    BrowserCommandId.OpenBookmarks -> Icons.Outlined.CollectionsBookmark
    BrowserCommandId.OpenHistory -> Icons.Outlined.History
    BrowserCommandId.OpenDownloads -> Icons.Outlined.Download
    BrowserCommandId.OpenAddons -> Icons.Outlined.Extension
    BrowserCommandId.OpenSettings -> Icons.Outlined.Settings
    BrowserCommandId.ToggleDarkTheme -> Icons.Outlined.DarkMode
    BrowserCommandId.ToggleUiStyle -> Icons.Outlined.Style
    BrowserCommandId.KeyboardShortcuts -> Icons.Outlined.Keyboard
    BrowserCommandId.OpenWelcome -> Icons.Outlined.Explore
}

@Composable
private fun InputField(
    value: TextFieldValue,
    onValueChange: (TextFieldValue) -> Unit,
    onSubmit: () -> Unit,
    onClear: () -> Unit,
    onBack: () -> Unit,
    isPrivate: Boolean,
    focus: FocusRequester,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val hintColor = if (glass) glassContentColor().copy(alpha = 0.65f) else MaterialTheme.colorScheme.onSurfaceVariant

    val rowContent: @Composable () -> Unit = {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 4.dp)) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = stringResource(R.string.close), tint = fgColor)
            }
            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                if (value.text.isEmpty()) {
                    Text(
                        stringResource(R.string.address_placeholder),
                        style = MaterialTheme.typography.bodyLarge,
                        color = hintColor,
                    )
                }
                BasicTextField(
                    value = value,
                    onValueChange = onValueChange,
                    singleLine = true,
                    textStyle = MaterialTheme.typography.bodyLarge.copy(color = fgColor),
                    cursorBrush = SolidColor(if (glass) fgColor else MaterialTheme.colorScheme.primary),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Uri,
                        imeAction = ImeAction.Go,
                        autoCorrectEnabled = false,
                    ),
                    keyboardActions = KeyboardActions(onGo = { onSubmit() }),
                    modifier = Modifier.fillMaxWidth().focusRequester(focus),
                )
            }
            if (value.text.isNotEmpty()) {
                IconButton(onClick = onClear) {
                    Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.clear_text), tint = fgColor)
                }
            }
        }
    }

    if (glass) {
        val privateTint = if (isPrivate) MaterialTheme.colorScheme.tertiary.copy(alpha = 0.22f) else null
        Box(
            contentAlignment = Alignment.CenterStart,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = BarSidePadding, vertical = BarVerticalPadding)
                .height(BarHeight)
                .liquidGlass(CircleShape, surfaceTint = privateTint),
        ) {
            CompositionLocalProvider(LocalContentColor provides fgColor) {
                rowContent()
            }
        }
    } else {
        Surface(
            shape = CircleShape,
            color = if (isPrivate) MaterialTheme.colorScheme.tertiaryContainer else MaterialTheme.colorScheme.surfaceContainerHighest,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = BarSidePadding, vertical = BarVerticalPadding)
                .height(BarHeight),
        ) {
            rowContent()
        }
    }
}

@Composable
private fun SuggestionRow(
    icon: ImageVector,
    title: String,
    subtitle: String?,
    onClick: () -> Unit,
    iconTint: Color? = null,
    badge: String? = null,
    onFill: (() -> Unit)? = null,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant
    val rowModifier = if (glass) {
        Modifier
            .fillMaxWidth()
            .lightweightLiquidGlass(
                shape = RoundedCornerShape(20.dp),
                fallbackColor = MaterialTheme.colorScheme.surfaceContainerHigh,
            )
            .clickable(onClick = onClick)
            .padding(start = 16.dp, end = 4.dp, top = 10.dp, bottom = 10.dp)
            .animateContentSize(MaterialTheme.motionScheme.fastSpatialSpec())
    } else {
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(start = 16.dp, end = 4.dp, top = 10.dp, bottom = 10.dp)
            .animateContentSize(MaterialTheme.motionScheme.fastSpatialSpec())
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = rowModifier,
    ) {
        Icon(icon, contentDescription = null, tint = iconTint ?: subColor, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, color = fgColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (subtitle != null) {
                Text(
                    subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = subColor,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        if (!badge.isNullOrBlank()) {
            Surface(
                shape = CircleShape,
                color = MaterialTheme.colorScheme.secondaryContainer,
                modifier = Modifier.padding(end = 6.dp),
            ) {
                Text(
                    text = badge,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSecondaryContainer,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                )
            }
        }
        if (onFill != null) {
            IconButton(onClick = onFill) {
                Icon(Icons.Outlined.NorthWest, contentDescription = stringResource(R.string.fill_in), tint = fgColor)
            }
        } else {
            Spacer(Modifier.width(12.dp))
        }
    }
}
