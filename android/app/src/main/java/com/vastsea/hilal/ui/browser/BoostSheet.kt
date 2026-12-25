package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.CenterFocusStrong
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Public
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Shuffle
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.AssistChip
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.data.Boost
import com.vastsea.hilal.data.TextCase
import com.vastsea.hilal.data.WEBSITE
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.components.Choice
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SliderRow
import com.vastsea.hilal.ui.components.SwitchRow
import kotlin.math.roundToInt
import kotlin.random.Random

/** The Boosts for the site in [tab], or the editor for one of them. */
@Composable
fun BoostSheet(app: AppState, tab: Tab) {
    val host = hostOf(tab.url)
    var boost by remember { mutableStateOf<Boost?>(null) }
    val change = { new: Boost ->
        boost = new.copy(enabled = true)
        app.hilal.boosts.save(new.copy(enabled = true))
    }
    Sheet(app::closePanel, if (boost == null) stringResource(R.string.boosts_for, host) else null, isLow = true) { closeThen ->
        when (val open = boost) {
            null -> BoostList(app, host, onEdit = { boost = it }, onNew = change)
            else -> BoostEditor(app, tab, open, change, onBack = { boost = null }, closeThen)
        }
    }
}

/** A Boost to begin with. The website shows the same ones (BoostsDemo.tsx). */
private enum class Preset(val title: Int, val change: Boost.() -> Boost) {
    Calm(R.string.boost_calm, { copy(recolor = true, hue = 10f, vividness = 0.6f, strength = 0.3f, brightness = 0.55f, tintBrowser = true) }),
    Night(R.string.boost_night, { copy(recolor = true, hue = 205f, vividness = 0.75f, strength = 0.32f, tintBrowser = true, invert = true) }),
    Big(R.string.boost_big, { copy(font = "serif", size = 125) }),
}

@Composable
private fun BoostList(app: AppState, host: String, onEdit: (Boost) -> Unit, onNew: (Boost) -> Unit) {
    val hilal = app.hilal
    val boosts = hilal.boosts.of(host)
    val name = stringResource(R.string.boost_new_name) + if (boosts.isEmpty()) "" else " ${boosts.size + 1}"
    val new = Boost(host, name, onDarkPage = hilal.liveExtension.isDark(host))

    if (boosts.isNotEmpty()) Group {
        for (boost in boosts) ListRow(
            boost.name.ifBlank { boost.host },
            summary = if (boost.onlyInDark) stringResource(R.string.boost_only_dark) else null,
            leading = { Switch(boost.enabled, onCheckedChange = null) },
            trailing = { IconButton({ onEdit(boost) }) { Icon(Icons.Outlined.Edit, stringResource(R.string.edit)) } },
        ) { hilal.boosts.save(boost.copy(enabled = !boost.enabled)) }
    }
    Group {
        ListRow(stringResource(R.string.boost_new), icon = Icons.Outlined.Add) { onEdit(new) }
        PanelRow {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for (preset in Preset.entries) {
                    val title = stringResource(preset.title)
                    AssistChip({ onNew(preset.change(new.copy(name = title))) }, { Text(title) })
                }
            }
        }
        ListRow(stringResource(R.string.boost_gallery), summary = stringResource(R.string.boost_gallery_summary), icon = Icons.Outlined.Public) {
            app.open("$WEBSITE/boosts", Target.NewTab)
        }
    }
}

/** Fonts that every device has. Empty is the site's own. */
private val FONTS = mapOf(
    "" to R.string.boost_font_site,
    "system-ui" to R.string.boost_font_system,
    "serif" to R.string.boost_font_serif,
    "monospace" to R.string.boost_font_monospace,
    "cursive" to R.string.boost_font_cursive,
)

private fun familyOf(font: String): FontFamily = when (font) {
    "serif" -> FontFamily.Serif
    "monospace" -> FontFamily.Monospace
    "cursive" -> FontFamily.Cursive
    else -> FontFamily.Default
}

private fun Boost.shuffled() = copy(
    recolor = true,
    useAccent = false,
    hue = Random.nextFloat() * 360,
    lightHueOffset = Random.nextFloat() * 360,
    vividness = Random.nextFloat(),
    strength = Random.nextFloat(),
    brightness = Random.nextFloat(),
    invert = Random.nextBoolean(),
    font = FONTS.keys.random(),
)

@Composable
private fun BoostEditor(
    app: AppState,
    tab: Tab,
    boost: Boost,
    onChange: (Boost) -> Unit,
    onBack: () -> Unit,
    closeThen: (() -> Unit) -> Unit,
) {
    val extension = app.hilal.liveExtension
    var isDeleting by remember { mutableStateOf(false) }
    var isSharing by remember { mutableStateOf(false) }

    Row(verticalAlignment = Alignment.CenterVertically) {
        IconButton(onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, stringResource(R.string.back)) }
        LabeledField(boost.name, stringResource(R.string.name), Modifier.weight(1f)) { onChange(boost.copy(name = it.take(60))) }
        IconButton({ onChange(boost.shuffled()) }) { Icon(Icons.Outlined.Shuffle, stringResource(R.string.boost_shuffle)) }
    }

    Group {
        SwitchRow(stringResource(R.string.boost_colors), boost.recolor) { onChange(boost.copy(recolor = it)) }
        if (boost.recolor) {
            if (!boost.useAccent) PanelRow { BoostWheel(boost, Modifier.align(Alignment.CenterHorizontally), onChange) }
            SliderRow(stringResource(R.string.boost_strength), boost.strength) { onChange(boost.copy(strength = it)) }
            SliderRow(stringResource(R.string.boost_brightness), boost.brightness) { onChange(boost.copy(brightness = it)) }
            SwitchRow(stringResource(R.string.boost_use_accent), boost.useAccent) { onChange(boost.copy(useAccent = it)) }
            if (!boost.useAccent) SwitchRow(stringResource(R.string.boost_tint_browser), boost.tintBrowser) { onChange(boost.copy(tintBrowser = it)) }
        }
        SwitchRow(stringResource(R.string.boost_invert), boost.invert, stringResource(R.string.boost_invert_summary)) { onChange(boost.copy(invert = it)) }
    }

    Group(stringResource(R.string.boost_text)) {
        PanelRow {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for (font in FONTS.keys + boost.font) FilterChip(
                    selected = font == boost.font,
                    onClick = { onChange(boost.copy(font = font)) },
                    label = { Text(FONTS[font]?.let { stringResource(it) } ?: font, fontFamily = familyOf(font)) },
                )
            }
        }
        SliderRow(
            stringResource(R.string.boost_size, boost.size),
            boost.size.toFloat(),
            Boost.SIZES.first.toFloat()..Boost.SIZES.last.toFloat(),
        ) { onChange(boost.copy(size = (it / 5).roundToInt() * 5)) }
        PanelRow {
            Choice(TextCase.entries, boost.textCase, { onChange(boost.copy(textCase = it)) }) { option ->
                val name = stringResource(option.label)
                Text(option.example, Modifier.semantics { contentDescription = name })
            }
        }
    }

    Group(stringResource(R.string.boost_page)) {
        ListRow(
            stringResource(R.string.boost_zap),
            summary = if (boost.zapped.isEmpty()) stringResource(R.string.boost_zap_summary) else stringResource(R.string.boost_zapped, boost.zapped.size),
            icon = Icons.Outlined.VisibilityOff,
            trailing = if (boost.zapped.isEmpty()) null else ({
                TextButton({ onChange(boost.copy(zapped = emptyList())) }) { Text(stringResource(R.string.zap_show_all)) }
            }),
        ) { closeThen { extension.pick(tab, boost, isFocus = false) } }
        ListRow(
            stringResource(R.string.boost_focus),
            summary = stringResource(if (boost.focused.isEmpty()) R.string.boost_focus_summary else R.string.boost_focused),
            icon = Icons.Outlined.CenterFocusStrong,
            trailing = if (boost.focused.isEmpty()) null else ({
                TextButton({ onChange(boost.copy(focused = emptyList())) }) { Text(stringResource(R.string.zap_show_all)) }
            }),
        ) { closeThen { extension.pick(tab, boost, isFocus = true) } }
        PanelRow {
            OutlinedTextField(
                boost.css,
                { onChange(boost.copy(css = it)) },
                Modifier.fillMaxWidth(),
                textStyle = TextStyle(fontFamily = FontFamily.Monospace),
                label = { Text(stringResource(R.string.boost_css)) },
                maxLines = 12,
            )
        }
    }

    Group {
        SwitchRow(stringResource(R.string.boost_only_dark), boost.onlyInDark) { onChange(boost.copy(onlyInDark = it)) }
        ListRow(stringResource(R.string.boost_share), icon = Icons.Outlined.Share, enabled = !boost.isEmpty) { isSharing = true }
        ListRow(stringResource(R.string.boost_delete), icon = Icons.Outlined.Delete) { isDeleting = true }
    }

    if (isSharing) ShareBoost(app, boost) { isSharing = false }
    if (isDeleting) Question(
        stringResource(R.string.delete_title, boost.name),
        stringResource(R.string.delete),
        isDestructive = true,
        onAnswer = {
            isDeleting = false
            if (it) {
                app.hilal.boosts.remove(boost)
                onBack()
            }
        },
    )
}

private val TextCase.example: String
    get() = when (this) {
        TextCase.None -> "–"
        TextCase.Capitalize -> "Aa"
        TextCase.Uppercase -> "AA"
        TextCase.Lowercase -> "aa"
    }

private val TextCase.label: Int
    get() = when (this) {
        TextCase.None -> R.string.boost_case_none
        TextCase.Capitalize -> R.string.boost_case_capitalize
        TextCase.Uppercase -> R.string.boost_case_uppercase
        TextCase.Lowercase -> R.string.boost_case_lowercase
    }
