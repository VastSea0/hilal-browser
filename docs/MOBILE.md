# Hilal for Android

The Android app is a program of its own in `android/`. It is written in Kotlin
with Jetpack Compose and Material 3 Expressive, and shows pages with GeckoView,
Mozilla's version of Firefox's engine for apps. It shares ideas, colors and
Boosts with the desktop browser, but no code.

## Build and test

You need JDK 17 or newer and the Android SDK; Android Studio brings both.

```bash
cd android
./gradlew installRelease         # onto the connected phone
./gradlew testReleaseUnitTest
```

Without Hilal's key, builds are signed with your debug key. Android then refuses
to install them over a Hilal from GitHub, so uninstall that first.

`.github/workflows/android-ci.yml` runs for every push that touches the app. It
builds the app for phones (artifact `hilal-android`) and uses it on an emulator
with real taps and keys (screenshots in the artifact `android-smoke`). To run
that test on an emulator of your own:

```bash
./gradlew assembleRelease -Philal.abi=x86_64
python3 ../scripts/ci/android-smoke.py app/build/outputs/apk/release/app-release.apk
```

When you change something people see, extend the test and look at the
screenshots.

New versions of GeckoView carry Mozilla's security fixes. Every day
`.github/workflows/engine-watch.yml` looks for one, tests the app with it on a
`geckoview/<version>` branch and opens an issue.

## Where things are

In `android/app/src/main/java/com/vastsea/hilal/`:

| Folder | What it does |
|---|---|
| `gecko/` | Starts GeckoView. `assets/geckoview-config.yaml` has the settings that never change, `GeckoSetup.kt` those of the protection levels. |
| `browser/` | Tabs, workspaces and what pages ask for. Only `TabStore` opens and closes tabs and writes `tabs.json`. |
| `data/` | Settings, history, bookmarks, the new tab page and Boosts. |
| `search/` | What the address bar finds: search engines, bangs and suggestions. |
| `live/` | [Live updates](ANDROID-LIVE-UPDATES.md), and the bridge to the built-in extension in `assets/extensions/hilal-live/`, which puts Boosts into pages. |
| `addons/` | Add-ons and their updates. uBlock Origin comes with the app. |
| `ui/` | The screens. `ui/components/` has every row, sheet and menu once, `ui/theme/` the colors and the vibration. |

Some rules keep it consistent:

- The solid and the glass style are two looks of the same components. Only
  `ui/components/` knows which one is on.
- `TonalPalette.kt` calculates Material's colors from the accent in the same
  tones as the desktop, and `BoostLook.kt` recolors a page like the desktop's
  `BoostColors.cpp`. `BoostTest.kt` compares the results.
- The app vibrates only on a long press and when a swipe has gone far enough.
- English texts are in `res/values/strings.xml`, Turkish ones in
  `res/values-tr/strings.xml`. Every text needs both.
- Choices are saved as their position in the list, so add new ones at the end.

## Release

1. Write what is new into `android/changelog.md`, under a heading like
   `## [2.4.0] - 2027-01-15`. It becomes the text of the release.
2. Push a tag:

   ```bash
   git tag android-v2.4.0
   git push origin android-v2.4.0
   ```

`.github/workflows/android-release.yml` then publishes a signed APK as a GitHub
release and keeps the AAB for Google Play as a workflow artifact. A tag with an
ending such as `android-v2.4.0-beta.1` makes a pre-release. The version code is
`MAJOR * 10000 + MINOR * 100 + PATCH`.

The workflow needs these repository secrets:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -i hilal-upload-key.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Password of the keystore |
| `ANDROID_KEY_ALIAS` | Name of the key, if it is not `hilal-upload` |
| `ANDROID_KEY_PASSWORD` | Password of the key, if it is not that of the keystore |

[playstore/](../playstore/README.md) has the texts and pictures for Google Play.
