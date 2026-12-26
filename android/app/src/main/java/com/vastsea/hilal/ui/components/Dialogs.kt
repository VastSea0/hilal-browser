package com.vastsea.hilal.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R

/**
 * A question or a small form. [onAnswer] learns whether the user wants the [action]; without
 * one, the [content] leads to the answer itself.
 */
@Composable
fun Question(
    title: String?,
    action: String?,
    onAnswer: (Boolean) -> Unit,
    cancel: String? = stringResource(R.string.cancel),
    isComplete: Boolean = true,
    isDestructive: Boolean = false,
    icon: (@Composable () -> Unit)? = null,
    content: (@Composable ColumnScope.() -> Unit)? = null,
) = AlertDialog(
    onDismissRequest = { onAnswer(false) },
    icon = icon,
    title = title?.ifBlank { null }?.let { { Text(it) } },
    text = content?.let { { Column(Modifier.verticalScroll(rememberScrollState()), Arrangement.spacedBy(12.dp), content = it) } },
    confirmButton = {
        if (action != null) TextButton(
            onClick = { onAnswer(true) },
            enabled = isComplete,
            colors = ButtonDefaults.textButtonColors(contentColor = if (isDestructive) MaterialTheme.colorScheme.error else Color.Unspecified),
        ) { Text(action) }
    },
    dismissButton = cancel?.let { { TextButton({ onAnswer(false) }) { Text(it) } } },
)

@Composable
fun LabeledField(
    text: String,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    prefix: String? = null,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    onChange: (String) -> Unit,
) = OutlinedTextField(
    text,
    onChange,
    textStyle = LocalTextStyle.current.copy(textDirection = TextDirection.Content),
    label = { Text(label) },
    placeholder = placeholder?.let { { Text(it) } },
    prefix = prefix?.let { { Text(it) } },
    keyboardOptions = keyboardOptions,
    singleLine = true,
    modifier = modifier.fillMaxWidth(),
)

/** One of the answers to choose from in a [Question]. */
@Composable
fun RadioLine(text: String, selected: Boolean, modifier: Modifier = Modifier, enabled: Boolean = true, onSelect: () -> Unit) =
    Line(modifier.selectable(selected, enabled = enabled, role = Role.RadioButton, onClick = onSelect), enabled) {
        RadioButton(selected, onClick = null, enabled = enabled)
        Text(text)
    }

@Composable
fun CheckLine(text: String, checked: Boolean, modifier: Modifier = Modifier, enabled: Boolean = true, onChange: (Boolean) -> Unit) =
    Line(modifier.toggleable(checked, enabled = enabled, role = Role.Checkbox, onValueChange = onChange), enabled) {
        Checkbox(checked, onCheckedChange = null, enabled = enabled)
        Text(text)
    }

@Composable
private fun Line(modifier: Modifier, enabled: Boolean, content: @Composable RowScope.() -> Unit) = Row(
    horizontalArrangement = Arrangement.spacedBy(12.dp),
    verticalAlignment = Alignment.CenterVertically,
    modifier = Modifier
        .fillMaxWidth()
        .clip(MaterialTheme.shapes.small)
        .then(modifier)
        .alpha(if (enabled) 1f else 0.38f)
        .heightIn(min = 48.dp)
        .padding(horizontal = 4.dp),
    content = content,
)
