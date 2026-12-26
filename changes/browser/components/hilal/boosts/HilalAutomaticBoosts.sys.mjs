/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";
import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const { prefs } = Services;

const MODE_PREF = "hilal.boosts.auto.mode";
const EXCLUDED_PREF = "hilal.boosts.auto.excluded";

// Which sites are dark by themselves, for as many as were seen last. The mode
// "compatible" leaves these alone. Only sites known to be light turn dark.
const darkSites = new Map();
const MAX_SITES = 500;

const excluded = () =>
  prefs
    .getStringPref(EXCLUDED_PREF)
    .split(/[\s,]+/)
    .filter(Boolean);

const covers = (site, domain) => domain == site || domain.endsWith(`.${site}`);

/**
 * The Boosts that Hilal makes by itself for sites without one. They give a
 * site the window's accent color, and a dark window turns light pages dark.
 */
export const HilalAutomaticBoosts = {
  get enabled() {
    return HilalBoosts.enabled && prefs.getStringPref(MODE_PREF) != "off";
  },

  /**
   * @param {string} domain
   * @param {Window} win The browser window that shows the page.
   * @returns {?object} Its Boost, as HilalBoosts has them.
   */
  get(domain, win) {
    const isDark = darkSites.get(domain);
    if (
      !this.enabled ||
      this.isExcluded(domain) ||
      (isDark && prefs.getStringPref(MODE_PREF) == "compatible")
    ) {
      return null;
    }
    return {
      ...HilalBoosts.DEFAULTS,
      enableColorBoost: true,
      autoTheme: true,
      smartInvert:
        isDark === false &&
        HilalTheme.isDark(win) &&
        prefs.getBoolPref("hilal.boosts.auto.darken"),
    };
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
