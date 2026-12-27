package com.vastsea.hilal.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R

class MenuScope internal constructor(private val close: () -> Unit) {
    @Composable
    fun Item(
        text: String,
        icon: ImageVector? = null,
        iconColor: Color = Color.Unspecified,
        enabled: Boolean = true,
        onClick: () -> Unit,
    ) = DropdownMenuItem(
        text = { Text(text) },
        onClick = {
            close()
            onClick()
        },
        leadingIcon = icon?.let { { Icon(it, contentDescription = null, tint = iconColor.takeOrElse { LocalContentColor.current }) } },
        enabled = enabled,
    )
}

@Composable
fun Menu(isOpen: Boolean, onClose: () -> Unit, items: @Composable MenuScope.() -> Unit) =
    DropdownMenu(isOpen, onClose) { MenuScope(onClose).items() }

/** The button with three dots. */
@Composable
fun MenuButton(items: @Composable MenuScope.() -> Unit) {
    var isOpen by remember { mutableStateOf(false) }
    Box {
        IconButton({ isOpen = true }) { Icon(Icons.Outlined.MoreVert, stringResource(R.string.menu)) }
        Menu(isOpen, { isOpen = false }, items)
    }
}
