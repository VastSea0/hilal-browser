package com.vastsea.hilal

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.lifecycleScope
import com.vastsea.hilal.browser.Keys
import com.vastsea.hilal.browser.find
import com.vastsea.hilal.ui.HilalApp
import com.vastsea.hilal.ui.theme.applyLanguage
import kotlinx.coroutines.launch

private val LINK = Regex("""(https?|hilal-boost)://\S+""", RegexOption.IGNORE_CASE)

class MainActivity : ComponentActivity() {
    override fun attachBaseContext(newBase: Context) {
        super.attachBaseContext(newBase)
        applyLanguage(hilal.settings)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        splash.setKeepOnScreenCondition { !hilal.start.isCompleted }
        lifecycleScope.launch {
            hilal.start.join()
            open(intent)
        }
        setContent { HilalApp(hilal) }
    }

    override fun onStart() {
        super.onStart()
        hilal.tabs.isAppVisible = true
    }

    override fun onStop() {
        super.onStop()
        hilal.tabs.isAppVisible = false
        hilal.privateTabsUnlocked = false
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        open(intent)
    }

    /** Opens the link that another app sends, alone or in a text. */
    private fun open(intent: Intent) {
        val text = when (intent.action) {
            Intent.ACTION_VIEW -> intent.dataString
            Intent.ACTION_SEND -> intent.getStringExtra(Intent.EXTRA_TEXT)
            else -> null
        }
        val link = LINK.find(text.orEmpty()) ?: return
        hilal.tabs.openLink(link.value)
        // It must not open again when Android makes the activity anew.
        setIntent(Intent())
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val keys = Keys(event.keyCode, event.isCtrlPressed || event.isMetaPressed, event.isAltPressed, event.isShiftPressed)
        val shortcut = hilal.settings.shortcuts.find(keys) ?: return super.dispatchKeyEvent(event)
        if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) hilal.shortcuts.trySend(shortcut)
        return true
    }
}
