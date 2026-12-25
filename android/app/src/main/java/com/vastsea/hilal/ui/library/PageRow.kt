package com.vastsea.hilal.ui.library

import androidx.compose.foundation.lazy.LazyItemScope
import androidx.compose.material3.ListItemShapes
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.vastsea.hilal.search.displayUrl
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.TargetItems
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.MenuScope
import com.vastsea.hilal.ui.components.SiteIcon

/** A page in the history or the bookmarks. */
@Composable
internal fun LazyItemScope.PageRow(
    title: String,
    url: String,
    shapes: ListItemShapes,
    summary: String = displayUrl(url),
    onOpen: (Target) -> Unit,
    menuItems: @Composable MenuScope.() -> Unit,
) = ListRow(
    title.ifBlank { hostOf(url) },
    Modifier.animateItem(),
    summary = summary,
    leading = { SiteIcon(hostOf(url)) },
    trailing = {
        MenuButton {
            TargetItems(onOpen)
            menuItems()
        }
    },
    isSingleLine = true,
    shapes = shapes,
) { onOpen(Target.ActiveTab) }
