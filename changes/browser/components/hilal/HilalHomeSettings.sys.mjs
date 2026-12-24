/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Settings > Home: Firefox's own choices for the home page and new tabs. What
 * Hilal's page shows is chosen on the page itself, so there is only a link.
 */

const CUSTOMIZE_URL = "about:home#customize";

function setupPageGroup({ Preferences }) {
  Preferences.addSetting({ id: "hilalCustomizeNewTab" });
  return {
    inProgress: true,
    headingLevel: 2,
    iconSrc: "chrome://browser/skin/home.svg",
    l10nId: "hilal-home-newtab-group",
    items: [
      {
        id: "hilalCustomizeNewTab",
        control: "moz-box-link",
        controlAttrs: { href: CUSTOMIZE_URL },
        iconSrc: "chrome://browser/skin/customize.svg",
        l10nId: "hilal-home-newtab-customize",
      },
    ],
  };
}

export const HilalHomeSettings = {
  init() {
    Services.obs.addObserver(this, "home-pane-loaded");
    Services.obs.addObserver(this, "customHomepage-pane-loaded");
  },

  observe(win) {
    // What Firefox's own new tab page would do
    const { AboutPreferences } = ChromeUtils.importESModule(
      "resource://newtab/lib/AboutPreferences.sys.mjs"
    );
    const { Management } = ChromeUtils.importESModule("resource://gre/modules/Extension.sys.mjs");
    Management.asyncLoadSettingsModules();
    const firefox = new AboutPreferences();
    firefox._setupHomeGroup = setupPageGroup;
    firefox.observe(win);

    const homepage = win.SettingGroupManager.get("homepage");
    homepage.iconSrc = "chrome://browser/skin/window.svg";
    for (const { options = [] } of homepage.items) {
      const home = options.find(({ value }) => value == "home");
      if (home) {
        home.l10nId = "hilal-home-choice-newtab";
      }
    }
  },
};
