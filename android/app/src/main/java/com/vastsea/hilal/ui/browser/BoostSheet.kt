package com.vastsea.hilal.ui.browser

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.net.Uri
import android.widget.Toast
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.CenterFocusStrong
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.FormatColorFill
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Remove
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Shuffle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.BoostFont
import com.vastsea.hilal.data.BoostPreset
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.BoostShareClient
import com.vastsea.hilal.data.BoostTextCase
import com.vastsea.hilal.data.CssSnippet
import com.vastsea.hilal.data.ShareBoostOutcome
import com.vastsea.hilal.data.SharedBoostRef
import com.vastsea.hilal.data.SiteBoost
import com.vastsea.hilal.live.FocusPickerLabels
import com.vastsea.hilal.live.ZapperLabels
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.GlassIconButton
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import kotlinx.coroutines.launch
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun BoostSheet(
    container: AppContainer,
    url: String,
    onOpenCommunityGallery: () -> Unit = {},
    onSharedRefDetected: (SharedBoostRef) -> Unit = {},
    onDismiss: () -> Unit,
) {
    val host = remember(url) { BoostRepository.normalizeHost(Uri.parse(url).host).orEmpty() }
    if (host.isEmpty()) {
        onDismiss()
        return
    }
    val glass = isLiquidGlassActive()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val clipboard = remember { context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager }
    val allBoosts by container.boosts.allBoosts.collectAsState()
    val settings by container.settings.settings.collectAsState()
    val hostBoosts = remember(allBoosts, host) {
        allBoosts.filter { BoostRepository.hostMatches(host, it.host) }
    }
    var editingBoostId by remember(host) { mutableStateOf<String?>(null) }
    val editingBoost = remember(hostBoosts, editingBoostId) {
        editingBoostId?.let { id -> hostBoosts.firstOrNull { it.id == id } }
    }

    val motion = MaterialTheme.motionScheme

    val body: @Composable () -> Unit = {
        val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        val subColor = if (glass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant

        AnimatedContent(
            targetState = editingBoost,
            transitionSpec = {
                fadeIn(motion.fastEffectsSpec()) togetherWith fadeOut(motion.fastEffectsSpec())
            },
            label = "boostSheetView",
        ) { target ->
            if (target == null) {
                SiteBoostMenuView(
                    host = host,
                    hostBoosts = hostBoosts,
                    fgColor = fgColor,
                    subColor = subColor,
                    glass = glass,
                    onToggleBoost = { id, enabled -> container.boosts.setBoostEnabled(id, enabled) },
                    onEditBoost = { id -> editingBoostId = id },
                    onCreateNew = {
                        val defaultName = context.getString(R.string.boost_default_name, hostBoosts.size + 1)
                        val created = SiteBoost(host = host, name = defaultName, enabled = true)
                        container.boosts.upsert(created, keepEvenIfEmpty = true)
                        editingBoostId = created.id
                    },
                    onCreatePreset = { preset, localizedName ->
                        val created = container.boosts.createPreset(host, preset, localizedName)
                        if (created != null) editingBoostId = created.id
                    },
                    onImportClipboard = {
                        val rawClip = clipboard.primaryClip
                            ?.takeIf { it.itemCount > 0 }
                            ?.getItemAt(0)
                            ?.coerceToText(context)
                            ?.toString()
                            ?.trim()
                            .orEmpty()
                        val ref = BoostShareClient.parseShareReference(rawClip)
                        if (ref is SharedBoostRef.RemoteId) {
                            onDismiss()
                            onSharedRefDetected(ref)
                        } else {
                            val imported = BoostRepository.decodeShareLink(rawClip, fallbackHost = host)
                            if (imported != null) {
                                val applied = imported.copy(host = host, enabled = true)
                                container.boosts.upsert(applied, keepEvenIfEmpty = true)
                                Toast.makeText(context, R.string.boost_imported, Toast.LENGTH_SHORT).show()
                            } else {
                                Toast.makeText(context, R.string.boost_import_invalid, Toast.LENGTH_SHORT).show()
                            }
                        }
                    },
                    onOpenCommunity = {
                        onDismiss()
                        onOpenCommunityGallery()
                    },
                )
            } else {
                BoostEditorView(
                    host = host,
                    current = target,
                    fgColor = fgColor,
                    subColor = subColor,
                    glass = glass,
                    dissolveOnZap = settings.dissolveOnZap,
                    onBackToMenu = { editingBoostId = null },
                    onUpdate = { updated ->
                        container.boosts.upsert(updated, keepEvenIfEmpty = true)
                    },
                    onStartZapper = { labels ->
                        onDismiss()
                        container.liveApplier.startElementZapper(
                            rawHost = host,
                            labels = labels,
                            boostId = target.id,
                            initialCount = target.zapSelectors.size,
                            dissolve = settings.dissolveOnZap,
                        )
                    },
                    onStartFocus = { labels ->
                        onDismiss()
                        container.liveApplier.startFocusPicker(
                            rawHost = host,
                            labels = labels,
                            boostId = target.id,
                        )
                    },
                    onShare = {
                        Toast.makeText(context, R.string.boost_share_uploading, Toast.LENGTH_SHORT).show()
                        scope.launch {
                            when (val outcome = BoostShareClient.share(target)) {
                                is ShareBoostOutcome.WebUrl -> {
                                    clipboard.setPrimaryClip(ClipData.newPlainText(target.name, outcome.url))
                                    Toast.makeText(context, R.string.boost_shared_web_copied, Toast.LENGTH_SHORT).show()
                                }
                                is ShareBoostOutcome.LocalFallback -> {
                                    clipboard.setPrimaryClip(ClipData.newPlainText(target.name, outcome.url))
                                    Toast.makeText(context, R.string.boost_shared_local_copied, Toast.LENGTH_SHORT).show()
                                }
                            }
                        }
                    },
                    onDelete = {
                        container.boosts.removeById(target.id)
                        editingBoostId = null
                    },
                )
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
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
            ) {
                Spacer(Modifier.height(4.dp))
                body()
            }
        }
    }
}

@Composable
private fun SiteBoostMenuView(
    host: String,
    hostBoosts: List<SiteBoost>,
    fgColor: Color,
    subColor: Color,
    glass: Boolean,
    onToggleBoost: (String, Boolean) -> Unit,
    onEditBoost: (String) -> Unit,
    onCreateNew: () -> Unit,
    onCreatePreset: (BoostPreset, String) -> Unit,
    onImportClipboard: () -> Unit,
    onOpenCommunity: () -> Unit,
) {
    val calmLabel = stringResource(R.string.boost_preset_calm)
    val nightLabel = stringResource(R.string.boost_preset_night)
    val bigLabel = stringResource(R.string.boost_preset_big)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp)
            .padding(bottom = if (glass) 8.dp else 24.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text(
                text = stringResource(R.string.boost_sheet_title, host),
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.SemiBold,
                color = fgColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            IconButton(onClick = onImportClipboard) {
                Icon(
                    Icons.Outlined.ContentPaste,
                    contentDescription = stringResource(R.string.boost_import),
                    tint = fgColor,
                )
            }
        }

        if (hostBoosts.isEmpty()) {
            Text(
                text = stringResource(R.string.boost_empty_site, host),
                style = MaterialTheme.typography.bodyMedium,
                color = subColor,
            )
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                hostBoosts.forEach { boost ->
                    val swatchColor = Color(boost.primaryAccentArgb())
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = if (glass) fgColor.copy(alpha = 0.08f) else MaterialTheme.colorScheme.surfaceContainerHigh,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .clickable { onEditBoost(boost.id) },
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .background(
                                        if (boost.enableColorBoost || boost.autoTheme) swatchColor
                                        else MaterialTheme.colorScheme.primaryContainer,
                                        CircleShape,
                                    ),
                                contentAlignment = Alignment.Center,
                            ) {
                                if (!boost.enableColorBoost && !boost.autoTheme) {
                                    Icon(
                                        Icons.Outlined.AutoFixHigh,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.onPrimaryContainer,
                                        modifier = Modifier.size(16.dp),
                                    )
                                }
                            }
                            Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f)) {
                                Text(
                                    text = boost.name,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    color = fgColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = summarizeBoostFeatures(boost),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = subColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            IconButton(onClick = { onEditBoost(boost.id) }, modifier = Modifier.size(36.dp)) {
                                Icon(
                                    Icons.Outlined.Edit,
                                    contentDescription = stringResource(R.string.boost_edit),
                                    tint = subColor,
                                    modifier = Modifier.size(18.dp),
                                )
                            }
                            Switch(
                                checked = boost.enabled,
                                onCheckedChange = { next -> onToggleBoost(boost.id, next) },
                            )
                        }
                    }
                }
            }
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Button(
                onClick = onCreateNew,
                modifier = Modifier.weight(1f),
            ) {
                Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(stringResource(R.string.boost_new))
            }
            FilledTonalButton(
                onClick = onOpenCommunity,
                modifier = Modifier.weight(1f),
            ) {
                Icon(Icons.Outlined.Explore, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(stringResource(R.string.boost_community_button), maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        Text(
            text = stringResource(R.string.boost_presets_header),
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.primary,
        )

        PresetRow(
            title = calmLabel,
            subtitle = stringResource(R.string.boost_preset_calm_desc),
            swatch = Color(0xFF28A48E),
            fgColor = fgColor,
            subColor = subColor,
            glass = glass,
            onClick = { onCreatePreset(BoostPreset.CalmReading, calmLabel) },
        )
        PresetRow(
            title = nightLabel,
            subtitle = stringResource(R.string.boost_preset_night_desc),
            swatch = Color(0xFF7B5CE6),
            fgColor = fgColor,
            subColor = subColor,
            glass = glass,
            onClick = { onCreatePreset(BoostPreset.NightOwl, nightLabel) },
        )
        PresetRow(
            title = bigLabel,
            subtitle = stringResource(R.string.boost_preset_big_desc),
            swatch = Color(0xFF4C8DF6),
            fgColor = fgColor,
            subColor = subColor,
            glass = glass,
            onClick = { onCreatePreset(BoostPreset.BigType, bigLabel) },
        )
    }
}

@Composable
private fun PresetRow(
    title: String,
    subtitle: String,
    swatch: Color,
    fgColor: Color,
    subColor: Color,
    glass: Boolean,
    onClick: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = if (glass) fgColor.copy(alpha = 0.06f) else MaterialTheme.colorScheme.surfaceContainer,
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(16.dp)
                    .background(swatch, CircleShape),
            )
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleSmall, color = fgColor)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = subColor)
            }
            Icon(Icons.Outlined.Add, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(20.dp))
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun BoostEditorView(
    host: String,
    current: SiteBoost,
    fgColor: Color,
    subColor: Color,
    glass: Boolean,
    dissolveOnZap: Boolean,
    onBackToMenu: () -> Unit,
    onUpdate: (SiteBoost) -> Unit,
    onStartZapper: (ZapperLabels) -> Unit,
    onStartFocus: (FocusPickerLabels) -> Unit,
    onShare: () -> Unit,
    onDelete: () -> Unit,
) {
    var nameDraft by remember(current.id) { mutableStateOf(current.name) }
    var cssDraft by remember(current.id, current.customCss) { mutableStateOf(current.customCss) }

    val zapperLabels = ZapperLabels(
        hintText = stringResource(R.string.boost_zapper_multi_hint),
        countTemplate = stringResource(R.string.boost_zapped_count, 0).replace("0", "%d"),
        undoText = stringResource(R.string.boost_zapper_undo),
        unzapAllText = stringResource(R.string.boost_zapper_unzap_all),
        doneText = stringResource(R.string.boost_zapper_done),
    )
    val focusLabels = FocusPickerLabels(
        hintText = stringResource(R.string.boost_focus_hint),
        autoText = stringResource(R.string.boost_focus_pick),
        cancelText = stringResource(R.string.cancel),
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp)
            .padding(bottom = if (glass) 12.dp else 28.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth(),
        ) {
            IconButton(onClick = onBackToMenu) {
                Icon(
                    Icons.AutoMirrored.Outlined.ArrowBack,
                    contentDescription = stringResource(R.string.back),
                    tint = fgColor,
                )
            }
            Text(
                text = host,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = fgColor,
                modifier = Modifier.weight(1f),
            )
            Switch(
                checked = current.enabled,
                onCheckedChange = { onUpdate(current.copy(enabled = it)) },
            )
        }

        OutlinedTextField(
            value = nameDraft,
            onValueChange = { next ->
                nameDraft = next.take(120)
                if (next.isNotBlank()) {
                    onUpdate(current.copy(name = next.trim()))
                }
            },
            label = { Text(stringResource(R.string.boost_name_label)) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
        )

        BoostToggleRow(
            icon = Icons.Outlined.DarkMode,
            title = stringResource(R.string.boost_night_only),
            subtitle = stringResource(R.string.boost_night_only_summary),
            checked = current.nightOnly,
            fgColor = fgColor,
            subColor = subColor,
            onToggle = { onUpdate(current.copy(nightOnly = !current.nightOnly)) },
        )

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        // Section: Colors & Lighting
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Text(
                text = stringResource(R.string.boost_section_colors),
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier.weight(1f),
            )
            TextButton(
                onClick = {
                    val randAngle = Random.nextFloat() * 360f
                    val randDist = 0.45f + Random.nextFloat() * 0.45f
                    val randSec = (30f + Random.nextFloat() * 120f) * if (Random.nextBoolean()) 1f else -1f
                    onUpdate(
                        current.copy(
                            enabled = true,
                            enableColorBoost = true,
                            dotAngleDeg = randAngle,
                            dotDistance = randDist,
                            secondaryDotAngleDegDelta = randSec,
                        ),
                    )
                },
            ) {
                Icon(Icons.Outlined.Shuffle, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text(stringResource(R.string.boost_color_shuffle))
            }
            if (current.enableColorBoost || current.hasColorAdjustments) {
                TextButton(
                    onClick = {
                        onUpdate(
                            current.copy(
                                enableColorBoost = false,
                                contrast = SiteBoost.DEFAULT_CONTRAST,
                                brightness = SiteBoost.DEFAULT_BRIGHTNESS,
                                saturation = SiteBoost.DEFAULT_SATURATION,
                            ),
                        )
                    },
                ) {
                    Text(stringResource(R.string.boost_color_clear))
                }
            }
        }

        BoostToggleRow(
            icon = Icons.Outlined.Palette,
            title = stringResource(R.string.boost_color_enable),
            subtitle = stringResource(R.string.boost_color_wheel_hint),
            checked = current.enableColorBoost,
            fgColor = fgColor,
            subColor = subColor,
            onToggle = { onUpdate(current.copy(enabled = true, enableColorBoost = !current.enableColorBoost)) },
        )

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        ) {
            BoostColorWheel(
                primaryAngleDeg = current.dotAngleDeg,
                primaryDistance = current.dotDistance,
                secondaryDeltaDeg = current.secondaryDotAngleDegDelta,
                active = current.enableColorBoost,
                onPrimaryChange = { angle, dist ->
                    onUpdate(
                        current.copy(
                            enabled = true,
                            enableColorBoost = true,
                            dotAngleDeg = angle,
                            dotDistance = dist,
                        ),
                    )
                },
                onSecondaryChange = { delta ->
                    onUpdate(
                        current.copy(
                            enabled = true,
                            enableColorBoost = true,
                            secondaryDotAngleDegDelta = delta,
                        ),
                    )
                },
            )
        }

        BoostToggleRow(
            icon = Icons.Outlined.DarkMode,
            title = stringResource(R.string.boost_smart_invert),
            subtitle = stringResource(R.string.boost_smart_invert_summary),
            checked = current.darkMode,
            fgColor = fgColor,
            subColor = subColor,
            onToggle = { onUpdate(current.copy(enabled = true, darkMode = !current.darkMode)) },
        )

        BoostToggleRow(
            icon = Icons.Outlined.AutoAwesome,
            title = stringResource(R.string.boost_auto_theme),
            subtitle = stringResource(R.string.boost_auto_theme_summary),
            checked = current.autoTheme,
            fgColor = fgColor,
            subColor = subColor,
            onToggle = { onUpdate(current.copy(enabled = true, autoTheme = !current.autoTheme)) },
        )

        BoostToggleRow(
            icon = Icons.Outlined.FormatColorFill,
            title = stringResource(R.string.boost_tint_browser),
            subtitle = stringResource(R.string.boost_tint_browser_summary, host),
            checked = current.tintBrowser,
            fgColor = fgColor,
            subColor = subColor,
            onToggle = {
                val enabling = !current.tintBrowser
                onUpdate(
                    current.copy(
                        enabled = true,
                        tintBrowser = enabling,
                        enableColorBoost = if (enabling && !current.autoTheme) true else current.enableColorBoost,
                    ),
                )
            },
        )

        BoostSliderRow(
            label = stringResource(R.string.boost_contrast_label, (current.contrast / SiteBoost.DEFAULT_CONTRAST * 100f).roundToInt()),
            value = current.contrast,
            range = 0.25f..1.25f,
            fgColor = fgColor,
            onChange = { onUpdate(current.copy(enabled = true, contrast = it)) },
        )
        BoostSliderRow(
            label = stringResource(R.string.boost_brightness_label, (current.brightness * 200f).roundToInt()),
            value = current.brightness,
            range = 0.15f..0.85f,
            fgColor = fgColor,
            onChange = { onUpdate(current.copy(enabled = true, brightness = it)) },
        )
        BoostSliderRow(
            label = stringResource(R.string.boost_saturation_label, (current.saturation * 200f).roundToInt()),
            value = current.saturation,
            range = 0f..1f,
            fgColor = fgColor,
            onChange = { onUpdate(current.copy(enabled = true, saturation = it)) },
        )

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        // Section: Typography
        Text(
            text = stringResource(R.string.boost_section_typography),
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.primary,
        )

        val fontOptions = listOf(
            BoostFont.Original to stringResource(R.string.boost_font_default),
            BoostFont.System to stringResource(R.string.boost_font_system),
            BoostFont.Serif to stringResource(R.string.boost_font_serif),
            BoostFont.Georgia to stringResource(R.string.boost_font_georgia),
            BoostFont.Rounded to stringResource(R.string.boost_font_rounded),
            BoostFont.Mono to stringResource(R.string.boost_font_mono),
        )
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            fontOptions.forEach { (font, label) ->
                FilterChip(
                    selected = current.fontChoice == font,
                    onClick = { onUpdate(current.copy(enabled = true, fontChoice = font, customFontFamily = "")) },
                    label = { Text(label) },
                )
            }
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
                onUpdate(current.copy(enabled = true, fontScalePercent = next))
            }
            val stepUp = {
                val next = (current.fontScalePercent + 10).coerceAtMost(BoostRepository.MAX_FONT_SCALE)
                onUpdate(current.copy(enabled = true, fontScalePercent = next))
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

        val caseLabels = listOf(
            stringResource(R.string.boost_case_none),
            stringResource(R.string.boost_case_capitalize),
            stringResource(R.string.boost_case_uppercase),
            stringResource(R.string.boost_case_lowercase),
        )
        Text(stringResource(R.string.boost_case_label), style = MaterialTheme.typography.labelLarge, color = subColor)
        if (glass) {
            GlassSegmentedControl(
                items = caseLabels,
                selectedIndex = current.textCase.ordinal,
                onSelect = { idx -> onUpdate(current.copy(enabled = true, textCase = BoostTextCase.entries[idx])) },
                useLightweightBar = true,
                modifier = Modifier.fillMaxWidth(),
            )
        } else {
            Row(
                horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                modifier = Modifier.fillMaxWidth(),
            ) {
                BoostTextCase.entries.forEachIndexed { index, tc ->
                    ToggleButton(
                        checked = current.textCase == tc,
                        onCheckedChange = { onUpdate(current.copy(enabled = true, textCase = tc)) },
                        shapes = when (index) {
                            0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                            BoostTextCase.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                            else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                        },
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(caseLabels[index], maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        // Section: Zap & Focus
        Text(
            text = stringResource(R.string.boost_section_cleanup),
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.primary,
        )

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            FilledTonalButton(
                onClick = { onStartZapper(zapperLabels) },
                modifier = Modifier.weight(1f),
            ) {
                Icon(Icons.Outlined.AutoFixHigh, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(stringResource(R.string.boost_zap_multi))
            }
            FilledTonalButton(
                onClick = { onStartFocus(focusLabels) },
                modifier = Modifier.weight(1f),
            ) {
                Icon(Icons.Outlined.CenterFocusStrong, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(stringResource(R.string.boost_focus_pick))
            }
        }

        if (current.zapSelectors.isNotEmpty()) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Text(
                    stringResource(R.string.boost_zapped_count, current.zapSelectors.size),
                    style = MaterialTheme.typography.bodySmall,
                    color = subColor,
                    modifier = Modifier.weight(1f),
                )
                TextButton(onClick = { onUpdate(current.copy(zapSelectors = emptyList())) }) {
                    Text(stringResource(R.string.boost_clear_zaps))
                }
            }
        }

        if (current.focusSelectors.isNotEmpty()) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Text(
                    stringResource(R.string.boost_focus_active, current.focusSelectors.size),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.weight(1f),
                )
                OutlinedButton(onClick = { onUpdate(current.copy(focusSelectors = emptyList())) }) {
                    Text(stringResource(R.string.boost_focus_exit))
                }
            }
        }

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        // Section: Custom CSS & Quick Snippets
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Text(
                text = stringResource(R.string.boost_snippets_header),
                style = MaterialTheme.typography.labelLarge,
                color = subColor,
                modifier = Modifier.weight(1f),
            )
            if (cssDraft.isNotBlank()) {
                TextButton(
                    onClick = {
                        cssDraft = ""
                        onUpdate(current.copy(customCss = ""))
                    },
                ) {
                    Text(stringResource(R.string.boost_css_clear))
                }
            }
        }

        val snippetChoices = listOf(
            CssSnippet.HideStickyBars to stringResource(R.string.boost_snippet_sticky),
            CssSnippet.ReadingWidth to stringResource(R.string.boost_snippet_reading),
            CssSnippet.CalmMotion to stringResource(R.string.boost_snippet_motion),
            CssSnippet.HideOverlays to stringResource(R.string.boost_snippet_popups),
        )
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            snippetChoices.forEach { (snippet, label) ->
                val active = snippet.rule in cssDraft
                FilterChip(
                    selected = active,
                    onClick = {
                        val nextCss = if (active) {
                            cssDraft.replace(snippet.rule, "").lines().map { it.trim() }.filter { it.isNotEmpty() }.joinToString("\n")
                        } else {
                            if (cssDraft.isBlank()) snippet.rule else "$cssDraft\n${snippet.rule}"
                        }
                        cssDraft = nextCss
                        onUpdate(current.copy(enabled = true, customCss = nextCss))
                    },
                    label = { Text(label) },
                )
            }
        }

        OutlinedTextField(
            value = cssDraft,
            onValueChange = { nextCss ->
                cssDraft = nextCss
                onUpdate(current.copy(enabled = true, customCss = nextCss))
            },
            label = { Text(stringResource(R.string.boost_custom_css)) },
            placeholder = { Text("aside, .ad-banner { display: none !important; }") },
            textStyle = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace),
            minLines = 2,
            maxLines = 5,
            modifier = Modifier.fillMaxWidth(),
        )

        HorizontalDivider(color = subColor.copy(alpha = 0.16f))

        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth(),
        ) {
            FilledTonalButton(
                onClick = onShare,
                modifier = Modifier.weight(1f),
            ) {
                Icon(Icons.Outlined.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(stringResource(R.string.boost_share_web))
            }
            TextButton(onClick = onDelete) {
                Icon(
                    Icons.Outlined.DeleteOutline,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.error,
                    modifier = Modifier.size(18.dp),
                )
                Spacer(Modifier.width(4.dp))
                Text(stringResource(R.string.boost_delete), color = MaterialTheme.colorScheme.error)
            }
        }
    }
}

@Composable
private fun BoostToggleRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    checked: Boolean,
    fgColor: Color,
    subColor: Color,
    onToggle: () -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onToggle)
            .padding(vertical = 4.dp),
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(22.dp))
        Spacer(Modifier.width(14.dp))
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, color = fgColor)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = subColor)
        }
        Spacer(Modifier.width(8.dp))
        Switch(checked = checked, onCheckedChange = null)
    }
}

@Composable
private fun BoostSliderRow(
    label: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    fgColor: Color,
    onChange: (Float) -> Unit,
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = fgColor)
        Slider(
            value = value,
            onValueChange = onChange,
            valueRange = range,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun BoostColorWheel(
    primaryAngleDeg: Float,
    primaryDistance: Float,
    secondaryDeltaDeg: Float,
    active: Boolean,
    onPrimaryChange: (angleDeg: Float, distance: Float) -> Unit,
    onSecondaryChange: (deltaDeg: Float) -> Unit,
) {
    val rainbowStops = remember {
        listOf(
            Color(0xFFFF4B4B),
            Color(0xFFFFB74B),
            Color(0xFF8CFF4B),
            Color(0xFF4BFFD2),
            Color(0xFF4BA3FF),
            Color(0xFFB44BFF),
            Color(0xFFFF4BB8),
            Color(0xFFFF4B4B),
        )
    }
    var draggingSecondary by remember { mutableStateOf(false) }

    Canvas(
        modifier = Modifier
            .size(188.dp)
            .pointerInput(primaryAngleDeg, primaryDistance, secondaryDeltaDeg) {
                fun updateAt(pos: Offset, chooseTarget: Boolean) {
                    val cx = size.width / 2f
                    val cy = size.height / 2f
                    val radius = min(cx, cy) - 14.dp.toPx()
                    if (radius <= 1f) return

                    val pRad = Math.toRadians(primaryAngleDeg.toDouble())
                    val pDistPx = primaryDistance.coerceIn(0f, 1f) * radius
                    val px = cx + (cos(pRad) * pDistPx).toFloat()
                    val py = cy + (sin(pRad) * pDistPx).toFloat()

                    val secAngle = ((primaryAngleDeg + secondaryDeltaDeg) % 360f + 360f) % 360f
                    val sRad = Math.toRadians(secAngle.toDouble())
                    val sDistPx = 0.78f * radius
                    val sx = cx + (cos(sRad) * sDistPx).toFloat()
                    val sy = cy + (sin(sRad) * sDistPx).toFloat()

                    if (chooseTarget) {
                        val dPrimary = hypot(pos.x - px, pos.y - py)
                        val dSecondary = hypot(pos.x - sx, pos.y - sy)
                        draggingSecondary = dSecondary < dPrimary && dSecondary < 36.dp.toPx()
                    }

                    val dx = pos.x - cx
                    val dy = pos.y - cy
                    val angle = ((Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat() % 360f) + 360f) % 360f
                    val dist = (hypot(dx, dy) / radius).coerceIn(0f, 1f)

                    if (draggingSecondary) {
                        var delta = angle - primaryAngleDeg
                        while (delta > 180f) delta -= 360f
                        while (delta < -180f) delta += 360f
                        onSecondaryChange(delta)
                    } else {
                        onPrimaryChange(angle, dist)
                    }
                }

                detectDragGestures(
                    onDragStart = { offset -> updateAt(offset, chooseTarget = true) },
                    onDrag = { change, _ ->
                        change.consume()
                        updateAt(change.position, chooseTarget = false)
                    },
                )
            }
            .pointerInput(primaryAngleDeg, primaryDistance, secondaryDeltaDeg) {
                detectTapGestures { pos ->
                    val cx = size.width / 2f
                    val cy = size.height / 2f
                    val radius = min(cx, cy) - 14.dp.toPx()
                    if (radius <= 1f) return@detectTapGestures
                    val dx = pos.x - cx
                    val dy = pos.y - cy
                    val angle = ((Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat() % 360f) + 360f) % 360f
                    val dist = (hypot(dx, dy) / radius).coerceIn(0f, 1f)
                    onPrimaryChange(angle, dist)
                }
            },
    ) {
        val cx = size.width / 2f
        val cy = size.height / 2f
        val radius = min(cx, cy) - 14.dp.toPx()
        val center = Offset(cx, cy)

        drawCircle(
            brush = Brush.sweepGradient(rainbowStops, center = center),
            radius = radius,
            center = center,
            alpha = if (active) 0.92f else 0.45f,
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color.White.copy(alpha = 0.88f), Color.Transparent),
                center = center,
                radius = radius,
            ),
            radius = radius,
            center = center,
        )
        drawCircle(
            color = Color.Black.copy(alpha = 0.14f),
            radius = radius,
            center = center,
            style = Stroke(width = 1.5.dp.toPx()),
        )

        val secAngle = ((primaryAngleDeg + secondaryDeltaDeg) % 360f + 360f) % 360f
        val sRad = Math.toRadians(secAngle.toDouble())
        val sCenter = Offset(
            x = cx + (cos(sRad) * radius * 0.78f).toFloat(),
            y = cy + (sin(sRad) * radius * 0.78f).toFloat(),
        )
        val secColor = Color(SiteBoost.hslToArgb(secAngle, 0.75f, 0.52f))
        drawCircle(color = Color.White, radius = 10.dp.toPx(), center = sCenter)
        drawCircle(color = secColor, radius = 7.5.dp.toPx(), center = sCenter)

        val pRad = Math.toRadians(primaryAngleDeg.toDouble())
        val pDist = primaryDistance.coerceIn(0f, 1f) * radius
        val pCenter = Offset(
            x = cx + (cos(pRad) * pDist).toFloat(),
            y = cy + (sin(pRad) * pDist).toFloat(),
        )
        val priColor = Color(SiteBoost.hslToArgb(((primaryAngleDeg % 360f) + 360f) % 360f, (0.35f + 0.55f * primaryDistance).coerceIn(0.2f, 0.95f), 0.50f))
        drawCircle(color = Color.Black.copy(alpha = 0.25f), radius = 14.5.dp.toPx(), center = pCenter)
        drawCircle(color = Color.White, radius = 13.dp.toPx(), center = pCenter)
        drawCircle(color = priColor, radius = 9.5.dp.toPx(), center = pCenter)
    }
}

internal fun summarizeBoostFeatures(boost: SiteBoost): String {
    val tags = buildList {
        if (boost.enableColorBoost) add("Colors")
        if (boost.autoTheme) add("Auto Theme")
        if (boost.darkMode) add("Smart Invert")
        if (boost.tintBrowser) add("Tint shell")
        if (boost.fontChoice != BoostFont.Original || boost.fontScalePercent != 100 || boost.textCase != BoostTextCase.None) {
            add("${boost.fontScalePercent}%")
        }
        if (boost.focusSelectors.isNotEmpty()) add("Focus")
        if (boost.zapSelectors.isNotEmpty()) add("${boost.zapSelectors.size} zaps")
        if (boost.customCss.isNotBlank()) add("CSS")
    }
    return if (tags.isEmpty()) boost.host else tags.joinToString(" · ")
}
