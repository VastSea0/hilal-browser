/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The Boosts that Hilal makes by itself for sites without one. They give a
 * site the window's accent color, and a dark window turns light pages dark.
 */

import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  gHilalBoostsManager: "moz-src:///browser/components/hilal/boosts/HilalBoostsManager.sys.mjs",
});

const { prefs } = Services;

const MODE_PREF = "hilal.boosts.auto.mode";
const EXCLUDED_PREF = "hilal.boosts.auto.excluded";

// Which sites are dark by themselves, for as many as were seen last. The mode
// "compatible" leaves these alone. Only sites known to be light turn dark.
const darkSites = new Map();
const MAX_SITES = 500;

const excluded = () => prefs.getStringPref(EXCLUDED_PREF).split(/[\s,]+/).filter(Boolean);

const covers = (site, domain) => domain == site || domain.endsWith(`.${site}`);

export const HilalAutomaticBoosts = {
  get enabled() {
    return prefs.getStringPref(MODE_PREF) != "off";
  },

  /**
   * @param {string} domain
   * @param {Window} win The browser window that shows the page.
   * @returns {?object} Its Boost, in the form that HilalBoostsManager uses.
   */
  get(domain, win) {
    const onlyCompatible = prefs.getStringPref(MODE_PREF) == "compatible";
    if (
      !this.enabled ||
      this.isExcluded(domain) ||
      (onlyCompatible && darkSites.get(domain))
    ) {
      return null;
    }
    const boostEntry = lazy.gHilalBoostsManager.getEmptyBoostEntry();
    Object.assign(boostEntry.boostData, {
      enableColorBoost: true,
      autoTheme: true,
      smartInvert:
        prefs.getBoolPref("hilal.boosts.auto.darken") &&
        HilalTheme.isDark(win) &&
        darkSites.get(domain) === false,
      changeWasMade: true,
    });
    return { id: "automatic", domain, automatic: true, boostEntry };
  },

  /**
   * @param {string} domain
   * @param {boolean} isDark Whether its pages are dark by themselves.
   * @returns {boolean} Whether that is new.
   */
  learn(domain, isDark) {
    const isNew = darkSites.get(domain) !== isDark;
    // The site moves to the end, so the first one was seen longest ago.
    darkSites.delete(domain);
    darkSites.set(domain, isDark);
    if (darkSites.size > MAX_SITES) {
      darkSites.delete(darkSites.keys().next().value);
    }
    return isNew;
  },

  isExcluded(domain) {
    return excluded().some(site => covers(site, domain));
  },

  setExcluded(domain, exclude) {
    const sites = excluded().filter(site => !covers(site, domain));
    if (exclude) {
      sites.push(domain);
    }
    prefs.setStringPref(EXCLUDED_PREF, sites.join(","));
  },
};
