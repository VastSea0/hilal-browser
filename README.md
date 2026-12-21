# Hilal Browser

<p align="center">
  <img src="changes/browser/branding/hilal/default128.png" alt="Hilal Browser logo" width="128" height="128" />
</p>

<p align="center">
  <a href="https://github.com/VastSea0/hilal-browser/releases"><img src="https://img.shields.io/github/v/release/VastSea0/hilal-browser?style=flat-square&label=release" alt="Latest release" /></a>
  <a href="https://github.com/VastSea0/hilal-browser/actions/workflows/verify-patches.yml"><img src="https://img.shields.io/github/actions/workflow/status/VastSea0/hilal-browser/verify-patches.yml?branch=main&style=flat-square&label=patches" alt="Patch verification" /></a>
  <!-- L10N-BADGE:START -->
  <a href="docs/TRANSLATING.md"><img src="https://img.shields.io/badge/languages-2-2ea44f?style=flat-square" alt="Supported languages: 2" /></a>
  <!-- L10N-BADGE:END -->
  <a href="https://discord.gg/JZJ4tmPHFw"><img src="https://img.shields.io/badge/Discord-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/VastSea0/hilal-browser?style=flat-square" alt="License" /></a>
</p>

<p align="center">
  <img src="media/features/images/sidebar-layout.webp" alt="Hilal with its tabs in the sidebar: pinned sites as tiles, tab groups as folders and the page floating on the workspace's color" width="800" />
</p>

<p align="center">
  <img src="www/public/screens/android-dark-start.webp" alt="Hilal for Android start page" width="200" />
  <img src="www/public/screens/android-dark-page.webp" alt="Browsing with Hilal for Android" width="200" />
  <img src="www/public/screens/android-dark-tabs.webp" alt="Hilal for Android tab overview" width="200" />
</p>

Hilal is an experimental desktop browser built on Firefox ESR. It combines isolated workspaces, a Material 3 Expressive interface, and configurable privacy profiles while retaining Gecko and Firefox extension compatibility.

The project is in alpha and was previously developed as Huma Browser.

[Download Hilal](https://hilal-browser.vercel.app/download) · [Switch from Arc, Zen or Helium](https://hilal-browser.vercel.app/switch)

## Features

### Interface

- Material 3 Expressive shell with its own top bar, address bar, sidebar, menu and color panel
- Vertical sidebar tabs, a horizontal tab strip, or both, switchable at any time
- Split view: two tabs side by side, from the tab's context menu
- Light, dark, and system themes with per-workspace or global accent colors
- Material 3 Expressive shapes on the new tab page, the About dialog and error pages
- Settings, the About dialog and Firefox's own panels restyled to match

### Colors and Boosts

- Boosts restyle any site: recolor it without touching images, turn it dark, change its font and text size, zap elements away, or keep only what matters with Focus
- Boosts can be shared as a link and can color the browser while their site is open
- Automatic boosts recolor sites you have not boosted, on every site or only where it fits
- The browser can take each site's own color, from its theme color or a guess from its design

### Workspaces

- Separate container context for each workspace
- Optional shared pinned tabs and tab groups
- Workspace creation, switching, and visibility controls
- First-run setup for theme, tab layout, workspaces, privacy level, search engine, and pinned sites
- Import from Arc on macOS and Windows: Spaces become workspaces, pinned tabs and Favorites become pinned tabs, and pinned folders are saved in bookmarks

### Browser controls

- Custom and built-in search bangs in the address bar
- Editable keyboard shortcuts for Hilal actions and Firefox commands
- Balanced, Strict, and Maximum local privacy profiles
- Widevine and PlayReady DRM support where platform rules allow without commercial signing (see [docs/DRM.md](docs/DRM.md))
- uBlock Origin included by default
- Zero telemetry or usage statistics on desktop and Android

Privacy profiles are hardening presets, not anonymity modes; they do not hide your public IP address.

## See it in action

| | |
|---|---|
| <img src="media/features/images/sidebar-layout-dark.webp" alt="Hilal in dark mode with tabs and folders in the sidebar" /> | <img src="media/features/images/search-bar.webp" alt="The search bar over a page, offering browser actions, a search and an open tab" /> |
| **Tabs in folders.** Tabs live in the sidebar, pinned sites become tiles and tab groups become folders. The frame takes the workspace's color, in light or dark. | **A search bar for everything.** A new tab opens a search bar over the page that also runs browser actions and switches workspaces. |
| <img src="media/features/images/boosts-menu.webp" alt="The Boosts menu listing three Boosts for Wikipedia" /> | <img src="media/features/images/settings.webp" alt="Hilal's Look and feel settings in dark mode" /> |
| **Boosts.** Recolor any site, turn it dark, change its font and size, then share it as a link. Every Boost for a site is one switch away. [Video](media/features/videos/03-boosts.mp4) | **Settings** open each page on a shape of its own, in the workspace's color, Firefox's own panes included. [Video](media/features/videos/05-settings.mp4) |
| <img src="media/features/images/color-panel.webp" alt="The color panel with accent colors, site colors and automatic boosts" /> | <img src="media/features/images/menu.webp" alt="Hilal's Material 3 Expressive menu" /> |
| **Colors that follow you.** Each workspace has an accent color; the palette button also lets the browser take each site's own color. [Video](media/features/videos/02-colors.mp4) | **A menu of its own,** with sub pages for tools and help. [Video](media/features/videos/04-menu-sidebar-layouts.mp4) |
| <img src="media/features/images/horizontal-tabs.webp" alt="Hilal with horizontal tabs and folders as chips" /> | <img src="media/features/images/welcome.webp" alt="The first page of Hilal's welcome" /> |
| **Tabs your way:** in a sidebar, along the top, or both. | **A one-minute welcome:** theme, layout, privacy, search and starter workspaces. [Video](media/features/videos/01-welcome.mp4) |

More images and videos, and what each one shows, are in [media/features](media/features/README.md).

## Android

Hilal for Android is a standalone GeckoView browser with both Material 3
Expressive and Liquid Glass interfaces, bringing Hilal's desktop feature set to
phones, foldables, and tablets:

- Full Boosts system with multiple named Boosts per site, interactive Color
  Wheel, Smart Invert, Focus mode, multi-element Zap, Automatic Boosts,
  `/boost/<id>` web and offline sharing, and the in-app Community Boosts gallery
- Container-isolated Workspaces that dynamically recolor the browser shell, a
  1-tap Color Panel (including Follow Site Color), shared Pinned Tabs, and
  collapsible colored Tab Folders
- Split View (two live tabs side-by-side or stacked), Compact Mode, top or
  bottom gesture address bar, and a collapsible Vertical Sidebar and Top Tab
  Strip on wide screens
- Omni-search address bar (open tabs across workspaces, workspace switching,
  browser commands, and all 25+ desktop `!bangs`), Balanced / Strict / Maximum
  privacy profiles with bundled uBlock Origin, a 5-step Welcome tour, in-app
  English/Turkish picker, bookmark folders, custom error pages, and editable
  hardware keyboard shortcuts

Its code lives in [`android/`](android/); see [docs/MOBILE.md](docs/MOBILE.md).

Neither the desktop browser nor the Android app sends any telemetry or usage
statistics. See the [privacy policy](https://hilal-browser.vercel.app/privacy.html)
for details.

## Download

Desktop and Android downloads are available from the
[releases page](https://github.com/VastSea0/hilal-browser/releases) and the
[website](https://hilal-browser.vercel.app).

**macOS:** Hilal is not signed by Apple, so macOS may say the app is damaged.
After dragging it into Applications, run this once in Terminal:

```bash
xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"
```

See [docs/INSTALL-MACOS.md](docs/INSTALL-MACOS.md) for details.

### Package managers

Package managers keep Hilal up to date themselves, so Hilal's own updater is
turned off when it comes from Scoop or the AUR.

```bash
# Windows, with Scoop
scoop bucket add hilal https://github.com/VastSea0/hilal-browser
scoop install hilal/hilal-browser

# macOS (Apple silicon), with Homebrew
brew tap vastsea0/hilal https://github.com/VastSea0/hilal-browser
brew install --cask vastsea0/hilal/hilal-browser
```

## Build from source

Install the [Firefox build prerequisites](https://firefox-source-docs.mozilla.org/setup/index.html) for your platform first. Rust is also required to compile the `hil` patch manager.

```bash
git clone https://github.com/VastSea0/hilal-browser.git
cd hilal-browser

cargo build --release --manifest-path hil/Cargo.toml
mkdir -p bin
cp hil/target/release/hil bin/hil

./bin/hil setup
./bin/hil apply
```

Then run the build script for your platform:

```bash
scripts/build-macos.sh
scripts/build-linux.sh
```

On Windows, use `.\scripts\build-windows.ps1`. See [docs/BUILD-WINDOWS.md](docs/BUILD-WINDOWS.md) for the required environment and setup steps.

## Development

This repository contains the Hilal-specific patches, overlays, and build tooling. The Firefox source checkout is created in the gitignored `engine/` directory.

```text
changes/        patches and overlay files
manifest.toml   patch and overlay order
upstream.lock   pinned Firefox revision
engine/         local Firefox checkout
```

Source changes are made in `engine/`. Run `./bin/hil refresh` afterward to regenerate the files under `changes/`, then review and commit those files in this repository.

The complete patch workflow, including conflict resolution, is documented in [docs/WORKFLOW.md](docs/WORKFLOW.md). Other build, release, localization, and upstream sync notes live in [`docs/`](docs/).

## Translations

<!-- L10N-STATUS:START -->
Hilal currently tracks **2 languages** (1 translation(s) plus the English source) across **1688 custom strings** (Desktop: 637, Android: 546, Website: 505).

| Language | Code | Status | Desktop | Android | Website | Overall |
| --- | --- | --- | --- | --- | --- | --- |
| English (US) | `en-US` | Source | 100% (637/637) | 100% (546/546) | 100% (505/505) | 100% |
| Turkish (Türkçe) | `tr` | Shipped | 100% (637/637) | 100% (546/546) | 100% (505/505) | 100% |
<!-- L10N-STATUS:END -->

Help translate Hilal into your language without cloning or compiling Firefox.
See the [Translator Guide](docs/TRANSLATING.md) to scaffold a new locale from
English, or open a
[Translation issue](https://github.com/VastSea0/hilal-browser/issues/new?template=translation.yml)
to claim a language or report a translation fix.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and
report security issues as described in [SECURITY.md](SECURITY.md). Questions
and discussion happen on [Discord](https://discord.gg/JZJ4tmPHFw).

Found a bug? [Hilal Bug Reporter](https://hilal-browser.vercel.app/report)
gathers your Hilal version, system and profile details, takes your notes and
screenshots, and sends them to us encrypted or as a file you can share. See
[docs/BUG-REPORTER.md](docs/BUG-REPORTER.md).

## Star History

<a href="https://www.star-history.com/?repos=VastSea0%2Fhilal-browser&type=timeline&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=VastSea0/hilal-browser&type=timeline&theme=dark&legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=VastSea0/hilal-browser&type=timeline&legend=top-left" />
    <img alt="Hilal Browser star history" src="https://api.star-history.com/chart?repos=VastSea0/hilal-browser&type=timeline&legend=top-left" />
  </picture>
</a>

## Open source

Hilal is built on [Firefox ESR](https://www.mozilla.org/firefox/enterprise/) and uses other open source projects:
Boosts adapted from [Zen Browser](https://github.com/zen-browser/desktop), menu icons from
[Firefox-UI-Fix](https://github.com/black7375/Firefox-UI-Fix), [Beer CSS](https://github.com/beercss/beercss)
and [M3E](https://github.com/matraic/m3e) for the Material interface, the
[Material Symbols](https://github.com/google/material-design-icons) font, and a bundled
[uBlock Origin](https://github.com/gorhill/uBlock). The Android app uses
[GeckoView](https://mozilla.github.io/geckoview/) and Jetpack Compose. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for what each one does, how it is included, and its
license. Inside the browser, `about:license` lists them under "Hilal Browser Components".

## License

Hilal's patches, scripts, and other source files are available under the [Mozilla Public License 2.0](LICENSE). Branding assets are copyright Hilal Browser contributors.
