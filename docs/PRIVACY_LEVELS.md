# Hilal Privacy Levels

Hilal privacy levels are hardening profiles, not anonymity promises. They are
designed to move Hilal toward LibreWolf-style defaults while keeping the tradeoffs
visible to users.

## What Hilal Does Not Claim

- Hilal does not hide your public IP address.
- Hilal does not replace Tor Browser.
- Hilal does not make every website anonymous.
- Hilal does not guarantee that all fingerprinting is impossible.
- Hilal does not guarantee site compatibility at stricter levels.

## Balanced

The default profile enables strict tracking protection, HTTPS-only mode and
tracking-parameter removal. Search suggestions and form autofill are disabled.
Sites can handle clipboard events, the browser can remember passwords and HTTP
disk caching is enabled. The profile allows OCSP soft failures.

WebGL and WebRTC are enabled. Local WebRTC host candidates are restricted.
Resist Fingerprinting and automatic shutdown cleanup are off.

## Strict

Strict includes Balanced and additionally enables First Party Isolation and
disables WebRTC, DOM clipboard events, password saving and the HTTP disk cache.

Expected breakage:
- Video calls and peer-to-peer web apps may fail.
- Some login and embedded flows may break because of stronger isolation.

## Maximum Local Hardening

Maximum includes Strict and additionally disables JavaScript, blocks camera,
microphone, and location by default, disables browsing history, and enables Resist
Fingerprinting and letterboxing.

Expected breakage:
- Many modern websites will not work.
- Account dashboards, checkout flows, maps, media sites, and web apps may fail.

## LibreWolf Alignment Notes

LibreWolf documents these relevant defaults and goals:

- Strict Tracking Protection and uBlock Origin.
- Native URL tracking parameter stripping.
- dFPI / Total Cookie Protection.
- Resist Fingerprinting.
- WebGL disabled as a fingerprinting vector.
- Referrer trimming.
- Search and form history disabled.
- Link prefetching and speculative connections disabled.
- HTTPS-only mode.
- PDF scripting disabled.
- Telemetry disabled.
- No claim that the browser hides public IP; Tor Browser is recommended when
  anonymity is the goal.

Hilal should use the same style of public language: clear, limited, and specific.
