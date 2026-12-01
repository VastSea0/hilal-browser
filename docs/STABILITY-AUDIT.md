# Stability Audit (0.4.0-alpha.3 / Firefox ESR 153.8.0esr)

Date: 2026-11-28
Tested build: `1befd6b` (`Hilal-nightly-macos-arm64.dmg`, Firefox ESR `153.8.0esr`)

## Status (2026-12-01)

All eight issues found here are fixed and closed:

| Issue | Fix |
|---|---|
| #42 Find bar collapses | #52 |
| #43 Extensions panel does not open | #54 |
| #44 Private windows run Workspaces | #50 |
| #45 Unknown `!bang` terms stripped | #55 |
| #46 `Balanced` profile too strict | #51 |
| #47 Sidebar tabs lack mute and pin state | #56 |
| #48 Customize mode and narrow windows | #53 |
| #49 `HilalBoostsChild` on discarded contexts | #57 |

The regional English clock check in `ui-smoke.py` (see Test Suite Hygiene
Note) now accepts any English locale with a 12-hour clock. The rest of this
document is the audit as written on 2026-11-28; line numbers refer to that
state of the tree.

## Summary

Hilal's engine layer, C++ Oklab paint-time Boosts backend, container-backed workspaces, and Material 3 Expressive shell are process-stable under load: heavy multi-workspace tab churn, live container retargeting, Boosts recoloring, and session restarts completed with zero crashes, zero assertions, and no leaked chrome or popup windows.

However, daily-driver stability is blocked by eight confirmed functional, web-compatibility, and privacy issues (`#42` through `#49`), led by a collapsed `Cmd+F` Find bar, a non-opening Extensions panel button, Private Browsing workspace state leaks, and overly aggressive defaults in the `Balanced` privacy profile.

## Test Coverage Executed

| Suite | Scope | Outcome |
|---|---|---|
| Repo & locale guardrails | `npm run check:repo-guardrails`, `npm run locales:check` | Passed (`0.4.0-alpha.3` metadata and 4 `tr` locale files valid) |
| Cross-platform CI (`45885398372`) | Linux (X11, Wayland, AppImage, Flatpak, signed MAR self-update), macOS arm64, Windows (portable zip, NSIS installer in `tr` locale) | All 11 jobs passed |
| Packaged smoke (`scripts/smoke-browser.sh`) | Headless startup, `Info.plist`, `application.ini`, `policies.json`, SHA-512 check on bundled `uBlock Origin` | Passed |
| Official UI smoke (`scripts/ci/ui-smoke.py`) | First-run welcome, 3 tab modes, keyboard tab navigation, New Tab CSP, Boosts security checks, Safe Browsing API, multi-window GC, restart | 112 / 113 passed (1 regional English locale check mismatch; see Test Hygiene below) |
| Adversarial stability & stress suite | 26 live Marionette checks covering `Cmd+F`, DevTools docking, doorhangers, customize mode, Private Browsing isolation, narrow viewports, default prefs, and 24-tab / 4-workspace / Boosts-all rapid churn | 0 crashes or hangs; surfaced issues `#42`–`#49` |

## Verified Subsystems

- **Stress and memory behavior**: Opening 24 concurrent HTTP tabs across 4 container-isolated workspaces with `hilal.boosts.auto.mode = "all"` and `hilal.theme.followSite = true`, switching workspaces/tabs/layouts 30 times at 35ms intervals, deleting an active workspace with 6 open tabs (triggering async container migration), closing all stress tabs, running `SessionStore.undoCloseTab`, and forcing `GC`/`CC` finished in `8.28s`. `HilalShell` tab rows stayed in exact 1:1 sync with `gBrowser.visibleTabs`, and total RSS settled from `1846.7 MB` baseline to `2175.6 MB` after `GC`.
- **Developer Tools layout**: Both bottom-docked (`1012x346`) and right-docked (`506x692`) DevTools toolboxes render and resize properly inside `.browserContainer` / `.browserSidebarContainer`.
- **Doorhangers and panels**: Site Identity (`#identity-popup`, `403x104`), `PopupNotifications` permission prompts (`416x104`), `#editBookmarkPanel`, and `#downloadsPanel` open with valid anchors and Material tokens.
- **Window lifecycle**: Normal, private, and minimal-chrome popup windows are garbage-collected after close (`Cu.getWeakReference` cleared).
- **Security boundaries**: New Tab CSP blocks inline scripts and `javascript:` URLs; shared Boosts reject external resource loads (`@import`, `url()`, `image-set()`); `HilalBoostsParent` rejects cross-origin messages; add-on signing enforcement and Google Safe Browsing (`HTTP 200`) are active.

## Open Issues

### P0 — Broken Core Browser Controls

#### 1. Find in Page (`Cmd+F`) collapses to `18px` width ([#42](https://github.com/VastSea0/hilal-browser/issues/42))

- **Location**: `changes/browser/themes/shared/hilal-material3.css` (lines 399–409)
- **Measured state**: Pressing `Cmd+F` focuses `<findbar>`, but its bounding rect is `{ x: 1236, y: 704, w: 18, h: 38 }` (`8px` horizontal padding per side + `1px` border per side, `0px` content width). The search input and match buttons are invisible.
- **Root cause**: `margin-inline: auto 16px !important` on `findbar` inside `.browserContainer` (`display: flex; flex-direction: column`) overrides cross-axis `stretch` alignment and shrinks `<findbar>` to zero content width.
- **Fix direction**: Remove `margin-inline: auto ...` (use `margin-inline: 16px` or explicit width / `align-self: stretch`) and assert `findbar.getBoundingClientRect().width > 300` in `scripts/ci/ui-smoke.py`.

#### 2. Unified Extensions toolbar button does not open `#unified-extensions-panel` ([#43](https://github.com/VastSea0/hilal-browser/issues/43))

- **Location**: `changes/browser/base/content/hilal/HilalToolbar.css` (lines 95–97), `changes/browser/base/content/hilal/HilalShell.js` (lines 3999–4013)
- **Measured state**: Clicking `#unified-extensions-button` leaves `gUnifiedExtensions.panel.state === "closed"` (`0x0` rect).
- **Root cause**: `HilalToolbar.css` sets `display: none !important` on `.toolbarbutton-icon` and `.toolbarbutton-badge-stack` inside `#unified-extensions-button`. `gUnifiedExtensions` anchors its panel to `.toolbarbutton-icon`, and XUL popups fail to open on a `0x0` anchor. `#downloads-button` had the same problem and received `installDownloadsAnchor()`, while `#unified-extensions-button` was not given an anchor fallback.
- **Fix direction**: Route `#unified-extensions-button` panel anchoring to the button element itself when its icon box has zero width, and cover opening `#unified-extensions-panel` in `scripts/ci/ui-smoke.py`.

#### 3. "Customize toolbar" opens Firefox's Proton palette for the hidden toolbox, and narrow windows clip right-hand controls ([#48](https://github.com/VastSea0/hilal-browser/issues/48))

- **Location**: `changes/browser/base/content/hilal/HilalShell.js` (line 2737), `changes/browser/base/content/hilal/HilalShell.css` (lines 1100–1104)
- **Measured state**:
  - Choosing `More tools -> Customize toolbar` calls `gCustomizeMode.enter()`, exposing Firefox's customization palette across the lower half of the window while `#navigator-toolbox` remains `0x0`, so changes never appear in Hilal's shell.
  - At a `560px` window width, `#PanelUI-menu-button` overflows to `right: 887px` (`327px` past the viewport edge), making right-side toolbar buttons unreachable.
- **Fix direction**: Execute Phase 1 and the `Narrow windows` overflow design in `docs/TOOLBAR-CUSTOMIZATION.md`.

### P1 — Privacy Isolation & Default Web Compatibility

#### 4. Private Browsing windows initialize Workspaces, persisting visited hosts and mutating normal windows ([#44](https://github.com/VastSea0/hilal-browser/issues/44))

- **Location**: `changes/browser/base/content/hilal/HilalWorkspaces.js` (lines 529–570, 775–785, 2265–2271), `changes/browser/components/tabbrowser/workspace-newtab-container.patch` (lines 18–24)
- **Measured state**:
  - With `hilal.workspaces.remember_host_mapping` enabled, navigating to `http://127.0.0.1` in a Private Window wrote `{"GxgdBBoEGgQb":["default"]}` (XOR-42 + Base64 of `"127.0.0.1"`) to `hilal.workspaces.host_mapping`.
  - Switching workspaces inside a Private Window writes `hilal.workspaces.active`, immediately switching open non-private windows as well, and assigns non-zero container `userContextId`s (`6`, `7`) to private tabs.
- **Root cause**: `tryInit()` only checks `window.toolbar.visible` (which is `true` on Private Windows), and neither `HilalWorkspaces` nor `workspace-newtab-container.patch` checks `PrivateBrowsingUtils.isWindowPrivate(window)`.
- **Fix direction**: Keep `HilalWorkspaces` (and container retargeting / host mapping / global active-workspace writes) out of Private Browsing windows, and verify private-window navigation isolation in `scripts/ci/ui-smoke.py`.

#### 5. Default `Balanced` (`standard`) privacy profile disables DOM clipboard events, saved logins, disk cache, and soft-fail OCSP ([#46](https://github.com/VastSea0/hilal-browser/issues/46))

- **Location**: `changes/browser/base/content/hilal/HilalWorkspaces.js` (lines 101–148), `changes/browser/base/content/hilal/HilalWelcome.js` (lines 38–42), `docs/PRIVACY_LEVELS.md`
- **Measured state**: Selecting the default `Balanced` (`standard`) profile sets:
  - `dom.event.clipboardevents.enabled = false` (breaks copy/paste in Google Docs, Notion, Figma, Google Sheets, and web code editors)
  - `signon.rememberSignons = false` (disables password saving despite Passwords being featured in the sidebar and menu)
  - `security.OCSP.require = true` (hard-fails HTTPS connections when an OCSP responder times out)
  - `browser.cache.disk.enable = false` (disables HTTP disk caching)
- **Documentation drift**: `HilalWelcome.js` describes `Balanced` only as strict tracking protection, HTTPS-only, query stripping, and search suggestions off, while `docs/PRIVACY_LEVELS.md` inaccurately states that `Balanced` enables Resist Fingerprinting, disables WebGL, and clears cookies on close.
- **Fix direction**: Keep `standard` web-compatible (`clipboardevents = true`, `rememberSignons = true`, `cache.disk = true`, `OCSP.require = false`), move stricter overrides to `strict` / `extreme`, and align `docs/PRIVACY_LEVELS.md` with actual pref tables.

### P2 — Search, Tab Controls & Actor Cleanup

#### 6. Unknown `!bang` terms are stripped from search queries when DuckDuckGo fallback is off ([#45](https://github.com/VastSea0/hilal-browser/issues/45))

- **Location**: `changes/browser/modules/HilalBangs.sys.mjs` (lines 241–243), `changes/browser/components/urlbar/bangs.patch`
- **Measured state**: With default `hilal.bangs.fallback_to_ddg = false`, searching `!important css` resolves to `{ query: "css" }` (`?q=css`), and searching `!important` alone sends an empty search (`?q=`).
- **Root cause**: `resolveQuery()` returns `{ query: bangInfo.query || "" }` instead of `null` when an unrecognized `!token` is encountered without DuckDuckGo fallback.
- **Fix direction**: Return `null` when `!shouldFallback` so unrecognized `!` tokens are passed verbatim to the default search engine.

#### 7. Vertical sidebar tabs lack audio/mute controls and pinned tabs lack visual pin state ([#47](https://github.com/VastSea0/hilal-browser/issues/47))

- **Location**: `changes/browser/base/content/hilal/HilalShell.js` (lines 3125–3135, 3280–3337, 3416–3440)
- **Measured state**: Horizontal tabs render `.hilal-htab-sound-btn`, but default vertical `.hilal-tab-pill` rows have no audio/mute button. Pinned tabs in both layouts look identical to unpinned tabs and keep their close button visible on hover/active state.
- **Fix direction**: Add audio/mute button support to vertical tab pills and style pinned tabs distinctly without an exposed close button.

#### 8. Uncaught `InvalidStateError` in `HilalBoostsChild` on discarded `BrowsingContext` ([#49](https://github.com/VastSea0/hilal-browser/issues/49))

- **Location**: `changes/browser/components/hilal/boosts/actors/HilalBoostsChild.sys.mjs` (lines 512–560)
- **Measured state**: Rapid tab close or container retargeting while `getWebsiteBoost()` is in flight logs `InvalidStateError: BrowsingContext.isHilalBoostsInverted setter: cannot set synced field 'IsHilalBoostsInverted': context is discarded`.
- **Fix direction**: Bail out in `#applyBoostForPageIfAvailable()` and `#setSyncedField()` when `!browsingContext || browsingContext.isDiscarded`.

## Test Suite Hygiene Note

- **`scripts/ci/ui-smoke.py` regional English locale check** (lines 777–779): The check requires `clock["locale"] == "en-US"` when `--locale` is not `tr`. On macOS hosts configured with English in a non-US region (where `Intl.DateTimeFormat().resolvedOptions().locale` resolves to `"en"`), this single assertion fails even though 12-hour formatting (`hourCycle: "h12"`, `period: "PM"`, `inClock: true`) renders as expected. Accepting `clock["locale"].startswith("en")` when `hourCycle in ("h11", "h12")` makes local smoke runs portable across English locales.
