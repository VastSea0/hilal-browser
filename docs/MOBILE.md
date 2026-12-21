# Hilal Android — Architecture and Developer Guide

Hilal Android is a GeckoView browser with a Jetpack Compose interface supporting both Material 3
Expressive (`androidx.compose.material3` 1.5, `MaterialExpressiveTheme`, `MotionScheme.expressive()`)
and Liquid Glass (`UiStyle.LiquidGlass`).

- Package: `com.vastsea.hilal`
- Min SDK 26, target SDK 36, compile SDK 37
- Engine: `org.mozilla.geckoview:geckoview-omni` (GeckoView 153)

## 1. Project structure

```
android/app/src/main/java/com/vastsea/hilal/
├── HilalApplication.kt     # AppContainer: single GeckoRuntime, Room database, stores, shortcut & share buses
├── MainActivity.kt         # Splash, intents (VIEW/SEND/hilal-boost/boost share links), hardware shortcut dispatch, per-app locale
├── gecko/GeckoProvider.kt  # Zero-telemetry geckoview-config.yaml + Balanced / Strict / Maximum engine hardening profiles
├── browser/
│   ├── Tab.kt              # TabState (pinned, folderId, siteThemeColor, PageLoadError) + GeckoSession wrapper
│   ├── Workspace.kt        # Container-isolated Workspaces and colored, collapsible TabFolders
│   ├── TabStore.kt         # Tabs, pinned tiles, tab folders, Split View, session persistence, Maximum profile enforcement
│   ├── KeyboardShortcuts.kt# Desktop-aligned hardware keyboard shortcuts + custom override serializer
│   └── PageRequest.kt      # Prompts, permissions, and context menus waiting for the user
├── data/                   # Room v2 (history, bookmarks with folders, downloads), Multi-Boost engine, BoostShareClient, SettingsRepository
├── search/                 # 25+ desktop-parity !bangs (with queryless homeUrl), custom engines/bangs, omni-search commands/tabs/workspaces
├── downloads/              # Streams Gecko responses into MediaStore Downloads
├── addons/                 # WebExtensions: bundled uBlock Origin, install prompts, daily and manual updates, action popups
├── live/                   # Opt-in signed site-fix bundle and local hilal-live WebExtension bridge (Boosts, Multi-Zap, Focus, Auto-Boost, theme-color)
└── ui/
    ├── HilalApp.kt         # OKLCH workspace tonal theme engine, per-app live localization, predictive-back navigation, Welcome & Boost share dialogs
    ├── theme/              # TonalPaletteGenerator (OKLCH), AppLocaleManager, Haptics (the only place that vibrates)
    ├── glass/              # Liquid Glass backdrop shader surfaces, drawers, segmented controls, and iOS overscroll
    ├── browser/            # BrowserScreen (Split View, Compact Mode, Top/Bottom bar, Wide Sidebar & Top Strip), BoostSheet (Color Wheel),
    │                       # ColorPanelSheet, WelcomeScreen, ErrorPageOverlay, AddressBar, AddressEditor, TabOverview, StartPage
    ├── library/            # History, Bookmarks (with folders & HTML folder import/export), Downloads
    └── settings/           # Settings, BoostGalleryScreen, AboutScreen & OpenSourceLicensesScreen, KeyboardShortcutsScreen, AddonsScreen
```

## 2. Feature parity with Hilal Desktop

- **Full Boosts System**: Multiple named Boosts per domain with individual toggles, quick presets
  (`Calm reading`, `Night owl`, `Big type`), an interactive primary/secondary OKLCH Color Wheel with
  Shuffle, Smart Invert, Auto Theme, `Color the browser` (`tintBrowser`), `Only in dark mode`
  (`nightOnly`), Contrast/Brightness/Original Saturation sliders, Typography (Original, System,
  Charter, Georgia, Google Sans, Monospace, size stepper, text case), Focus Mode picker, multi-element
  Zap session (live counter, Undo, Unzap all, Done, optional dissolve animation), Custom CSS with
  quick-toggle snippets, Automatic Boosts (`Off` / `Compatible` / `All` + per-domain exclusions),
  `https://hilal-browser.vercel.app/api/boosts` web sharing with offline `hilal-boost://v1/` fallback,
  in-browser `/boost/<id>` preview & one-tap install dialog, and the in-app Community Boosts gallery.
- **Workspaces, Dynamic Theme Engine, Pinned Tabs & Tab Folders**: Switching workspaces recolors the
  entire browser shell immediately via `TonalPaletteGenerator`. Supports Workspace accent, Custom
  global accent, Android 12+ Wallpaper colors, and `Follow Site Color` (`<meta name="theme-color">`
  and dominant page hue). Includes a 1-tap Color Panel, container-isolated workspace cookies,
  shared Pinned Tabs tiles, and collapsible colored Tab Folders.
- **Flexible Layout & Split View**: Address bar at the bottom or top, Compact Mode for edge-to-edge
  reading, Split View (two live tabs side-by-side on tablets/landscape or stacked in portrait with a
  draggable divider, active pane focus, and pane swap), and a collapsible Vertical Sidebar and/or
  Top Tab Strip on wide screens (`>= 600.dp`).
- **Search Bar for Everything & Bangs**: Searches open tabs across workspaces, switches workspaces,
  executes 18 browser commands, filters bookmarked folders, and matches desktop `HilalBangs.sys.mjs`
  1:1 including queryless `!bang` home navigation (such as `!w` or `!gh`).
- **Balanced, Strict & Maximum Privacy Profiles**: Full GeckoView and delegate enforcement matching
  `docs/PRIVACY_LEVELS.md`, upfront breakage warnings, runtime restart prompt when low-level engine
  flags change, and an explicit "What Hilal does not promise" section.
- **Welcome Tour, Localization, Error Pages, Bookmark Folders & Hardware Shortcuts**: 5-step first-run
  Welcome tour, in-app System / English / Turkish language picker, custom Material 3 Expressive &
  Liquid Glass error pages, Room v2 bookmark folders with Netscape HTML folder import/export, rich
  About & Open-Source Licenses viewer, and customizable hardware keyboard shortcuts for tablets, DeX,
  and Bluetooth keyboards.

## 3. Interaction model

The address bar sits at the bottom by default (or at the top if chosen in Layout settings). In
bottom mode it floats over the page; Gecko is told its height through
`GeckoView.setDynamicToolbarMaxHeight()` and how much of it currently covers the page through
`setVerticalClipping()`, so fixed-position page elements stay above it. It hides while scrolling
down and returns on any upward scroll.

The pill in the bar carries all gestures (`ui/browser/BarGestures.kt`). The axis of a drag is
decided once, when the finger leaves the touch slop, so gestures never compete:

| Gesture | Result |
|---|---|
| Tap | Omni-search & address editor (URLs, open tabs, workspaces, commands, `!bangs`) |
| Swipe left / right | Next / previous tab; the page follows the finger and the neighbour slides in |
| Swipe toward page | Tab overview with workspaces, pinned tiles, and collapsible tab folders |
| Long press | Quick actions: paste and go, copy, share, edit |

Haptics (`ui/theme/Haptics.kt`) fire only when a drag crosses its commit point, on long press, and
on refusals. Taps never vibrate. Motion uses `MotionScheme.expressive()` springs throughout.

## 4. Building and testing from source

Prerequisites: JDK 17 or newer, Android SDK with platform 36/37.

```bash
cd android
./gradlew testDebugUnitTest  # JVM unit tests (zero-reporting YAML, privacy profiles, Boosts, bangs, folders, shortcuts, HTML bookmarks)
./gradlew assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # R8-minified release APK
./gradlew bundleRelease      # app/build/outputs/bundle/release/app-release.aab
```

Release builds are signed with `app/hilal-upload-key.jks` when it exists and `KEYSTORE_PASSWORD` is
set (`KEY_ALIAS` and `KEY_PASSWORD` are optional); otherwise they fall back to the debug key.

## 5. Releases

`.github/workflows/android-ci.yml` builds a debug APK for every push that touches `android/`;
the APK is kept as a workflow artifact for 14 days.

`.github/workflows/android-release.yml` runs when a tag `android-vMAJOR.MINOR.PATCH` is pushed
(a suffix such as `-beta.1` makes a pre-release). It:

1. derives `versionName` from the tag and `versionCode` as `MAJOR*10000 + MINOR*100 + PATCH`,
2. builds a release APK and AAB signed with the upload key, and refuses to publish if the key
   is missing or the APK ends up debug-signed,
3. publishes a GitHub release with the APK and its SHA-256, using
   `android/release-notes/<version>.md` as the notes when it exists,
4. keeps the AAB as a workflow artifact for uploading to Google Play.

```bash
git tag android-v2.0.0
git push origin android-v2.0.0
```

Required repository secrets:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -i hilal-upload-key.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (defaults to `hilal-upload`) |
| `ANDROID_KEY_PASSWORD` | Key password (defaults to the keystore password) |

## 6. Privacy and zero telemetry

- Neither the desktop browser nor Hilal for Android sends any telemetry, installation IDs,
  daily usage pings, crash reports, or usage statistics. Legacy preference keys from 1.x builds
  are purged automatically on upgrade.
- Engine-level Mozilla reporting, studies, Normandy rollouts, crash submission, captive-portal
  checks, connectivity probes, remote SafeBrowsing download checks, ML features, and speculative
  network connections are disabled via `geckoview-config.yaml` and runtime preferences
  (`gecko/GeckoProvider.kt`).
- Browsing data (history, bookmarks, tabs, workspaces, folders, Boosts, downloads) stays on the
  device. Private tabs are never written to history or to the saved session.
- Search suggestions and signed GitHub live-update checks are off by default (opt-in) so the app
  makes zero unsolicited background network requests on startup. Search suggestions are never
  requested from private tabs.
