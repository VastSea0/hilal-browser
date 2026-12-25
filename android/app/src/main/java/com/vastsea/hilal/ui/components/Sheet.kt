package com.vastsea.hilal.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.BottomSheet
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scrim
import androidx.compose.material3.SheetValue
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import kotlinx.coroutines.launch

/**
 * A panel that slides in from the bottom, until [onClosed] is called. With `closeThen`, its
 * [content] can move it away before something else happens. While a [isLow] one is open, half of
 * the page stays visible.
 */
@Composable
fun Sheet(
    onClosed: () -> Unit,
    title: String? = null,
    isLow: Boolean = false,
    content: @Composable ColumnScope.(closeThen: (() -> Unit) -> Unit) -> Unit,
) {
    val state = rememberBottomSheetState(SheetValue.Hidden, setOf(SheetValue.Hidden, SheetValue.Expanded))
    val scope = rememberCoroutineScope()
    val closeThen = { next: () -> Unit ->
        scope.launch { state.hide() }.invokeOnCompletion {
            onClosed()
            next()
        }
        Unit
    }
    val body = @Composable {
        Column(
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier.heightIn(max = if (isLow) partOfWindow(0.5f) else Dp.Infinity).verticalScroll(rememberScrollState()).padding(start = 16.dp, end = 16.dp, bottom = 16.dp),
        ) {
            if (title != null) Text(
                title,
                style = MaterialTheme.typography.headlineSmallEmphasized,
                modifier = Modifier.padding(horizontal = 8.dp).semantics { heading() },
            )
            content(closeThen)
        }
    }

    if (LocalBackdrop.current == null) {
        ModalBottomSheet(
            onClosed,
            sheetState = state,
            containerColor = MaterialTheme.colorScheme.surfaceContainer,
            scrimColor = if (isLow) Color.Transparent else BottomSheetDefaults.ScrimColor,
        ) { body() }
        return
    }

    // Glass can only show what is in its own window.
    LaunchedEffect(state) { state.show() }
    val dim by animateFloatAsState(if (isLow || state.targetValue == SheetValue.Hidden) 0f else 1f, label = "dim")
    Box(Modifier.fillMaxSize()) {
        Scrim(stringResource(R.string.close), onClick = { closeThen {} }, alpha = { dim })
        BottomSheet(
            Modifier.align(Alignment.BottomCenter),
            state,
            onClosed,
            dragHandle = null,
            contentWindowInsets = { WindowInsets() },
            containerColor = Color.Transparent,
        ) {
            Floating(Modifier.safeDrawingPadding().padding(12.dp), RoundedCornerShape(32.dp)) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    BottomSheetDefaults.DragHandle()
                    body()
                }
            }
        }
    }
}

/** This [part] of the height that the app has. */
@Composable
fun partOfWindow(part: Float): Dp = with(LocalDensity.current) { (LocalWindowInfo.current.containerSize.height * part).toDp() }

/** The buttons of a [Sheet] that is a form. */
@Composable
fun EditorButtons(isComplete: Boolean, onDelete: (() -> Unit)?, onSave: () -> Unit) = Row(Modifier.fillMaxWidth()) {
    if (onDelete != null) {
        TextButton(onDelete, colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)) {
            Text(stringResource(R.string.delete))
        }
    }
    Spacer(Modifier.weight(1f))
    Button(onSave, enabled = isComplete) { Text(stringResource(R.string.save)) }
}
