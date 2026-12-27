package com.vastsea.hilal.ui

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R
import com.vastsea.hilal.ui.components.MenuScope

/** What can lie above the browser. */
enum class Screen { History, Bookmarks, Downloads, Addons, Settings, Search, Shortcuts, About, Licenses }

enum class Target { ActiveTab, NewTab, PrivateTab }

/** The other places where a link or a page of a list can open. */
@Composable
fun MenuScope.TargetItems(onOpen: (Target) -> Unit) {
    Item(stringResource(R.string.open_in_new_tab), Icons.Outlined.Add) { onOpen(Target.NewTab) }
    Item(stringResource(R.string.open_in_private_tab), Icons.Outlined.VisibilityOff) { onOpen(Target.PrivateTab) }
}
