/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The protection levels of the welcome screen and of Settings, described in
 * docs/PRIVACY_LEVELS.md. A level sets user prefs on top of the defaults in
 * firefox-branding.js, and everything it does not set goes back to its default.
 */

const LEVEL_PREF = "hilal.privacy.level";

// Raise the version when a level changes, so that profiles get the new prefs.
const VERSION_PREF = "hilal.privacy.version";
const VERSION = 2;

// Firefox ignores a default value for this category. The first start would
// move the profile to "standard".
const STANDARD = {
  "browser.contentblocking.category": "strict",
  // Firefox's exceptions for sites that do not work without them, and for
  // embedded videos and comments.
  "privacy.trackingprotection.allow_list.baseline.enabled": true,
  "privacy.trackingprotection.allow_list.convenience.enabled": true,
};

const STRICT = {
  ...STANDARD,
  // Settings would call it a problem that no passwords are saved.
  "browser.preferences.config_warning.warningPasswordManager.dismissed": true,
  "browser.cache.disk.enable": false,
  "dom.event.clipboardevents.enabled": false,
  "geo.provider.ms-windows-location": false,
  "geo.provider.use_corelocation": false,
  "geo.provider.use_geoclue": false,
  "media.peerconnection.enabled": false,
  "network.IDN_show_punycode": true,
  "network.http.referer.XOriginPolicy": 2,
  "privacy.trackingprotection.allow_list.convenience.enabled": false,
  "security.ssl.require_safe_negotiation": true,
  "signon.rememberSignons": false,
};

const EXTREME = {
  ...STRICT,
  "javascript.enabled": false,
  "permissions.default.camera": 2,
  "permissions.default.geo": 2,
  "permissions.default.microphone": 2,
  "places.history.enabled": false,
  "privacy.resistFingerprinting": true,
  "privacy.resistFingerprinting.letterboxing": true,
};

const LEVELS = { standard: STANDARD, strict: STRICT, extreme: EXTREME };

// Hilal 0.5 and earlier set these at every level. They kept the profile out of
// Firefox's strict category and broke calls and sign-ins.
const RETIRED = [
  "media.peerconnection.ice.no_host",
  "privacy.firstparty.isolate",
  "privacy.query_stripping.enabled",
  "privacy.query_stripping.enabled.pbmode",
];

function applyLevel() {
  for (const name of [...Object.keys(EXTREME), ...RETIRED]) {
    Services.prefs.clearUserPref(name);
  }
  const level = Services.prefs.getStringPref(LEVEL_PREF);
  for (const [name, value] of Object.entries(LEVELS[level] ?? STANDARD)) {
    switch (typeof value) {
      case "boolean":
        Services.prefs.setBoolPref(name, value);
        break;
      case "number":
        Services.prefs.setIntPref(name, value);
        break;
      case "string":
        Services.prefs.setStringPref(name, value);
        break;
    }
  }
}

export const HilalPrivacy = {
  init() {
    Services.prefs.addObserver(LEVEL_PREF, applyLevel);
    if (Services.prefs.getIntPref(VERSION_PREF, 0) < VERSION) {
      applyLevel();
      Services.prefs.setIntPref(VERSION_PREF, VERSION);
    }
  },
};
