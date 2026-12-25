package com.vastsea.hilal.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.browser.WorkspaceIcon
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.components.ColorDots
import com.vastsea.hilal.ui.components.OptionRow
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.SwitchRow
import com.vastsea.hilal.ui.components.group
import com.vastsea.hilal.ui.components.screenBackground
import com.vastsea.hilal.ui.settings.BarPositionOption
import com.vastsea.hilal.ui.settings.ProtectionOptions
import com.vastsea.hilal.ui.settings.StyleOptions

/** A few choices before the first page. All of them are in the settings too. */
@Composable
fun WelcomeScreen(hilal: HilalApplication) {
    val settings = hilal.settings
    val tabs = hilal.tabs
    var addsWorkspaces by rememberSaveable { mutableStateOf(tabs.workspaces.size == 1) }
    val work = stringResource(R.string.icon_work)
    val study = stringResource(R.string.icon_school)

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize().screenBackground().safeDrawingPadding(),
    ) {
        LazyColumn(
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.weight(1f).widthIn(max = 640.dp),
        ) {
            item { Welcome() }
            group({ stringResource(R.string.settings_appearance) }) {
                StyleOptions(settings)
                PanelRow {
                    Text(stringResource(R.string.color))
                    ColorDots(tabs.workspace.color) {
                        settings.accentMode = AccentMode.Workspace
                        tabs.update(tabs.workspace.copy(color = it))
                    }
                }
                BarPositionOption(settings)
            }
            group({ stringResource(R.string.settings_protection) }) { ProtectionOptions(settings) }
            group({ stringResource(R.string.search_engine) }) {
                for (engine in hilal.search.engines) OptionRow(engine.name, engine == hilal.search.engine, hostOf(engine.searchUrl)) {
                    settings.searchEngine = engine.name
                }
            }
            if (tabs.workspaces.size == 1) group({ stringResource(R.string.workspaces) }) {
                SwitchRow(
                    stringResource(R.string.welcome_workspaces),
                    addsWorkspaces,
                    summary = stringResource(R.string.welcome_workspaces_summary),
                ) { addsWorkspaces = it }
            }
        }
        Button(
            onClick = {
                if (addsWorkspaces && tabs.workspaces.size == 1) {
                    tabs.add(Workspace(work, WorkspaceIcon.Work, WorkspaceColor.Turquoise, isolated = true))
                    tabs.add(Workspace(study, WorkspaceIcon.School, WorkspaceColor.Green, isolated = true))
                }
                settings.welcomeDone = true
            },
            contentPadding = ButtonDefaults.MediumContentPadding,
            modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(16.dp),
        ) { Text(stringResource(R.string.welcome_start), style = MaterialTheme.typography.titleMedium) }
    }
}

@Composable
private fun Welcome() = Column(
    verticalArrangement = Arrangement.spacedBy(12.dp),
    modifier = Modifier.padding(start = 8.dp, top = 24.dp, end = 8.dp),
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.size(80.dp).background(MaterialTheme.colorScheme.primaryContainer, MaterialShapes.Cookie9Sided.toShape()),
    ) { Image(painterResource(R.drawable.ic_hilal_logo), contentDescription = null, Modifier.size(48.dp)) }
    Text(
        stringResource(R.string.welcome_title),
        style = MaterialTheme.typography.displaySmallEmphasized,
        modifier = Modifier.semantics { heading() },
    )
    Text(stringResource(R.string.welcome_text), color = MaterialTheme.colorScheme.onSurfaceVariant)
}
