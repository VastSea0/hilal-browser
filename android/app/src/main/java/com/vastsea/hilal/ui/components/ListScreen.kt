package com.vastsea.hilal.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.plus
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.ui.theme.LocalIsGlass

/** A screen with a title, a way back and a list. [front] floats above it, for example a [Sheet]. */
@Composable
fun ListScreen(
    title: String,
    onBack: () -> Unit,
    actions: (@Composable RowScope.() -> Unit)? = null,
    front: @Composable BoxScope.() -> Unit = {},
    content: LazyListScope.() -> Unit,
) {
    val isGlass = LocalIsGlass.current
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val backdrop = rememberBackdrop()
    Box(Modifier.fillMaxSize()) {
        Scaffold(
            topBar = {
                CompositionLocalProvider(LocalBackdrop provides backdrop) {
                    if (isGlass) GlassTopBar(title, onBack, actions)
                    else MediumFlexibleTopAppBar(
                        title = { Text(title) },
                        navigationIcon = { BackButton(onBack) },
                        actions = actions ?: {},
                        colors = TopAppBarDefaults.topAppBarColors(Color.Transparent, MaterialTheme.colorScheme.surfaceContainer),
                        scrollBehavior = scroll,
                    )
                }
            },
            contentWindowInsets = WindowInsets.safeDrawing,
            // Without its bar it would keep all scrolling from the list.
            modifier = (if (isGlass) Modifier else Modifier.nestedScroll(scroll.nestedScrollConnection)).semantics { paneTitle = title },
        ) { padding ->
            LazyColumn(
                contentPadding = padding + PaddingValues(start = 12.dp, top = 8.dp, end = 12.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
                modifier = Modifier.fillMaxSize().behindGlass(backdrop).screenBackground(),
                content = content,
            )
        }
        CompositionLocalProvider(LocalBackdrop provides backdrop) { front() }
    }
}

@Composable
private fun BackButton(onBack: () -> Unit) = IconButton(onBack) {
    Icon(Icons.AutoMirrored.Outlined.ArrowBack, stringResource(R.string.back))
}

@Composable
private fun GlassTopBar(title: String, onBack: () -> Unit, actions: (@Composable RowScope.() -> Unit)?) = Row(
    horizontalArrangement = Arrangement.spacedBy(10.dp),
    verticalAlignment = Alignment.CenterVertically,
    modifier = Modifier
        .fillMaxWidth()
        .windowInsetsPadding(WindowInsets.statusBars.union(WindowInsets.displayCutout))
        .padding(horizontal = 12.dp, vertical = 6.dp),
) {
    Floating { BackButton(onBack) }
    Box(Modifier.weight(1f)) {
        Floating {
            Text(
                title,
                style = MaterialTheme.typography.titleMediumEmphasized,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp),
            )
        }
    }
    if (actions != null) Floating { Row(content = actions) }
}
