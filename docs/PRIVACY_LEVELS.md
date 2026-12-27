# Protection levels

Hilal has three protection levels. You pick one in the welcome screen or under
Settings > Privacy, and you can still change every setting on its own. The levels
are defined in `changes/browser/components/hilal/HilalPrivacy.sys.mjs`, and the
defaults they build on in `changes/browser/branding/hilal/pref/firefox-branding.js`.

No level hides your IP address. If you need anonymity, use Tor Browser.

## Balanced

The default, made for everyday browsing:

- uBlock Origin
- Firefox's strict tracking protection, which also isolates cookies per site and
  removes tracking parameters from links. Firefox's exceptions are on: for sites
  that do not work without a tracker, and for embedded videos and comments
- pages can use only the fonts that come with the system, unless the site has a
  Boost that sets a font
- HTTPS-only mode
- no search suggestions, no search and form history
- no telemetry, no studies and no connections to pages you did not open

Sites ask before they get your location, camera, microphone or notifications.

## Strict

Everything in Balanced, and also:

- WebRTC is off, so most video calls do not work
- embedded videos and comments that come with trackers can be missing
- pages do not learn which other site you came from; some embedded videos and
  sign-ins need that
- pages cannot react to copy and paste, which online editors do
- passwords are not saved and the disk cache is off
- your location comes from BeaconDB and not from the operating system
- international domain names are shown in their encoded form (`xn--...`), and
  servers with an outdated TLS setup are refused

## Maximum

Everything in Strict, and also:

- JavaScript is off, so many sites do not work
- camera, microphone and location are blocked without asking
- history is not saved
- Firefox's fingerprinting resistance is on, with letterboxing

## On Android

The app has the same levels under Settings, with these differences:

- The app never saves passwords or what you type into forms. The password manager
  of your phone still works.
- A site without HTTPS shows a warning first, except in the highest level, which
  does not open it.
- Strict leaves your location to the operating system, and Maximum has no
  letterboxing.
- Search suggestions are off until you turn them on in the settings.

The app's settings are in `android/app/src/main/java/com/vastsea/hilal/gecko/GeckoSetup.kt`
and `android/app/src/main/assets/geckoview-config.yaml`.
