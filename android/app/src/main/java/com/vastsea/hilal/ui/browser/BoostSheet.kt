package com.vastsea.hilal.ui.browser

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Remove
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.SiteBoost
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.GlassIconButton
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive

@Composable
fun BoostSheet(
    container: AppContainer,
    url: String,
    onDismiss: () -> Unit,
) {
    val host = remember(url) { BoostRepository.normalizeHost(Uri.parse(url).host).orEmpty() }
    if (host.isEmpty()) {
        onDismiss()
        return
    }
    val glass = isLiquidGlassActive()
    val context = LocalContext.current
    val clipboard = remember { context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager }
    val allBoosts by container.boosts.boosts.collectAsState()
    val current = allBoosts[host] ?: SiteBoost(host = host)
    var cssDraft by remember(host, current.customCss) { mutableStateOf(current.customCss) }

    val zapperHint = stringResource(R.string.boost_zapper_hint)
    val cancelLabel = stringResource(R.string.cancel)

    val body: @Composable () -> Unit = {
        val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        val subColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = if (glass) 8.dp else 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                text = stringResource(R.string.boost_sheet_title, host),
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.SemiBold,
                color = fgColor,
            )

            if (current.hasActiveChanges) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .clickable {
                            container.boosts.upsert(current.copy(enabled = !current.enabled))
                        }
                        .padding(vertical = 4.dp),
                ) {
                    Text(
                        stringResource(R.string.boost_enabled),
                        style = MaterialTheme.typography.bodyLarge,
                        fontWeight = FontWeight.Medium,
                        color = fgColor,
                        modifier = Modifier.weight(1f),
                    )
                    Switch(checked = current.enabled, onCheckedChange = null)
                }
                HorizontalDivider(color = subColor.copy(alpha = 0.16f))
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .clickable {
                        container.boosts.upsert(current.copy(enabled = true, darkMode = !current.darkMode))
                    }
                    .padding(vertical = 4.dp),
            ) {
                Icon(Icons.Outlined.DarkMode, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(22.dp))
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Text(stringResource(R.string.boost_dark_mode), style = MaterialTheme.typography.bodyLarge, color = fgColor)
                    Text(stringResource(R.string.boost_dark_mode_summary), style = MaterialTheme.typography.bodySmall, color = subColor)
                }
                Spacer(Modifier.width(8.dp))
                Switch(checked = current.darkMode, onCheckedChange = null)
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text(
                    stringResource(R.string.boost_font_scale, current.fontScalePercent),
                    style = MaterialTheme.typography.bodyLarge,
                    color = fgColor,
                    modifier = Modifier.weight(1f),
                )
                val stepDown = {
                    val next = (current.fontScalePercent - 10).coerceAtLeast(BoostRepository.MIN_FONT_SCALE)
                    container.boosts.upsert(current.copy(enabled = true, fontScalePercent = next))
                }
                val stepUp = {
                    val next = (current.fontScalePercent + 10).coerceAtMost(BoostRepository.MAX_FONT_SCALE)
                    container.boosts.upsert(current.copy(enabled = true, fontScalePercent = next))
                }
                if (glass) {
                    GlassIconButton(onClick = stepDown, enabled = current.fontScalePercent > BoostRepository.MIN_FONT_SCALE, size = 40.dp, useLightweight = true) {
                        Icon(Icons.Outlined.Remove, contentDescription = null, modifier = Modifier.size(18.dp))
                    }
                    GlassIconButton(onClick = stepUp, enabled = current.fontScalePercent < BoostRepository.MAX_FONT_SCALE, size = 40.dp, useLightweight = true) {
                        Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    }
                } else {
                    FilledTonalIconButton(onClick = stepDown, enabled = current.fontScalePercent > BoostRepository.MIN_FONT_SCALE, modifier = Modifier.size(40.dp)) {
                        Icon(Icons.Outlined.Remove, contentDescription = null, modifier = Modifier.size(18.dp))
                    }
                    FilledTonalIconButton(onClick = stepUp, enabled = current.fontScalePercent < BoostRepository.MAX_FONT_SCALE, modifier = Modifier.size(40.dp)) {
                        Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                FilledTonalButton(
                    onClick = {
                        onDismiss()
                        container.liveApplier.startElementZapper(host, zapperHint, cancelLabel)
                    },
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(Icons.Outlined.AutoFixHigh, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(stringResource(R.string.boost_zap_element))
                }
                if (current.zapSelectors.isNotEmpty()) {
                    TextButton(
                        onClick = {
                            container.boosts.upsert(current.copy(zapSelectors = emptyList()))
                        },
                    ) {
                        Text(stringResource(R.string.boost_clear_zaps))
                    }
                }
            }
            if (current.zapSelectors.isNotEmpty()) {
                Text(
                    stringResource(R.string.boost_zapped_count, current.zapSelectors.size),
                    style = MaterialTheme.typography.bodySmall,
                    color = subColor,
                )
            }

            OutlinedTextField(
                value = cssDraft,
                onValueChange = { nextCss ->
                    cssDraft = nextCss
                    container.boosts.upsert(current.copy(enabled = true, customCss = nextCss))
                },
                label = { Text(stringResource(R.string.boost_custom_css)) },
                placeholder = { Text("aside, .ad-banner { display: none !important; }") },
                textStyle = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace),
                minLines = 2,
                maxLines = 4,
                modifier = Modifier.fillMaxWidth(),
            )

            HorizontalDivider(color = subColor.copy(alpha = 0.16f))

            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
            ) {
                if (current.hasActiveChanges) {
                    TextButton(
                        onClick = {
                            val link = BoostRepository.encodeShareLink(current)
                            clipboard.setPrimaryClip(ClipData.newPlainText("Hilal Boost", link))
                            Toast.makeText(context, R.string.boost_shared_copied, Toast.LENGTH_SHORT).show()
                        },
                    ) {
                        Icon(Icons.Outlined.ContentCopy, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.boost_share))
                    }
                }
                TextButton(
                    onClick = {
                        val rawClip = clipboard.primaryClip
                            ?.takeIf { it.itemCount > 0 }
                            ?.getItemAt(0)
                            ?.coerceToText(context)
                            ?.toString()
                            .orEmpty()
                        val imported = BoostRepository.decodeShareLink(rawClip, fallbackHost = host)
                        if (imported != null) {
                            val applied = imported.copy(host = host, enabled = true)
                            cssDraft = applied.customCss
                            container.boosts.upsert(applied)
                            Toast.makeText(context, R.string.boost_imported, Toast.LENGTH_SHORT).show()
                        } else {
                            Toast.makeText(context, R.string.boost_import_invalid, Toast.LENGTH_SHORT).show()
                        }
                    },
                ) {
                    Icon(Icons.Outlined.ContentPaste, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(R.string.boost_import))
                }
                Spacer(Modifier.weight(1f))
                if (current.hasActiveChanges) {
                    TextButton(
                        onClick = {
                            cssDraft = ""
                            container.boosts.remove(host)
                        },
                    ) {
                        Icon(Icons.Outlined.DeleteOutline, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(stringResource(R.string.boost_reset))
                    }
                }
            }
        }
    }

    if (glass) {
        GlassBottomDrawer(onDismiss = onDismiss) {
            body()
        }
    } else {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
            Spacer(Modifier.height(4.dp))
            body()
        }
    }
}
