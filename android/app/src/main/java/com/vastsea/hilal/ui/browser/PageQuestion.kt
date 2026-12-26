package com.vastsea.hilal.ui.browser

import android.Manifest
import android.content.ActivityNotFoundException
import android.content.Intent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Image
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TimePicker
import androidx.compose.material3.TimePickerDialog
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.PageRequest
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.dateIn
import com.vastsea.hilal.browser.dateText
import com.vastsea.hilal.browser.timeIn
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.search.leftToRight
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.components.CheckLine
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.RadioLine
import com.vastsea.hilal.ui.components.Sheet
import java.time.LocalDate
import java.time.LocalTime
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoSession.ContentDelegate.ContextElement
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate.AlertPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.AuthPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.BeforeUnloadPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.ButtonPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.ChoicePrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.DateTimePrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.FilePrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.PopupPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.PromptResponse
import org.mozilla.geckoview.GeckoSession.PromptDelegate.RepostConfirmPrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.SharePrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.TextPrompt

/** Shows what a page asks, and gives it the answer. */
@Composable
fun PageQuestion(app: AppState, request: PageRequest) {
    val requests = app.hilal.tabs.requests

    @Composable
    fun Ask(title: String, action: Int, cancel: Int = R.string.cancel, text: String? = null, onYes: () -> Unit) = Question(
        title,
        stringResource(action),
        cancel = stringResource(cancel),
        onAnswer = {
            requests -= request
            if (it) onYes() else request.dismiss()
        },
        content = text?.let { { Text(it) } },
    )

    when (request) {
        is PageRequest.Permission -> Ask(
            stringResource(questionFor(request.kind), request.host),
            R.string.allow,
            R.string.block,
            onYes = request::allow,
        )
        is PageRequest.Media -> Ask(
            stringResource(
                when {
                    request.microphone == null -> R.string.ask_camera
                    request.camera == null -> R.string.ask_microphone
                    else -> R.string.ask_camera_microphone
                },
                request.host,
            ),
            R.string.allow,
            R.string.block,
            onYes = request::allow,
        )
        is PageRequest.SystemPermissions -> {
            val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { answers ->
                requests -= request
                // For the location, the user can also allow a rough one alone.
                val isGranted = answers.values.all { it } || answers[Manifest.permission.ACCESS_COARSE_LOCATION] == true
                if (isGranted) request.allow() else request.dismiss()
            }
            LaunchedEffect(launcher) { launcher.launch(request.permissions.toTypedArray()) }
        }
        is PageRequest.OpenApp -> Ask(stringResource(R.string.ask_other_app), R.string.open, text = stringResource(R.string.ask_other_app_text, hostOf(request.tab.url))) {
            app.openApp(request.uri)
        }
        is PageRequest.Menu -> ElementMenu(app, request.tab, request.element) { requests -= request }
        is PageRequest.Prompt -> {
            val answer = { response: PromptResponse ->
                requests -= request
                request.answer(response)
            }
            when (val prompt = request.prompt) {
                is AlertPrompt -> Question(prompt.title, stringResource(R.string.ok), { answer(prompt.dismiss()) }, cancel = null) {
                    Text(prompt.message.orEmpty())
                }
                is ButtonPrompt -> Ask(prompt.title.orEmpty(), R.string.ok, text = prompt.message) {
                    request.answer(prompt.confirm(ButtonPrompt.Type.POSITIVE))
                }
                is TextPrompt -> TextQuestion(prompt, answer)
                is AuthPrompt -> LoginQuestion(prompt, answer)
                is ChoicePrompt -> ChoiceQuestion(prompt, answer)
                is DateTimePrompt -> DateQuestion(prompt, answer)
                is FilePrompt -> FileChooser(prompt, answer)
                is SharePrompt -> LaunchedEffect(prompt) {
                    app.share(listOfNotNull(prompt.text, prompt.uri).joinToString(" "))
                    answer(prompt.confirm(SharePrompt.Result.SUCCESS))
                }
                is BeforeUnloadPrompt -> Ask(stringResource(R.string.ask_leave), R.string.leave, R.string.stay, stringResource(R.string.ask_leave_text)) {
                    request.answer(prompt.confirm(AllowOrDeny.ALLOW))
                }
                is RepostConfirmPrompt -> Ask(stringResource(R.string.ask_repost), R.string.resend, text = stringResource(R.string.ask_repost_text)) {
                    request.answer(prompt.confirm(AllowOrDeny.ALLOW))
                }
                is PopupPrompt -> Ask(stringResource(R.string.ask_popup, hostOf(request.tab.url)), R.string.allow, R.string.block, prompt.targetUri?.let(::leftToRight)) {
                    request.answer(prompt.confirm(AllowOrDeny.ALLOW))
                }
                else -> LaunchedEffect(prompt) { answer(prompt.dismiss()) }
            }
        }
    }
}

private fun questionFor(permission: Int): Int = when (permission) {
    PermissionDelegate.PERMISSION_GEOLOCATION -> R.string.ask_location
    PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION -> R.string.ask_notifications
    PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS -> R.string.ask_drm
    PermissionDelegate.PERMISSION_STORAGE_ACCESS -> R.string.ask_storage_access
    PermissionDelegate.PERMISSION_LOCAL_DEVICE_ACCESS -> R.string.ask_local_device
    PermissionDelegate.PERMISSION_LOCAL_NETWORK_ACCESS -> R.string.ask_local_network
    else -> R.string.ask_xr
}

@Composable
private fun TextQuestion(prompt: TextPrompt, onAnswer: (PromptResponse) -> Unit) {
    var text by remember { mutableStateOf(prompt.defaultValue.orEmpty()) }
    Question(prompt.title, stringResource(R.string.ok), { onAnswer(if (it) prompt.confirm(text) else prompt.dismiss()) }) {
        LabeledField(text, prompt.message.orEmpty()) { text = it }
    }
}

@Composable
private fun LoginQuestion(prompt: AuthPrompt, onAnswer: (PromptResponse) -> Unit) {
    val options = prompt.authOptions
    val hasName = options.flags and AuthPrompt.AuthOptions.Flags.ONLY_PASSWORD == 0
    var name by remember { mutableStateOf(options.username.orEmpty()) }
    var password by remember { mutableStateOf(options.password.orEmpty()) }
    Question(
        stringResource(R.string.sign_in_to, hostOf(options.uri.orEmpty())),
        stringResource(R.string.sign_in),
        {
            onAnswer(
                when {
                    !it -> prompt.dismiss()
                    hasName -> prompt.confirm(name, password)
                    else -> prompt.confirm(password)
                },
            )
        },
    ) {
        prompt.message?.ifBlank { null }?.let { Text(it) }
        if (hasName) LabeledField(name, stringResource(R.string.user_name)) { name = it }
        LabeledField(
            password,
            stringResource(R.string.password),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        ) { password = it }
    }
}

/** A choice with how deep it lies in groups. */
private fun Array<ChoicePrompt.Choice>.flat(depth: Int = 0): List<Pair<ChoicePrompt.Choice, Int>> =
    filterNot { it.separator }.flatMap { listOf(it to depth) + it.items?.flat(depth + 1).orEmpty() }

@Composable
private fun ChoiceQuestion(prompt: ChoicePrompt, onAnswer: (PromptResponse) -> Unit) {
    val choices = remember { prompt.choices.flat() }
    val isMultiple = prompt.type == ChoicePrompt.Type.MULTIPLE
    var selected by remember { mutableStateOf(choices.filter { it.first.selected }.map { it.first.id }.toSet()) }
    Question(
        prompt.title?.ifBlank { null } ?: prompt.message,
        if (isMultiple) stringResource(R.string.ok) else null,
        { onAnswer(if (it) prompt.confirm(selected.toTypedArray()) else prompt.dismiss()) },
    ) {
        LazyColumn(Modifier.heightIn(max = 420.dp)) {
            items(choices) { (choice, depth) ->
                val modifier = Modifier.padding(start = 16.dp * depth)
                when {
                    choice.items != null -> Text(choice.label, modifier.padding(top = 12.dp), style = MaterialTheme.typography.titleSmall)
                    isMultiple -> CheckLine(choice.label, choice.id in selected, modifier, !choice.disabled) {
                        selected = if (it) selected + choice.id else selected - choice.id
                    }
                    else -> RadioLine(choice.label, choice.id in selected, modifier, !choice.disabled) { onAnswer(prompt.confirm(choice.id)) }
                }
            }
        }
    }
}

private const val DAY = 24 * 60 * 60 * 1000L

/** First the day, if the field has one, and then the time. */
@Composable
private fun DateQuestion(prompt: DateTimePrompt, onAnswer: (PromptResponse) -> Unit) {
    val type = prompt.type
    val old = prompt.defaultValue.orEmpty()
    val hasTime = type == DateTimePrompt.Type.TIME || type == DateTimePrompt.Type.DATETIME_LOCAL
    var date by remember { mutableStateOf(if (type == DateTimePrompt.Type.TIME) LocalDate.EPOCH else null) }

    val dismiss = { onAnswer(prompt.dismiss()) }
    val buttons = @Composable {
        if (old.isNotEmpty()) TextButton({ onAnswer(prompt.confirm("")) }) { Text(stringResource(R.string.clear)) }
        TextButton(dismiss) { Text(stringResource(R.string.cancel)) }
    }
    val day = date
    if (day == null) {
        val first = dateIn(prompt.minValue.orEmpty(), type) ?: LocalDate.MIN
        val last = dateIn(prompt.maxValue.orEmpty(), type) ?: LocalDate.MAX
        val state = rememberDatePickerState(
            (dateIn(old, type) ?: LocalDate.now()).toEpochDay() * DAY,
            selectableDates = object : SelectableDates {
                override fun isSelectableDate(utcTimeMillis: Long) = LocalDate.ofEpochDay(utcTimeMillis / DAY) in first..last
                override fun isSelectableYear(year: Int) = year in first.year..last.year
            },
        )
        val picked = state.selectedDateMillis?.let { LocalDate.ofEpochDay(it / DAY) }
        DatePickerDialog(
            dismiss,
            confirmButton = {
                TextButton(
                    { if (hasTime) date = picked else if (picked != null) onAnswer(prompt.confirm(dateText(type, picked, LocalTime.MIN))) },
                    enabled = picked != null,
                ) { Text(stringResource(R.string.ok)) }
            },
            dismissButton = buttons,
        ) { DatePicker(state) }
        return
    }
    val time = remember { timeIn(old) ?: LocalTime.now() }
    val state = rememberTimePickerState(time.hour, time.minute)
    TimePickerDialog(
        dismiss,
        confirmButton = {
            TextButton({ onAnswer(prompt.confirm(dateText(type, day, LocalTime.of(state.hour, state.minute)))) }) { Text(stringResource(R.string.ok)) }
        },
        title = {},
        dismissButton = buttons,
    ) { TimePicker(state) }
}

@Composable
private fun FileChooser(prompt: FilePrompt, onAnswer: (PromptResponse) -> Unit) {
    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val several = result.data?.clipData
        val files = if (several == null) listOfNotNull(result.data?.data) else List(several.itemCount) { several.getItemAt(it).uri }
        onAnswer(if (files.isEmpty()) prompt.dismiss() else prompt.confirm(context, files.toTypedArray()))
    }
    LaunchedEffect(launcher) {
        val types = prompt.mimeTypes.orEmpty().filter { '/' in it }
        val intent = Intent(Intent.ACTION_GET_CONTENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(types.singleOrNull() ?: "*/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, prompt.type != FilePrompt.Type.SINGLE)
        if (types.size > 1) intent.putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
        try {
            launcher.launch(intent)
        } catch (_: ActivityNotFoundException) {
            onAnswer(prompt.dismiss())
        }
    }
}

/** What can be done with a link or a picture that was held. */
@Composable
private fun ElementMenu(app: AppState, tab: Tab, element: ContextElement, onClosed: () -> Unit) {
    val tabs = app.hilal.tabs
    val link = element.linkUri
    val picture = element.srcUri.takeIf { element.type == ContextElement.TYPE_IMAGE }
    // The address of an embedded picture is the picture itself, so it is much too long to show or copy.
    val pictureAddress = picture?.takeUnless { it.startsWith("data:") }
    fun openBeside(url: String) = tabs.newTab(url, tab.isPrivate, select = false, parent = tab)

    Sheet(onClosed) { closeThen ->
        (element.title ?: (link ?: pictureAddress)?.let(::leftToRight))?.let {
            Text(it, Modifier.padding(horizontal = 8.dp), maxLines = 3, style = MaterialTheme.typography.titleSmall)
        }
        if (link != null) Group {
            ListRow(stringResource(R.string.open_in_new_tab), icon = Icons.Outlined.Add) { closeThen { openBeside(link) } }
            if (!tab.isPrivate) ListRow(stringResource(R.string.open_in_private_tab), icon = Icons.Outlined.VisibilityOff) {
                closeThen { app.newTab(link, isPrivate = true) }
            }
            ListRow(stringResource(R.string.copy_link), icon = Icons.Outlined.ContentCopy) { closeThen { app.copy(link) } }
            ListRow(stringResource(R.string.share), icon = Icons.Outlined.Share) { closeThen { app.share(link) } }
        }
        if (picture != null) Group {
            if (pictureAddress != null) ListRow(stringResource(R.string.image_open), icon = Icons.Outlined.Image) { closeThen { openBeside(picture) } }
            ListRow(stringResource(R.string.image_save), icon = Icons.Outlined.Download) { closeThen { tabs.download(picture, tab) } }
            if (pictureAddress != null) ListRow(stringResource(R.string.image_copy_link), icon = Icons.Outlined.ContentCopy) { closeThen { app.copy(picture) } }
        }
    }
}
