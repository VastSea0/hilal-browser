package com.vastsea.hilal.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow

/** A text field without a frame, for a bar that is one. */
@Composable
fun PlainField(
    state: TextFieldState,
    placeholder: String,
    modifier: Modifier = Modifier,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    onSubmit: () -> Unit,
) = BasicTextField(
    state,
    modifier,
    textStyle = MaterialTheme.typography.bodyLarge.copy(color = LocalContentColor.current, textDirection = TextDirection.Content),
    keyboardOptions = keyboardOptions,
    onKeyboardAction = { onSubmit() },
    lineLimits = TextFieldLineLimits.SingleLine,
    cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
    decorator = { field ->
        Box(contentAlignment = Alignment.CenterStart, propagateMinConstraints = true) {
            if (state.text.isEmpty()) Text(
                placeholder,
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            field()
        }
    },
)
