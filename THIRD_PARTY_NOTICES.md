# Third-party open source

Hilal Browser is built from open source projects. This file lists each one,
what Hilal uses it for, how it is included, and its license. Hilal's own
patches, scripts and other source files are under the
[Mozilla Public License 2.0](LICENSE).

Inside the desktop browser, `about:license` lists the licenses of Firefox's
components and, under "Hilal Browser Components", the components Hilal adds.

## Desktop browser

| Project | What Hilal uses it for | How it is included | License |
|---------|------------------------|--------------------|---------|
| [Mozilla Firefox ESR](https://www.mozilla.org/firefox/enterprise/) | The whole browser engine and base UI | Built from source at the commit pinned in `upstream.lock`, with Hilal's patches and overlays from `changes/` applied on top | [MPL 2.0](https://www.mozilla.org/MPL/2.0/), plus the licenses Firefox lists in `about:license` |
| [Zen Browser](https://github.com/zen-browser/desktop) | Boosts: how they are stored, how they recolor pages, and the style sheets for Focus and fonts | Adapted source in `changes/browser/components/hilal/boosts/`; the files say so at the top | MPL 2.0 |
| [Zen Browser](https://github.com/zen-browser/desktop) | Its logo, shown when you import from it | Unmodified copy in `changes/browser/components/hilal/content/brands/` | MPL 2.0 |
| [Firefox-UI-Fix (Lepton)](https://github.com/black7375/Firefox-UI-Fix) by black7375 | Icons of menus and panels | Copies of its images in `changes/browser/components/hilal/content/icons/menu/` | MPL 2.0 |
| [Material Symbols](https://github.com/google/material-design-icons) | Icons of the window and of Settings | `changes/browser/components/hilal/content/icons/` | Apache 2.0, Copyright Google LLC |
| [uBlock Origin](https://github.com/gorhill/uBlock) by Raymond Hill | Built-in content blocker | [Signed stable release 1.78.0](https://addons.mozilla.org/firefox/downloads/file/5440433/ublock_origin-1.78.0.xpi), unmodified, in `changes/browser/app/distribution/extensions/`; its GPL text ships inside the extension | GPL 3.0 |
| [Firefox translations](https://github.com/mozilla-l10n/firefox-l10n) | Firefox's own texts in Turkish | Fetched by `scripts/l10n.py setup` and built into the browser together with Hilal's own strings | MPL 2.0 |

## Android app

| Project | What Hilal uses it for | How it is included | License |
|---------|------------------------|--------------------|---------|
| [GeckoView](https://mozilla.github.io/geckoview/) | The browser engine | Maven dependency `org.mozilla.geckoview:geckoview-omni` | MPL 2.0 |
| [AndroidX and Jetpack Compose](https://developer.android.com/jetpack/androidx) (Core, Activity, Lifecycle, Splash Screen, Compose UI, Material 3, Material Icons, Room) | App structure, UI and the local database | Gradle dependencies in `android/app/build.gradle.kts` | Apache 2.0 |
| [Backdrop](https://github.com/Kyant0/AndroidLiquidGlass) and [Shapes](https://github.com/Kyant0/Shapes) by Kyant | The glass style | Gradle dependency `io.github.kyant0:backdrop` | Apache 2.0 |
| [Kotlin](https://github.com/JetBrains/kotlin) by JetBrains | The app's language and its standard library | Gradle plugin | Apache 2.0 |
| [uBlock Origin](https://github.com/gorhill/uBlock) | Built-in content blocker | The unmodified release (1.78.0) in `android/app/src/main/assets/extensions/` | GPL 3.0 |
| [JUnit 4](https://junit.org/junit4/) and [JSON-java](https://github.com/stleary/JSON-java) | Unit tests only, not shipped | Gradle test dependencies | EPL 1.0 / Public Domain (The JSON License) |

## Website (`www/`)

| Project | What it is used for | License |
|---------|---------------------|---------|
| [React](https://react.dev) and React DOM | The site's UI | MIT |
| [Vite](https://vite.dev) and @vitejs/plugin-react | Building the site | MIT |
| [Tailwind CSS](https://tailwindcss.com) | Layout styles | MIT |
| [Material Symbols](https://github.com/google/material-design-icons) | Icons, inlined as SVG paths in `www/src/ui/icons.ts` | Apache 2.0, Copyright Google LLC |
| [@vercel/blob](https://github.com/vercel/storage) | Storing shared Boosts | Apache 2.0 |
| [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) and [Google Sans Code](https://fonts.google.com/specimen/Google+Sans+Code) | Fonts, Latin subsets served from the site itself (`www/src/fonts/`) | SIL Open Font License 1.1 |
| [NASA Images](https://images.nasa.gov) (`iss066e086973`) | The photograph of the Moon in the Boosts demo on the website (`www/public/media/crescent-horizon.webp`) | Public domain (17 U.S.C. 105) |
| TypeScript, tsx, esbuild, autoprefixer, @types/react | Development only, not shipped | Apache 2.0 / MIT |

## Updating this file

When a dependency is added, removed or updated, change the matching row here.
For anything shipped inside the desktop browser, also update the "Hilal
Browser Components" section of `about:license`
(`changes/toolkit/content/hilal-license.patch`).
