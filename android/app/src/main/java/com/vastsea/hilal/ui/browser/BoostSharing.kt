package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R
import com.vastsea.hilal.data.Boost
import com.vastsea.hilal.data.BoostLink
import com.vastsea.hilal.data.SharedBoost
import com.vastsea.hilal.data.covers
import com.vastsea.hilal.data.fetchBoost
import com.vastsea.hilal.data.shareBoost
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.Question
import java.io.IOException
import kotlinx.coroutines.launch

/** Puts [boost] on the website and shares its address. */
@Composable
fun ShareBoost(app: AppState, boost: Boost, onClosed: () -> Unit) {
    var author by remember { mutableStateOf("") }
    var isBusy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    Question(
        stringResource(R.string.boost_share),
        stringResource(R.string.share),
        isComplete = !isBusy,
        onAnswer = { share ->
            if (!share) onClosed() else scope.launch {
                isBusy = true
                try {
                    app.share(shareBoost(boost, author))
                } catch (_: IOException) {
                    app.say(R.string.boost_share_failed)
                }
                onClosed()
            }
        },
    ) {
        Text(stringResource(R.string.boost_share_text))
        LabeledField(author, stringResource(R.string.boost_share_author)) { author = it.take(40) }
        if (isBusy) LinearProgressIndicator(Modifier.fillMaxWidth())
    }
}

/** Asks whether to add the Boost that a [link] brings. */
@Composable
fun SharedBoostQuestion(app: AppState, link: BoostLink) {
    val hilal = app.hilal
    var shared by remember { mutableStateOf(if (link is BoostLink.Whole) SharedBoost(link.boost) else null) }
    var hasFailed by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        if (link is BoostLink.Shared) try {
            shared = fetchBoost(link.id)
        } catch (_: IOException) {
            hasFailed = true
        }
    }

    val boost = shared?.boost
    Question(
        when {
            hasFailed -> stringResource(R.string.boost_shared_failed)
            boost == null -> stringResource(R.string.boost_shared_loading)
            else -> stringResource(R.string.boost_shared, boost.name.ifBlank { stringResource(R.string.boost_new_name) }, boost.host)
        },
        if (boost == null) null else stringResource(R.string.boost_get),
        cancel = stringResource(if (hasFailed) R.string.close else R.string.cancel),
        onAnswer = { add ->
            hilal.tabs.sharedBoost = null
            if (add && boost != null) {
                hilal.boosts.save(boost)
                val tab = hilal.tabs.active
                if (tab == null || !boost.host.covers(hostOf(tab.url))) {
                    app.open("https://${boost.host}", if (tab?.isBlank == true) Target.ActiveTab else Target.NewTab)
                }
            }
        },
    ) {
        if (boost == null) {
            if (!hasFailed) LinearProgressIndicator(Modifier.fillMaxWidth())
            return@Question
        }
        shared?.preview?.let {
            Image(it, contentDescription = null, Modifier.fillMaxWidth().clip(MaterialTheme.shapes.medium), contentScale = ContentScale.FillWidth)
        }
        shared?.author?.ifBlank { null }?.let { Text(stringResource(R.string.boost_by, it)) }
        Text(stringResource(R.string.boost_shared_text))
    }
}
