# Hilal Browser — Branding

This directory holds the visual identity, installer chrome, and locale
strings for the **Hilal Browser** product. It is selected at build time via
`MOZ_BRANDING_DIRECTORY=browser/branding/hilal`, which is the project
default (see `browser/confvars.sh`).

## 1. Branding strategy

The app icon keeps Hilal’s original crescent in clear glass on a blue gradient.
Its editable source is `tools/AppIcon.icon`. macOS loads the layered icon from
`Assets.car`. The desktop, Android and web images use the default appearance
exported by Apple Icon Composer. Android launchers can mask the two layers or
tint the original crescent silhouette for themed icons.

## 2. Color palette

### Primary
| Token | Hex | Usage |
| --- | --- | --- |
| Ice | `#B1D9F2` | Crescent layer before the glass effect |
| Blue gradient | `#426189` to `#0F1C33` | Icon backdrop |
| Midnight | `#121826` | App background, installer chrome |
| Deep Blue | `#1F3A6B` | Progress-bar track and deep accents |
| Sky Cyan | `#5FD4E6` | Secondary accent, progress fill |
| Slate | `#64748B` | Secondary text on light surfaces |

### Secondary
| Token | Hex | Usage |
| --- | --- | --- |
| Pure White | `#FFFFFF` | Primary text on dark |
| Silver | `#B8C5D6` | Secondary text, footnotes |
| Charcoal | `#0D1117` | Dialog background, code surfaces |
| Private Purple | `#7847D1` | Private-browsing accent |

## 3. Typography

| Role | Recommended family | Fallbacks |
| --- | --- | --- |
| UI / body | **Inter** | `system-ui, -apple-system, "Segoe UI", sans-serif` |
| Display / hero | Space Grotesk | Inter |
| Monospace / code | JetBrains Mono | `ui-monospace, "SF Mono", monospace` |

Wordmarks use Inter at weight 600 for "Hilal" and weight 300 for the
optional "Browser" suffix.

## 4. Asset inventory

### SVG sources (`content/`)
| File | Purpose | Notes |
| --- | --- | --- |
| `about-logo.svg` | Original crescent silhouette | 512×512, single crescent |
| `logo-dark.svg` | Dark-mode variant | Brighter crescent |
| `logo-monochrome.svg` | Single-color variant | Uses `currentColor` |
| `logo-favicon.svg` | Small-size variant | Same crescent geometry |
| `about-wordmark.svg` | Full "Hilal Browser" lockup | About dialog |
| `hilal-wordmark.svg` | "Hilal Browser", `currentColor` | Exposed at the chrome URL `firefox-wordmark.svg` for compatibility |
| `document_pdf.svg` | PDF document icon | Navy + cyan band |

### Generated rasters (`./`)
Application icons are exported by `tools/gen_hilal_assets.py` and checked in.
Regular builds package them directly, including when cross-compiling macOS on Linux.

| File | Size(s) | Consumer |
| --- | --- | --- |
| `default{16,22,24,32,48,64,128,256}.png` | Listed | Linux GTK icons; chrome jar (`icon16.png`, …) |
| `VisualElements_{70,150}.png` | 70, 150 | Windows Start tile |
| `PrivateBrowsing_{70,150}.png` | 70, 150 | Windows Start tile (private mode) — purple-tinted |
| `Assets.car` | Layered | macOS Liquid Glass appearances under the bundle name `AppIcon` |
| `firefox.icns` | 16…1024 | macOS app bundle icon |
| `firefox.ico` | 16,20,24,32,40,48,64,128,256 | Windows EXE icon |
| `firefox64.ico` | 16…64 | Smaller Windows asset |
| `document.icns` / `document.ico` | multi | File-type icons |
| `document_pdf.ico` | multi | PDF file-type icon |
| `disk.icns` | multi | macOS DMG volume icon |
| `newtab.ico`, `newwindow.ico`, `pbmode.ico` | multi | Windows jump-list icons |
| `wizHeader.bmp`, `wizHeaderRTL.bmp`, `wizWatermark.bmp` | NSIS sizes | Windows installer chrome |
| `background.png` | 660×400 | macOS DMG background |
| `content/about-logo.png` (+ `@2x`) | 128, 256 | `chrome://branding/content/about-logo.png` |
| `content/about-logo-private.png` (+ `@2x`) | 128, 256 | Private-browsing about logo |
| `content/about.png` | 512 | `chrome://branding/content/about.png` |

### Locale strings
- `locales/en-US/brand.ftl` — Fluent brand tokens (`-brand-short-name`, etc.)
- `locales/en-US/brand.properties` — Legacy `.properties` tokens

### Build glue
- `moz.build` — `include("../branding-common.mozbuild"); FirefoxBranding()`
- `configure.sh` — `MOZ_APP_DISPLAYNAME`, `MOZ_APP_REMOTINGNAME`, `MOZ_MACBUNDLE_ID`
- `branding.nsi` — Windows installer text + colors
- `firefox.VisualElementsManifest.xml` / `private_browsing.VisualElementsManifest.xml`
- `pref/firefox-branding.js` — Update URLs, etc.

## 5. Build-system wiring

`browser/confvars.sh` already pins:

```sh
MOZ_BRANDING_DIRECTORY=browser/branding/hilal
MOZ_OFFICIAL_BRANDING_DIRECTORY=browser/branding/hilal
```

`browser/moz.configure` pins:

```python
imply_option("MOZ_APP_VENDOR", "Hilal")
imply_option("--with-distribution-id", "org.hilal")
```

Together these produce:

- macOS `CFBundleIdentifier` = `org.hilal.browser`
- Linux `WM_CLASS` / `.desktop` `Exec=hilal`
- Helper process bundle ids: `org.hilal.browser.plugincontainer`, etc.

## 6. Regenerating raster assets

Open `tools/AppIcon.icon` in Icon Composer to edit the crescent or material.
To rebuild the desktop, Android, Play Store and web icons, run this command
in the overlay repository with Xcode 27 selected and Python 3 with Pillow installed.

```sh
python3 changes/browser/branding/hilal/tools/gen_hilal_assets.py
```

Pass `--include-documents` to regenerate the separate DOC and PDF icons too.

## 7. Remaining manual tasks

These items are intentionally **out of scope** for this first rebranding
pass (desktop branding directory only) and should be tackled in follow-up
commits:

1. **MSIX assets** (`msix/Assets/*.png`) — required only for the Windows
   Store package; not produced yet. Generate from `tools/AppIcon.icon` at the
   sizes Microsoft expects (Square44, Square150, Wide310x150, StoreLogo,
   etc.).
2. **Hardcoded "Firefox" / "Mozilla" strings** in `.ftl` files outside the
   branding directory (e.g. `browser/locales/en-US/browser/aboutDialog.ftl`).
   Most prose already references `{ -brand-short-name }`, but marketing
   copy in onboarding flows still mentions "Firefox" verbatim.
3. **Update channel branding** — separate icons / wordmarks for Beta /
   Nightly / DevEdition if you intend to ship multiple channels.
4. **App signing / notarization identifiers** — `org.mozilla.updater` in
   `Info.plist` should become `org.hilal.updater` once a real developer
   certificate exists.
5. **Crash-reporter and Sentry/Glean app IDs** — review
   `toolkit/crashreporter/` and telemetry configs before public release.

## 8. Build verification notes

A full `./mach build` was **not** run as part of this rebranding pass
(per project instructions). A future verification pass should at minimum:

- `./mach configure` — confirms `MOZ_BRANDING_DIRECTORY` resolves.
- `./mach build faster` — covers the JAR manifests and chrome URL
  resolution (`chrome://branding/content/about-logo.png`).
- Smoke-test `./mach run` and inspect the About dialog, new-tab page,
  and `about:logo`.

## 9. License

All Hilal branding assets in this directory are released under the
**Mozilla Public License, v. 2.0**, matching the rest of the tree. They
are original works; no Firefox / Mozilla trademark material is reused.
