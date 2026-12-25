package com.vastsea.hilal.ui.browser

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animate
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.border
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.AnchoredDraggableState
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.anchoredDraggable
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Undo
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.LockOpen
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearWavyProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Security
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.gecko.await
import com.vastsea.hilal.live.LiveExtension
import com.vastsea.hilal.live.Picking
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Panel
import com.vastsea.hilal.ui.components.Floating
import com.vastsea.hilal.ui.components.PlainField
import com.vastsea.hilal.ui.theme.LocalHaptics
import kotlin.math.abs
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoSession

val BAR_HEIGHT = 56.dp

/** The height of a bar with the space around it. */
val BAR_SPACE = BAR_HEIGHT + 16.dp

private val PULL_DISTANCE = 64.dp

/** Which tab comes on the screen when the page is let go. */
enum class Step(val by: Int) { Previous(-1), Stay(0), Next(1) }

/** How far a finger on the address bar has moved the page. */
@Stable
class PageDrag {
    /** To another tab. */
    val sideways = AnchoredDraggableState(Step.Stay)

    /** Away from the bar, to the list of all tabs. This is 1 when it opens. */
    var pull by mutableFloatStateOf(0f)
}

/** The address of the page and the buttons beside it. */
@Composable
fun AddressBar(app: AppState, drag: PageDrag, showsWorkspace: Boolean, modifier: Modifier = Modifier) {
    val tab = app.hilal.tabs.active ?: return
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier.padding(horizontal = 12.dp, vertical = 8.dp),
    ) {
        if (showsWorkspace && app.showsWorkspaces && !tab.isPrivate) {
            Box {
                var isMenuOpen by remember { mutableStateOf(false) }
                val workspace = app.hilal.tabs.workspace
                BarButton({ isMenuOpen = true }) { Icon(workspace.icon.picture, workspace.name, tint = Color(workspace.color.argb)) }
                WorkspaceMenu(app, isMenuOpen) { isMenuOpen = false }
            }
        }
        Floating(
            Modifier.weight(1f).height(BAR_HEIGHT),
            color = with(MaterialTheme.colorScheme) { if (tab.isPrivate) tertiaryContainer else surfaceContainerHigh },
        ) { Address(app, tab, drag) }
        BarButton(app::showOverview) { TabCount(app.hilal.tabs.siblings.size) }
        BarButton({ app.panel = Panel.Menu }) { Icon(Icons.Outlined.MoreVert, stringResource(R.string.menu)) }
    }
}

@Composable
private fun BarButton(onClick: () -> Unit, content: @Composable () -> Unit) = Floating { IconButton(onClick, content = content) }

@Composable
private fun TabCount(count: Int) {
    val label = stringResource(R.string.tab_count, count)
    Box(
        Modifier.size(24.dp).border(2.dp, LocalContentColor.current, RoundedCornerShape(7.dp)).semantics { contentDescription = label },
        Alignment.Center,
    ) { Text(if (count > 99) "99+" else "$count", style = MaterialTheme.typography.labelSmallEmphasized) }
}

@Composable
private fun Address(app: AppState, tab: Tab, drag: PageDrag) {
    val haptics = LocalHaptics.current
    Box(
        Modifier
            .fillMaxSize()
            .combinedClickable(
                onClickLabel = stringResource(R.string.address_edit),
                onLongClickLabel = stringResource(R.string.address_menu),
                onLongClick = {
                    haptics.longPress()
                    app.panel = Panel.AddressMenu
                },
            ) { app.panel = Panel.Address }
            .movesPage(app, drag),
    ) {
        Row(
            Modifier.fillMaxSize().padding(start = 4.dp, end = 16.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton({ app.panel = Panel.SiteInfo }, enabled = tab.isWebsite) {
                Icon(
                    when {
                        tab.isBlank -> Icons.Outlined.Search
                        tab.security == Security.Secure -> Icons.Outlined.Lock
                        tab.security == Security.Insecure -> Icons.Outlined.LockOpen
                        else -> Icons.Outlined.Info
                    },
                    contentDescription = stringResource(R.string.site_info),
                    tint = if (tab.security == Security.Insecure) MaterialTheme.colorScheme.error else LocalContentColor.current,
                )
            }
            val host = hostOf(tab.url)
            Text(
                if (tab.isBlank) stringResource(R.string.address_hint) else host.ifEmpty { tab.url },
                maxLines = 1,
                // The end of a name says whose site it is.
                overflow = if (host.isEmpty()) TextOverflow.Ellipsis else TextOverflow.StartEllipsis,
                modifier = Modifier.weight(1f, fill = false),
            )
        }
        LoadingLine(tab)
    }
}

@Composable
private fun BoxScope.LoadingLine(tab: Tab) = AnimatedVisibility(
    tab.isLoading,
    Modifier.align(Alignment.BottomCenter).padding(horizontal = 28.dp, vertical = 4.dp),
    enter = fadeIn(),
    exit = fadeOut(),
) { LinearWavyProgressIndicator({ tab.progress / 100f }, Modifier.fillMaxWidth()) }

@Composable
private fun Modifier.movesPage(app: AppState, drag: PageDrag): Modifier {
    val haptics = LocalHaptics.current
    val distance = with(LocalDensity.current) { PULL_DISTANCE.toPx() }
    val away = if (app.hilal.settings.addressBarPosition == AddressBarPosition.Top) 1 else -1

    LaunchedEffect(drag) {
        snapshotFlow { drag.sideways.targetValue }.collect {
            if (it == Step.Stay) return@collect
            haptics.threshold()
            app.takePictures()
        }
    }
    return anchoredDraggable(drag.sideways, Orientation.Horizontal, enabled = app.hilal.tabs.second == null).draggable(
        rememberDraggableState { delta ->
            val pull = (drag.pull + delta * away / distance).coerceIn(0f, 1.5f)
            if (drag.pull < 1f && pull >= 1f) haptics.threshold()
            drag.pull = pull
        },
        Orientation.Vertical,
        onDragStarted = { app.takePictures() },
        onDragStopped = { velocity ->
            if (drag.pull >= 1f || velocity * away > distance * 15) app.panel = Panel.Overview
            animate(drag.pull, 0f) { value, _ -> drag.pull = value }
        },
    )
}

/** Something else in the place of the address bar. */
@Composable
private fun ToolBar(modifier: Modifier, onBack: () -> Unit, content: @Composable RowScope.() -> Unit) {
    BackHandler(onBack = onBack)
    Floating(modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 8.dp).height(BAR_HEIGHT)) {
        Row(Modifier.fillMaxSize().padding(start = 20.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically, content = content)
    }
}

/** Finds text in the page. */
@Composable
fun FindBar(session: GeckoSession, onClose: () -> Unit, modifier: Modifier = Modifier) = ToolBar(modifier, onClose) {
    val field = rememberTextFieldState()
    val focus = remember { FocusRequester() }
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<GeckoSession.FinderResult?>(null) }
    val hasResult = (result?.total ?: 0) > 0

    suspend fun find(flags: Int = 0) {
        result = session.finder.find(field.text.toString(), flags).await()
    }
    LaunchedEffect(session) {
        session.finder.displayFlags = GeckoSession.FINDER_DISPLAY_HIGHLIGHT_ALL
        focus.requestFocus()
        try {
            snapshotFlow { field.text }.collect {
                if (it.isNotEmpty()) return@collect find()
                session.finder.clear()
                result = null
            }
        } finally {
            session.finder.clear()
        }
    }

    PlainField(
        field,
        stringResource(R.string.find_in_page),
        Modifier.weight(1f).focusRequester(focus),
        KeyboardOptions(imeAction = ImeAction.Search),
        onSubmit = { if (hasResult) scope.launch { find() } },
    )
    result?.let {
        Text(
            stringResource(R.string.find_count, it.current, it.total),
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = 8.dp),
        )
    }
    IconButton({ scope.launch { find(GeckoSession.FINDER_FIND_BACKWARDS) } }, enabled = hasResult) {
        Icon(Icons.Outlined.KeyboardArrowUp, stringResource(R.string.find_previous))
    }
    IconButton({ scope.launch { find() } }, enabled = hasResult) {
        Icon(Icons.Outlined.KeyboardArrowDown, stringResource(R.string.find_next))
    }
    IconButton(onClose) { Icon(Icons.Outlined.Close, stringResource(R.string.close)) }
}

/** Tells what a tap on the page does while the user picks elements of it for a Boost. */
@Composable
fun PickBar(extension: LiveExtension, picking: Picking, modifier: Modifier = Modifier) = ToolBar(modifier, extension::stopPicking) {
    Text(
        stringResource(if (picking.isFocus) R.string.focus_hint else R.string.zap_hint),
        style = MaterialTheme.typography.bodyMedium,
        maxLines = 2,
        overflow = TextOverflow.Ellipsis,
        modifier = Modifier.weight(1f),
    )
    if (picking.isFocus) {
        TextButton(extension::pickArticle) { Text(stringResource(R.string.focus_article)) }
    } else if (picking.boost.zapped.isNotEmpty()) {
        TextButton(extension::undoAllPicks) { Text(stringResource(R.string.zap_show_all)) }
        IconButton(extension::undoPick) { Icon(Icons.AutoMirrored.Outlined.Undo, stringResource(R.string.undo)) }
    }
    TextButton(extension::stopPicking) { Text(stringResource(R.string.done)) }
}
