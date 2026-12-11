# DRM Streaming Support

Hilal Browser builds on Firefox ESR with Encrypted Media Extensions (EME)
enabled across desktop and Android. Because Hilal follows a zero-cost build and
signing model (no paid commercial Widevine VMP license or Apple Developer
certificate), DRM behavior depends on the platform's CDM verification rules.

## Platform support

| Platform | CDM | Default state | Notes |
|---|---|---|---|
| **Linux (x86_64)** | Google Widevine L3 (`gmp-widevinecdm`) | Enabled (`media.eme.enabled = true`) | Downloads automatically on first run via Mozilla's GMP catalog. Plays Widevine L3 streams (Netflix, Spotify web, Disney+, etc.) without VMP signing. |
| **Windows (x64)** | Microsoft PlayReady (`wmfcdm` / Media Foundation) + Widevine L3 (`gmp-widevinecdm`) | Enabled (`media.eme.enabled = true`, `media.eme.mfcdm.origin-filter.enabled = 3`) | Built-in Windows Media Foundation PlayReady CDM supports PlayReady-capable services (such as Netflix, Disney+, Prime Video) without a Google Widevine license while keeping Mozilla Remote Settings' origin blocklist. Widevine-only services that require Google VMP attestation cannot play without a commercial Widevine license. |
| **macOS (arm64)** | Widevine L3 (`gmp-widevinecdm`) | Enabled (`media.eme.enabled = true`) | Downloads Widevine L3 CDM for non-VMP EME streams. Commercial services that enforce Widevine VMP attestation (Netflix, Spotify web, Disney+) require a paid Widevine license and Apple Developer signing, so they do not play on ad-hoc signed builds. |
| **Android** | Android OS MediaDrm (Widevine L1/L3) | Enabled via GeckoView | Uses Android's built-in MediaDrm with per-site DRM permission prompts. |

## Controlling DRM in Hilal

DRM playback is controlled by an unlocked default preference so users can turn
it off or on at any time:

- Open **Settings -> Tabs and browsing -> Media** (`about:preferences#general-drm`)
  and toggle **Play DRM-controlled content** (`media.eme.enabled`).
- When DRM is disabled and a site requests encrypted playback, Hilal shows the
  browser notification bar above the page with a one-click **Enable DRM**
  action.
- The **Maximum** privacy profile disables JavaScript, which also prevents EME
  playback while active.
