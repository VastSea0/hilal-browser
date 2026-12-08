package com.vastsea.hilal

import android.app.Application
import com.vastsea.hilal.addons.AddonController
import com.vastsea.hilal.browser.ShortcutAction
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.HilalDatabase
import com.vastsea.hilal.data.NewTabRepository
import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.data.SharedBoostRef
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.gecko.GeckoProvider
import com.vastsea.hilal.live.LiveApplier
import com.vastsea.hilal.live.LiveUpdates
import com.vastsea.hilal.search.SuggestionProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoRuntime

class HilalApplication : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
    }
}

/** Process-wide singletons. Gecko allows exactly one runtime per process. */
class AppContainer(val app: Application) {
    val appScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    val settings = SettingsRepository(app)
    val bootPrivacyProfile = settings.current.privacyProfile
    val boosts = BoostRepository(app)
    val newTab = NewTabRepository(app)
    val database = HilalDatabase.create(app)
    val runtime: GeckoRuntime by lazy { GeckoProvider.create(app, bootPrivacyProfile) }
    private val _privateTabsUnlocked = MutableStateFlow(false)
    val privateTabsUnlocked: StateFlow<Boolean> = _privateTabsUnlocked.asStateFlow()

    fun setPrivateTabsUnlocked(unlocked: Boolean) {
        _privateTabsUnlocked.value = unlocked
    }

    private val _pendingSharedBoost = MutableStateFlow<SharedBoostRef?>(null)
    val pendingSharedBoost: StateFlow<SharedBoostRef?> = _pendingSharedBoost.asStateFlow()

    fun setPendingSharedBoost(ref: SharedBoostRef?) {
        _pendingSharedBoost.value = ref
    }

    private val _shortcutEvents = MutableSharedFlow<ShortcutAction>(extraBufferCapacity = 8)
    val shortcutEvents: SharedFlow<ShortcutAction> = _shortcutEvents.asSharedFlow()

    @Volatile
    var isRecordingShortcut: Boolean = false

    fun emitShortcut(action: ShortcutAction) {
        _shortcutEvents.tryEmit(action)
    }
    val downloads by lazy { DownloadController(app, database.downloads()) }
    val tabs: TabStore by lazy {
        TabStore(
            context = app,
            runtime = runtime,
            scope = appScope,
            history = database.history(),
            downloads = downloads,
            settings = settings,
            onSessionCreated = { session -> addons.bindSession(session) },
        ) { url ->
            appScope.launch { addons.install(url) }
        }
    }
    val addons: AddonController by lazy {
        AddonController(app, runtime, appScope).also { controller ->
            controller.openTab = { url, select ->
                val isPrivate = tabs.selected?.current?.isPrivate == true
                tabs.adoptSession(url, isPrivate = isPrivate, parentId = tabs.selected?.id, select = select)
            }
            controller.activeTabContext = {
                val sel = tabs.selected?.current
                val isPrivate = sel?.isPrivate == true
                val contextId = if (isPrivate || sel == null) null else tabs.workspace(sel.workspaceId)?.contextId
                isPrivate to contextId
            }
        }
    }
    val suggestions by lazy { SuggestionProvider(database.history(), database.bookmarks()) }
    val live by lazy { LiveUpdates(app, appScope) }
    val liveApplier by lazy { LiveApplier(runtime, appScope, live, boosts, settings) }
}

val android.content.Context.container: AppContainer
    get() = (applicationContext as HilalApplication).container
