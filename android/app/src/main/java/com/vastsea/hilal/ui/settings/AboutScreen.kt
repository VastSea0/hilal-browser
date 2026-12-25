package com.vastsea.hilal.ui.settings

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Spacer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.BugReport
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.NewReleases
import androidx.compose.material.icons.outlined.PrivacyTip
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.R
import com.vastsea.hilal.data.WEBSITE
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.group
import org.mozilla.geckoview.BuildConfig.MOZILLA_VERSION

private const val REPOSITORY = "https://github.com/VastSea0/hilal-browser"

@Composable
fun AboutScreen(onBack: () -> Unit, onOpenLicenses: () -> Unit, onOpenPage: (String) -> Unit) =
    ListScreen(stringResource(R.string.settings_about), onBack) {
        item {
            Column(
                verticalArrangement = Arrangement.spacedBy(4.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp),
            ) {
                Image(
                    painterResource(R.drawable.ic_hilal_logo),
                    contentDescription = null,
                    Modifier.background(MaterialTheme.colorScheme.primaryContainer, MaterialShapes.Cookie9Sided.toShape()).padding(20.dp).size(56.dp),
                )
                Spacer(Modifier.height(8.dp))
                Text(stringResource(R.string.app_name), style = MaterialTheme.typography.headlineMediumEmphasized)
                Text(
                    stringResource(R.string.about_versions, BuildConfig.VERSION_NAME, MOZILLA_VERSION.substringBefore(".2")),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        group({ null }) {
            ListRow(stringResource(R.string.about_changes), icon = Icons.Outlined.NewReleases) { onOpenPage("$WEBSITE/changelog") }
            ListRow(stringResource(R.string.boost_gallery), icon = Icons.Outlined.AutoFixHigh) { onOpenPage("$WEBSITE/boosts") }
            ListRow(stringResource(R.string.about_report), icon = Icons.Outlined.BugReport) { onOpenPage("$REPOSITORY/issues") }
            ListRow(stringResource(R.string.about_privacy_policy), icon = Icons.Outlined.PrivacyTip) { onOpenPage("$WEBSITE/privacy") }
            ListRow(stringResource(R.string.about_source), icon = Icons.Outlined.Code) { onOpenPage(REPOSITORY) }
            ListRow(stringResource(R.string.about_licenses), icon = Icons.Outlined.Description, onClick = onOpenLicenses)
        }
    }

private class Work(val name: String, val author: String, val license: String, val url: String)

/** THIRD_PARTY_NOTICES.md in the repository has the same list. */
private val WORKS = listOf(
    Work("Hilal", "Egehan Kahraman", "MPL-2.0", REPOSITORY),
    Work("GeckoView", "Mozilla", "MPL-2.0", "https://github.com/mozilla-firefox/firefox"),
    Work("uBlock Origin", "Raymond Hill", "GPL-3.0", "https://github.com/gorhill/uBlock"),
    Work("AndroidX, Jetpack Compose, Material 3, Room", "The Android Open Source Project", "Apache-2.0", "https://developer.android.com/jetpack/androidx"),
    Work("Backdrop, Shapes", "Kyant", "Apache-2.0", "https://github.com/Kyant0/AndroidLiquidGlass"),
    Work("Kotlin", "JetBrains", "Apache-2.0", "https://github.com/JetBrains/kotlin"),
    Work("Material Icons", "Google", "Apache-2.0", "https://github.com/google/material-design-icons"),
)

@Composable
fun LicensesScreen(onBack: () -> Unit, onOpenPage: (String) -> Unit) =
    ListScreen(stringResource(R.string.about_licenses), onBack) {
        group(null, WORKS, { it.name }) { work, shapes ->
            ListRow(work.name, summary = "${work.author} · ${work.license}", shapes = shapes) { onOpenPage(work.url) }
        }
    }
