package com.vastsea.hilal.ui.browser

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Dns
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.GppBad
import androidx.compose.material.icons.outlined.LinkOff
import androidx.compose.material.icons.outlined.NoEncryption
import androidx.compose.material.icons.outlined.SentimentDissatisfied
import androidx.compose.material.icons.outlined.TimerOff
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.PageError
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.components.Message
import com.vastsea.hilal.ui.components.screenBackground

/**
 * Stands in the place of a page that could not be shown. [onOpenAnyway] opens a site that does not
 * support HTTPS.
 */
@Composable
fun ErrorPage(tab: Tab, error: PageError, onRetry: () -> Unit, onOpenAnyway: (() -> Unit)?, modifier: Modifier = Modifier) {
    val (icon, title, text) = when (error) {
        PageError.Offline -> Triple(Icons.Outlined.CloudOff, R.string.error_offline, R.string.error_offline_text)
        PageError.UnknownHost -> Triple(Icons.Outlined.Dns, R.string.error_unknown_host, R.string.error_unknown_host_text)
        PageError.Timeout -> Triple(Icons.Outlined.TimerOff, R.string.error_timeout, R.string.error_timeout_text)
        PageError.Refused -> Triple(Icons.Outlined.LinkOff, R.string.error_refused, R.string.error_refused_text)
        PageError.Insecure -> Triple(Icons.Outlined.GppBad, R.string.error_insecure, R.string.error_insecure_text)
        PageError.HttpsOnly -> Triple(Icons.Outlined.NoEncryption, R.string.error_https_only, R.string.error_https_only_text)
        PageError.BadAddress -> Triple(Icons.Outlined.ErrorOutline, R.string.error_bad_address, R.string.error_bad_address_text)
        PageError.Crashed -> Triple(Icons.Outlined.SentimentDissatisfied, R.string.error_crashed, R.string.error_crashed_text)
        PageError.Other -> Triple(Icons.Outlined.ErrorOutline, R.string.error_other, R.string.error_other_text)
    }
    val colors = MaterialTheme.colorScheme
    val isWarning = error == PageError.Insecure || error == PageError.HttpsOnly
    Message(
        icon,
        stringResource(title),
        stringResource(text, hostOf(tab.url).ifEmpty { tab.url }),
        Modifier.screenBackground().then(modifier),
        if (isWarning) MaterialShapes.Sunny else MaterialShapes.Cookie9Sided,
        if (isWarning) colors.errorContainer else colors.primaryContainer,
        if (isWarning) colors.onErrorContainer else colors.onPrimaryContainer,
    ) {
        if (tab.canGoBack) FilledTonalButton({ tab.session.goBack() }) { Text(stringResource(R.string.go_back)) }
        if (error == PageError.HttpsOnly && onOpenAnyway != null) {
            Button(onOpenAnyway) { Text(stringResource(R.string.open_anyway)) }
        } else {
            Button(onRetry) { Text(stringResource(R.string.try_again)) }
        }
    }
}
