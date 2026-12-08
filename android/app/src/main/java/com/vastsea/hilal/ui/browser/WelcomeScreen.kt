package com.vastsea.hilal.ui.browser

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.data.PinnedShortcut
import com.vastsea.hilal.data.PrivacyProfile
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.search.SearchEngines
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isGlassSupported
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.glass.liquidGlassRim

private const val TOTAL_STEPS = 5

private data class StarterCandidate(val title: String, val url: String)

private val STARTER_CANDIDATES = listOf(
    StarterCandidate("Wikipedia", "https://www.wikipedia.org/"),
    StarterCandidate("GitHub", "https://github.com/"),
    StarterCandidate("MDN Docs", "https://developer.mozilla.org/"),
    StarterCandidate("Hacker News", "https://news.ycombinator.com/"),
    StarterCandidate("DuckDuckGo", "https://duckduckgo.com/"),
    StarterCandidate("Reddit", "https://www.reddit.com/"),
    StarterCandidate("YouTube", "https://www.youtube.com/"),
    StarterCandidate("Hilal Boosts", "https://hilal-browser.vercel.app/boosts"),
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WelcomeScreen(
    container: AppContainer,
    onFinish: () -> Unit,
) {
    val settings by container.settings.settings.collectAsState()
    val workspaces by container.tabs.workspaces.collectAsState()
    val activeWorkspaceId by container.tabs.activeWorkspaceId.collectAsState()
    val activeWorkspace = workspaces.firstOrNull { it.id == activeWorkspaceId }
    val newTabCfg by container.newTab.config.collectAsState()
    val glass = isLiquidGlassActive()
    val motion = MaterialTheme.motionScheme

    var step by rememberSaveable { mutableIntStateOf(0) }
    var createStarterWorkspaces by rememberSaveable { mutableStateOf(workspaces.size <= 1) }

    val personalName = stringResource(R.string.welcome_ws_personal)
    val workName = stringResource(R.string.welcome_ws_work)
    val studyName = stringResource(R.string.welcome_ws_study)

    fun completeOnboarding(applyStarterWs: Boolean) {
        if (applyStarterWs && createStarterWorkspaces) {
            container.tabs.ensureStarterWorkspaces(
                personalName = personalName,
                workName = workName,
                studyName = studyName,
            )
        }
        container.settings.update { it.copy(welcomeCompleted = true) }
        onFinish()
    }

    BackHandler(enabled = step > 0) { step -= 1 }

    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.75f) else MaterialTheme.colorScheme.onSurfaceVariant

    Box(Modifier.fillMaxSize()) {
        if (glass) {
            GlassAmbientCanvas(
                accentColor = MaterialTheme.colorScheme.primary,
                secondaryColor = MaterialTheme.colorScheme.tertiary,
            )
        } else {
            Surface(color = MaterialTheme.colorScheme.surfaceContainer, modifier = Modifier.fillMaxSize()) {}
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.statusBars)
                .windowInsetsPadding(WindowInsets.navigationBars)
                .padding(horizontal = 24.dp, vertical = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().widthIn(max = 560.dp),
            ) {
                Text(
                    text = stringResource(R.string.welcome_step_counter, step + 1, TOTAL_STEPS),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.SemiBold,
                )
                Spacer(Modifier.weight(1f))
                TextButton(onClick = { completeOnboarding(applyStarterWs = false) }) {
                    Text(stringResource(R.string.welcome_skip))
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.fillMaxWidth().widthIn(max = 560.dp).padding(vertical = 8.dp),
            ) {
                repeat(TOTAL_STEPS) { idx ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(4.dp)
                            .clip(CircleShape)
                            .background(
                                if (idx <= step) MaterialTheme.colorScheme.primary
                                else subColor.copy(alpha = 0.25f),
                            ),
                    )
                }
            }

            AnimatedContent(
                targetState = step,
                transitionSpec = {
                    val dir = if (targetState >= initialState) 1 else -1
                    (slideInHorizontally(motion.defaultSpatialSpec()) { dir * it / 4 } + fadeIn(motion.fastEffectsSpec())) togetherWith
                        (slideOutHorizontally(motion.fastSpatialSpec()) { -dir * it / 4 } + fadeOut(motion.fastEffectsSpec()))
                },
                label = "welcomeStep",
                modifier = Modifier.weight(1f).widthIn(max = 560.dp).fillMaxWidth(),
            ) { currentStep ->
                Column(
                    verticalArrangement = Arrangement.spacedBy(18.dp),
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(vertical = 12.dp),
                ) {
                    val badgeShape = MaterialShapes.Cookie9Sided.toShape()
                    Surface(
                        shape = badgeShape,
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.size(72.dp).liquidGlassRim(badgeShape),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Image(
                                painter = painterResource(R.drawable.ic_hilal_logo),
                                contentDescription = null,
                                modifier = Modifier.size(44.dp),
                            )
                        }
                    }

                    when (currentStep) {
                        0 -> {
                            Text(stringResource(R.string.welcome_step1_title), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            Text(stringResource(R.string.welcome_step1_body), style = MaterialTheme.typography.bodyLarge, color = subColor)

                            WelcomeCard(glass = glass) {
                                Text(stringResource(R.string.settings_ui_style), style = MaterialTheme.typography.labelLarge, color = fgColor)
                                Spacer(Modifier.height(8.dp))
                                val styleLabels = listOf(stringResource(R.string.ui_style_material), stringResource(R.string.ui_style_liquid_glass))
                                if (glass) {
                                    GlassSegmentedControl(
                                        items = styleLabels,
                                        selectedIndex = settings.uiStyle.ordinal,
                                        onSelect = { idx -> container.settings.update { it.copy(uiStyle = UiStyle.entries[idx]) } },
                                        enabled = { idx -> idx == 0 || isGlassSupported() },
                                        useLightweightBar = true,
                                        modifier = Modifier.fillMaxWidth(),
                                    )
                                } else {
                                    Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween), modifier = Modifier.fillMaxWidth()) {
                                        UiStyle.entries.forEachIndexed { idx, style ->
                                            ToggleButton(
                                                checked = settings.uiStyle == style,
                                                onCheckedChange = { container.settings.update { it.copy(uiStyle = style) } },
                                                enabled = style == UiStyle.Material || isGlassSupported(),
                                                shapes = if (idx == 0) ButtonGroupDefaults.connectedLeadingButtonShapes() else ButtonGroupDefaults.connectedTrailingButtonShapes(),
                                                modifier = Modifier.weight(1f),
                                            ) { Text(styleLabels[idx]) }
                                        }
                                    }
                                }

                                Spacer(Modifier.height(16.dp))
                                Text(stringResource(R.string.settings_theme), style = MaterialTheme.typography.labelLarge, color = fgColor)
                                Spacer(Modifier.height(8.dp))
                                val themeLabels = listOf(stringResource(R.string.theme_system), stringResource(R.string.theme_light), stringResource(R.string.theme_dark))
                                Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween), modifier = Modifier.fillMaxWidth()) {
                                    ThemeMode.entries.forEachIndexed { idx, mode ->
                                        ToggleButton(
                                            checked = settings.themeMode == mode,
                                            onCheckedChange = { container.settings.update { it.copy(themeMode = mode) } },
                                            shapes = when (idx) {
                                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                                ThemeMode.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                            },
                                            modifier = Modifier.weight(1f),
                                        ) { Text(themeLabels[idx], maxLines = 1, overflow = TextOverflow.Ellipsis) }
                                    }
                                }

                                Spacer(Modifier.height(16.dp))
                                Text(stringResource(R.string.accent_mode_label), style = MaterialTheme.typography.labelLarge, color = fgColor)
                                Spacer(Modifier.height(10.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                                    WorkspaceColor.entries.forEach { option ->
                                        val isSelected = activeWorkspace?.color == option
                                        Box(
                                            modifier = Modifier
                                                .size(38.dp)
                                                .background(option.color, CircleShape)
                                                .then(if (isSelected) Modifier.border(3.dp, fgColor, CircleShape) else Modifier)
                                                .clickable {
                                                    if (activeWorkspace != null) {
                                                        container.tabs.updateWorkspace(
                                                            id = activeWorkspace.id,
                                                            name = activeWorkspace.name,
                                                            icon = activeWorkspace.icon,
                                                            color = option,
                                                            isolated = activeWorkspace.isolated,
                                                        )
                                                    }
                                                    container.settings.update { it.copy(globalAccentArgb = option.argb) }
                                                },
                                        )
                                    }
                                }
                            }
                        }

                        1 -> {
                            Text(stringResource(R.string.welcome_step2_title), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            Text(stringResource(R.string.welcome_step2_body), style = MaterialTheme.typography.bodyLarge, color = subColor)

                            WelcomeCard(glass = glass) {
                                Text(stringResource(R.string.settings_bar_position), style = MaterialTheme.typography.labelLarge, color = fgColor)
                                Spacer(Modifier.height(8.dp))
                                val posLabels = listOf(stringResource(R.string.bar_position_bottom), stringResource(R.string.bar_position_top))
                                Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween), modifier = Modifier.fillMaxWidth()) {
                                    AddressBarPosition.entries.forEachIndexed { idx, pos ->
                                        ToggleButton(
                                            checked = settings.addressBarPosition == pos,
                                            onCheckedChange = { container.settings.update { it.copy(addressBarPosition = pos) } },
                                            shapes = if (idx == 0) ButtonGroupDefaults.connectedLeadingButtonShapes() else ButtonGroupDefaults.connectedTrailingButtonShapes(),
                                            modifier = Modifier.weight(1f),
                                        ) { Text(posLabels[idx]) }
                                    }
                                }

                                Spacer(Modifier.height(16.dp))
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(16.dp))
                                        .clickable { createStarterWorkspaces = !createStarterWorkspaces }
                                        .padding(vertical = 6.dp),
                                ) {
                                    Column(Modifier.weight(1f)) {
                                        Text(stringResource(R.string.welcome_starter_workspaces), style = MaterialTheme.typography.titleSmall, color = fgColor)
                                        Text("$personalName · $workName · $studyName", style = MaterialTheme.typography.bodySmall, color = subColor)
                                    }
                                    Spacer(Modifier.width(10.dp))
                                    Switch(checked = createStarterWorkspaces, onCheckedChange = { createStarterWorkspaces = it })
                                }
                            }
                        }

                        2 -> {
                            Text(stringResource(R.string.welcome_step3_title), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            Text(stringResource(R.string.welcome_step3_body), style = MaterialTheme.typography.bodyLarge, color = subColor)

                            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                PrivacyProfile.entries.forEach { profile ->
                                    val selected = settings.privacyProfile == profile
                                    val title = when (profile) {
                                        PrivacyProfile.Balanced -> stringResource(R.string.privacy_profile_balanced)
                                        PrivacyProfile.Strict -> stringResource(R.string.privacy_profile_strict)
                                        PrivacyProfile.Maximum -> stringResource(R.string.privacy_profile_maximum)
                                    }
                                    val desc = when (profile) {
                                        PrivacyProfile.Balanced -> stringResource(R.string.privacy_balanced_details)
                                        PrivacyProfile.Strict -> stringResource(R.string.privacy_strict_details)
                                        PrivacyProfile.Maximum -> stringResource(R.string.privacy_maximum_details)
                                    }
                                    val warning = when (profile) {
                                        PrivacyProfile.Balanced -> null
                                        PrivacyProfile.Strict -> stringResource(R.string.privacy_strict_warning)
                                        PrivacyProfile.Maximum -> stringResource(R.string.privacy_maximum_warning)
                                    }
                                    Surface(
                                        shape = RoundedCornerShape(20.dp),
                                        color = if (selected) MaterialTheme.colorScheme.primaryContainer.copy(alpha = if (glass) 0.4f else 0.7f)
                                        else MaterialTheme.colorScheme.surfaceContainerLow,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(20.dp))
                                            .clickable {
                                                container.settings.update { it.copy(privacyProfile = profile) }
                                                container.tabs.syncPrivacyProfileToSessions(profile)
                                            },
                                    ) {
                                        Row(verticalAlignment = Alignment.Top, modifier = Modifier.padding(14.dp)) {
                                            RadioButton(selected = selected, onClick = null)
                                            Spacer(Modifier.width(10.dp))
                                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, color = fgColor)
                                                Text(desc, style = MaterialTheme.typography.bodySmall, color = subColor)
                                                if (warning != null && selected) {
                                                    Text(warning, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        3 -> {
                            Text(stringResource(R.string.welcome_step4_title), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            Text(stringResource(R.string.welcome_step4_body), style = MaterialTheme.typography.bodyLarge, color = subColor)

                            WelcomeCard(glass = glass) {
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    SearchEngines.all.forEach { engine ->
                                        val selected = settings.searchEngine == engine.name
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clip(RoundedCornerShape(14.dp))
                                                .clickable { container.settings.update { it.copy(searchEngine = engine.name) } }
                                                .padding(horizontal = 8.dp, vertical = 10.dp),
                                        ) {
                                            RadioButton(selected = selected, onClick = null)
                                            Spacer(Modifier.width(12.dp))
                                            Text(engine.name, style = MaterialTheme.typography.bodyLarge, color = fgColor)
                                        }
                                    }
                                }
                            }
                        }

                        else -> {
                            Text(stringResource(R.string.welcome_step5_title), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = fgColor)
                            Text(stringResource(R.string.welcome_step5_body), style = MaterialTheme.typography.bodyLarge, color = subColor)

                            WelcomeCard(glass = glass) {
                                val currentUrls = newTabCfg.pinnedShortcuts.map { it.url }.toSet()
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    STARTER_CANDIDATES.forEach { candidate ->
                                        val pinned = candidate.url in currentUrls
                                        FilterChip(
                                            selected = pinned,
                                            onClick = {
                                                if (pinned) {
                                                    val existing = newTabCfg.pinnedShortcuts.firstOrNull { it.url == candidate.url }
                                                    if (existing != null) container.newTab.removeShortcut(existing.id)
                                                } else {
                                                    container.newTab.update { cfg ->
                                                        cfg.copy(pinnedShortcuts = cfg.pinnedShortcuts + PinnedShortcut(title = candidate.title, url = candidate.url))
                                                    }
                                                }
                                            },
                                            leadingIcon = if (pinned) {
                                                { Icon(Icons.Outlined.Check, contentDescription = null, modifier = Modifier.size(16.dp)) }
                                            } else null,
                                            label = { Text(candidate.title) },
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().widthIn(max = 560.dp).padding(top = 8.dp),
            ) {
                if (step > 0) {
                    FilledTonalButton(onClick = { step -= 1 }) {
                        Text(stringResource(R.string.back))
                    }
                }
                Spacer(Modifier.weight(1f))
                Button(
                    onClick = {
                        if (step < TOTAL_STEPS - 1) step += 1
                        else completeOnboarding(applyStarterWs = true)
                    },
                ) {
                    Text(
                        stringResource(
                            if (step < TOTAL_STEPS - 1) R.string.welcome_next
                            else R.string.welcome_finish,
                        ),
                    )
                }
            }
        }
    }
}

@Composable
private fun WelcomeCard(
    glass: Boolean,
    content: @Composable () -> Unit,
) {
    val shape = RoundedCornerShape(24.dp)
    if (glass) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .lightweightLiquidGlass(shape, MaterialTheme.colorScheme.surfaceContainerHigh)
                .padding(18.dp),
        ) {
            Column { content() }
        }
    } else {
        Surface(
            shape = shape,
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(Modifier.padding(18.dp)) {
                content()
            }
        }
    }
}
