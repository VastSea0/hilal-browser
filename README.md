# Hilal Browser

<p align="center">
  <img src="changes/browser/branding/hilal/default128.png" alt="Hilal Browser logo" width="128" height="128" />
</p>

<p align="center">
  <a href="https://github.com/VastSea0/hilal-browser/releases"><img src="https://img.shields.io/github/v/release/VastSea0/hilal-browser?style=flat-square&label=release" alt="Latest release" /></a>
  <a href="https://github.com/VastSea0/hilal-browser/actions/workflows/verify-patches.yml"><img src="https://img.shields.io/github/actions/workflow/status/VastSea0/hilal-browser/verify-patches.yml?branch=main&style=flat-square&label=patches" alt="Patch verification" /></a>
  <a href="https://discord.gg/JZJ4tmPHFw"><img src="https://img.shields.io/badge/Discord-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/VastSea0/hilal-browser?style=flat-square" alt="License" /></a>
</p>

Hilal is an open source browser for Linux, macOS, Windows and Android, built on
Firefox ESR. It adds workspaces, Boosts and a look in Material 3 Expressive to
Firefox, and Firefox add-ons work in it. It is in alpha and was called Huma
Browser before.

[Download](https://hilal-browser.vercel.app/download) · [Switch from Arc, Zen or Helium](https://hilal-browser.vercel.app/switch) · [Changelog](changelog.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="www/public/screens/desktop-dark-1600.webp" />
    <img src="www/public/screens/desktop-sidebar-1600.webp" alt="Hilal's window: workspaces, pinned sites, folders and tabs at the side, and the page beside them" width="800" />
  </picture>
</p>

## What it does

- **Workspaces.** Each one has its own tabs, color, cookies and logins. Pinned
  tabs can be the same in all of them.
- **Tabs where you want them.** At the side, in one column with the address bar,
  or along the top. Two pages can be open side by side, and Alt+click shows a
  link in a card over the page.
- **Boosts.** Give a site other colors, turn it dark, change its font and text
  size, or hide parts of it. You can share a Boost as a link.
- **Colors.** The window takes the color of the workspace or of the site you are
  on, in light or dark.
- **Bangs.** `!w crescent` searches Wikipedia. Many more are built in, and you
  can add your own.
- **Privacy.** uBlock Origin is included, there are three
  [levels of protection](docs/PRIVACY_LEVELS.md), and nothing about how you use
  Hilal is sent to us. Hilal does not hide your IP address. The
  [privacy policy](https://hilal-browser.vercel.app/privacy.html) lists every
  connection it makes.
- **Moving in.** Hilal brings Spaces, pinned tabs and Favorites over from Arc,
  and bookmarks, history and passwords from the browsers that Firefox can
  import from.

Which streaming sites play depends on the system: see [docs/DRM.md](docs/DRM.md).

| | |
|---|---|
| <img src="www/public/screens/desktop-search-1600.webp" alt="A search bar in the middle of the window, over the page" /> | <img src="www/public/screens/desktop-boost-1600.webp" alt="The Boost editor beside a Wikipedia page in other colors" /> |
| **One bar for everything.** It searches the web, your open tabs, bookmarks and history, and opens workspaces. | **Boosts.** Every change shows on the page at once. |
| <img src="www/public/screens/desktop-peek-1600.webp" alt="A page in a card over another page" /> | <img src="www/public/screens/desktop-colors-1600.webp" alt="The panel with the accent colors" /> |
| **Peek.** Look at a link without leaving the page. | **Colors.** One for each workspace, or the site's own. |
| <img src="www/public/screens/desktop-top-1600.webp" alt="Hilal with its tabs along the top" /> | <img src="www/public/screens/desktop-new-tab-1600.webp" alt="The new tab page with a clock, a search field and shortcuts" /> |
| **Tabs along the top,** if you like them better there. | **The new tab page** has a clock, a search field and your shortcuts. |

## Android

The Android app uses GeckoView, the Android version of Firefox's engine. It has
workspaces, Boosts, bangs, the three levels of protection and uBlock Origin, too.
Its code is in [`android/`](android/); [docs/MOBILE.md](docs/MOBILE.md) explains
how to build it.

<p align="center">
  <img src="www/public/screens/android-dark-start.webp" alt="The app's start page with a clock and shortcuts" width="200" />
  <img src="www/public/screens/android-dark-page.webp" alt="A page with the address bar at the bottom" width="200" />
  <img src="www/public/screens/android-dark-tabs.webp" alt="The app's list of tabs" width="200" />
</p>

## Download

Get Hilal from the [website](https://hilal-browser.vercel.app/download) or from
the [releases page](https://github.com/VastSea0/hilal-browser/releases).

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

```bash
git clone https://github.com/VastSea0/hilal-browser.git
cd hilal-browser
bin/hil setup
bin/hil apply
cd engine
./mach bootstrap
./mach build
./mach run
```

`changes/` holds everything that makes Hilal different from Firefox. The Firefox
source it is applied to goes into `engine/`. [docs/WORKFLOW.md](docs/WORKFLOW.md)
explains what you need to install, how to change something and how to move to a
new Firefox release.

## Translations

Hilal speaks English and Turkish. [docs/TRANSLATING.md](docs/TRANSLATING.md) says
how to add your language; you do not have to build the browser for it.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and
report security issues as described in [SECURITY.md](SECURITY.md). Questions
and discussion happen on [Discord](https://discord.gg/JZJ4tmPHFw).

Found a bug? [Hilal Bug Reporter](https://hilal-browser.vercel.app/report) is a
small app that collects what we need to know about your Hilal and your system.
You see all of it before it is sent. See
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

Hilal is built on [Firefox ESR](https://www.mozilla.org/firefox/enterprise/).
Boosts are adapted from [Zen Browser](https://github.com/zen-browser/desktop),
the icons come from [Material Symbols](https://github.com/google/material-design-icons)
and [Firefox-UI-Fix](https://github.com/black7375/Firefox-UI-Fix), and
[uBlock Origin](https://github.com/gorhill/uBlock) is included.
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists everything with its
license, and so does `about:license` in the browser.

## License

Hilal's patches, scripts and other source files are under the
[Mozilla Public License 2.0](LICENSE). The logo is copyright of the Hilal
Browser contributors.
