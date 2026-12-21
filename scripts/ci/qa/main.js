/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

/** @import MozBoxItem from 'moz-src:///toolkit/content/widgets/moz-box-item/moz-box-item.mjs';*/
/** @import { MozOption } from 'moz-src:///toolkit/content/widgets/moz-select/moz-select.mjs';*/
/** @import MozSelect from 'moz-src:///toolkit/content/widgets/moz-select/moz-select.mjs';*/
/** @import MozBoxGroup from 'chrome://global/content/elements/moz-box-group.mjs'; */
/** @import { AsyncSettingHandler } from 'chrome://global/content/preferences/AsyncSetting.mjs'; */
/** @import { HandlerInfoWrapper, ApplicationListItem } from './config/downloads.mjs';*/

/* import-globals-from extensionControlled.js */
/* import-globals-from preferences.js */
/* import-globals-from /toolkit/mozapps/preferences/fontbuilder.js */
/* import-globals-from /browser/base/content/aboutDialog-appUpdater.js */
/* global ContextualIdentityService, MozXULElement, Services */

/**
 * @import { Setting } from "chrome://global/content/preferences/Setting.mjs"
 */

/**
 * Imports a module into this window's global.
 *
 * These imports spin the event loop until the module graph has been fetched, so
 * the tab can be closed while one of them is in flight. Once that has happened
 * there is nothing left to set up, and evaluating the top level code of another
 * module against the torn down window only produces errors, so stop importing.
 *
 * @param {string} uri
 * @returns {object}
 */
function importIntoWindow(uri) {
  if (window.closed) {
    return {};
  }
  return ChromeUtils.importESModule(uri, { global: "current" });
}

const { Multilingual } = importIntoWindow(
  "chrome://browser/content/preferences/config/languages.mjs"
);

ChromeUtils.defineESModuleGetters(this, {
  BackgroundUpdate: "resource://gre/modules/BackgroundUpdate.sys.mjs",
  ContextualIdentityService:
    "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
  UpdateListener: "resource://gre/modules/UpdateListener.sys.mjs",
  LinkPreview: "moz-src:///browser/components/genai/LinkPreview.sys.mjs",
  MigrationUtils: "resource:///modules/MigrationUtils.sys.mjs",
  TranslationsParent: "resource://gre/actors/TranslationsParent.sys.mjs",
  TranslationsUtils:
    "chrome://global/content/translations/TranslationsUtils.mjs",
  WindowsLaunchOnLogin: "resource://gre/modules/WindowsLaunchOnLogin.sys.mjs",
  NimbusFeatures: "resource://nimbus/ExperimentAPI.sys.mjs",
  FormAutofillPreferences:
    "resource://autofill/FormAutofillPreferences.sys.mjs",
});

importIntoWindow(
  "chrome://browser/content/preferences/config/accessibility.mjs"
);
importIntoWindow(
  "chrome://browser/content/preferences/config/about-firefox.mjs"
);
importIntoWindow("chrome://browser/content/preferences/config/appearance.mjs");
importIntoWindow(
  "chrome://browser/content/preferences/config/tabs-browsing.mjs"
);

// Constants & Enumeration Values
const TYPE_PDF = "application/pdf";

const PREF_PDFJS_DISABLED = "pdfjs.disabled";

// Pref for when containers is being controlled
const PREF_CONTAINERS_EXTENSION = "privacy.userContext.extension";

// Strings to identify ExtensionSettingsStore overrides
const CONTAINERS_KEY = "privacy.containers";

const ICON_URL_APP =
  AppConstants.platform == "linux"
    ? "moz-icon://dummy.exe?size=16"
    : "chrome://browser/skin/preferences/application.png";

// For CSS. Can be one of "ask", "save" or "handleInternally". If absent, the icon URL
// was set by us to a custom handler icon and CSS should not try to override it.
const APP_ICON_ATTR_NAME = "appHandlerIcon";

const OPEN_EXTERNAL_LINK_NEXT_TO_ACTIVE_TAB_VALUE =
  Ci.nsIBrowserDOMWindow.OPEN_NEWTAB_AFTER_CURRENT;

/**
 * @param {Setting} featureSetting
 * @param {Setting} defaultSetting
 */
function canShowAiFeature(featureSetting, defaultSetting) {
  return (
    featureSetting.value != "blocked" &&
    !(featureSetting.value == "default" && defaultSetting.value == "blocked")
  );
}

Preferences.addAll([
  // Startup
  { id: "browser.startup.page", type: "int" },
  { id: "browser.sessionstore.newTabOnRestore", type: "bool" },
  { id: "browser.startup.windowsLaunchOnLogin.enabled", type: "bool" },
  { id: "browser.privatebrowsing.autostart", type: "bool" },

  // AI Controls, these pref values can affect settings on the main pane and
  // have base Settings here
  { id: "browser.ai.control.default", type: "string" },
  { id: "browser.ai.control.translations", type: "string" },
  { id: "browser.ai.control.pdfjsAltText", type: "string" },
  { id: "browser.ai.control.smartTabGroups", type: "string" },
  { id: "browser.ai.control.linkPreviewKeyPoints", type: "string" },
  { id: "browser.ai.control.sidebarChatbot", type: "string" },
  { id: "browser.ai.control.smartWindow", type: "string" },

  // Update
  { id: "browser.preferences.advanced.selectedTabIndex", type: "int" },
  { id: "browser.search.update", type: "bool" },

  {
    id: "privacy.userContext.newTabContainerOnLeftClick.enabled",
    type: "bool",
  },

  // Hilal Browser settings
  { id: "hilal.boosts.auto_palette.enabled", type: "bool" },
  { id: "hilal.workspaces.enabled", type: "bool" },
  { id: "hilal.workspaces.pinned.public", type: "bool" },
  { id: "hilal.workspaces.groups.public", type: "bool" },
  { id: "hilal.urlbar.showWorkspaceName", type: "bool" },
  { id: "hilal.compact.enabled", type: "bool" },
  { id: "hilal.compact.hide_toolbox", type: "bool" },
  { id: "hilal.sidebar.footer.bookmarks", type: "bool" },
  { id: "hilal.sidebar.footer.history", type: "bool" },
  { id: "hilal.sidebar.footer.passwords", type: "bool" },
  { id: "hilal.sidebar.footer.downloads", type: "bool" },
  { id: "hilal.sidebar.footer.privacy", type: "bool" },
  { id: "hilal.sidebar.footer.settings", type: "bool" },
  { id: "hilal.theme.accentMode", type: "string" },
  { id: "hilal.theme.globalAccentColor", type: "string" },
  { id: "hilal.icon.mode", type: "string" },
  { id: "hilal.icon.color", type: "string" },
  { id: "hilal.privacy.level", type: "string" },
]);

if (AppConstants.HAVE_SHELL_SERVICE) {
  Preferences.addAll([
    { id: "browser.shell.checkDefaultBrowser", type: "bool" },
  ]);
}

Preferences.addSetting({
  id: "privateBrowsingAutoStart",
  pref: "browser.privatebrowsing.autostart",
});

Preferences.addSetting(
  /** @type {{ _getLaunchOnLoginApprovedCachedValue: boolean } & SettingConfig} */ ({
    id: "launchOnLoginApproved",
    _getLaunchOnLoginApprovedCachedValue: true,
    get() {
      return this._getLaunchOnLoginApprovedCachedValue;
    },
    // Check for a launch on login registry key
    // This accounts for if a user manually changes it in the registry
    // Disabling in Task Manager works outside of just deleting the registry key
    // in HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run
    // but it is not possible to change it back to enabled as the disabled value is just a random
    // hexadecimal number
    setup() {
      if (AppConstants.platform !== "win") {
        /**
         * WindowsLaunchOnLogin isnt available if not on windows
         * but this setup function still fires, so must prevent
         * WindowsLaunchOnLogin.getLaunchOnLoginApproved
         * below from executing unnecessarily.
         */
        return;
      }
      // @ts-ignore bug 1996860
      WindowsLaunchOnLogin.getLaunchOnLoginApproved().then(val => {
        this._getLaunchOnLoginApprovedCachedValue = val;
      });
    },
  })
);

Preferences.addSetting({
  id: "windowsLaunchOnLoginEnabled",
  pref: "browser.startup.windowsLaunchOnLogin.enabled",
});

Preferences.addSetting(
  /** @type {{_getLaunchOnLoginEnabledValue: boolean, startWithLastProfile: boolean} & SettingConfig} */ ({
    id: "windowsLaunchOnLogin",
    deps: ["launchOnLoginApproved", "windowsLaunchOnLoginEnabled"],
    _getLaunchOnLoginEnabledValue: false,
    get startWithLastProfile() {
      return Cc["@mozilla.org/toolkit/profile-service;1"].getService(
        Ci.nsIToolkitProfileService
      ).startWithLastProfile;
    },
    get() {
      return this._getLaunchOnLoginEnabledValue;
    },
    setup(emitChange) {
      if (AppConstants.platform !== "win") {
        /**
         * WindowsLaunchOnLogin isnt available if not on windows
         * but this setup function still fires, so must prevent
         * WindowsLaunchOnLogin.getLaunchOnLoginEnabled
         * below from executing unnecessarily.
         */
        return;
      }

      /** @type {boolean} */
      let getLaunchOnLoginEnabledValue;
      let maybeEmitChange = () => {
        if (
          getLaunchOnLoginEnabledValue !== this._getLaunchOnLoginEnabledValue
        ) {
          this._getLaunchOnLoginEnabledValue = getLaunchOnLoginEnabledValue;
          emitChange();
        }
      };
      if (!this.startWithLastProfile) {
        getLaunchOnLoginEnabledValue = false;
        maybeEmitChange();
      } else {
        // @ts-ignore bug 1996860
        WindowsLaunchOnLogin.getLaunchOnLoginEnabled().then(val => {
          getLaunchOnLoginEnabledValue = val;
          maybeEmitChange();
        });
      }
    },
    visible: ({ windowsLaunchOnLoginEnabled }) => {
      let isVisible =
        AppConstants.platform === "win" && windowsLaunchOnLoginEnabled.value;
      if (isVisible) {
        // @ts-ignore bug 1996860
        NimbusFeatures.windowsLaunchOnLogin.recordExposureEvent({
          once: true,
        });
      }
      return isVisible;
    },
    disabled({ launchOnLoginApproved }) {
      return !this.startWithLastProfile || !launchOnLoginApproved.value;
    },
    onUserChange(checked) {
      Glean.launchOnLogin.userToggle.record({ enabled: checked });
      if (checked) {
        // windowsLaunchOnLogin has been checked: create registry key or shortcut
        // The shortcut is created with the same AUMID as Firefox itself. However,
        // this is not set during browser tests and the fallback of checking the
        // registry fails. As such we pass an arbitrary AUMID for the purpose
        // of testing.
        // @ts-ignore bug 1996860
        WindowsLaunchOnLogin.createLaunchOnLogin();
        Services.prefs.setBoolPref(
          "browser.startup.windowsLaunchOnLogin.disableLaunchOnLoginPrompt",
          true
        );
      } else {
        // windowsLaunchOnLogin has been unchecked: delete registry key and shortcut
        // @ts-ignore bug 1996860
        WindowsLaunchOnLogin.removeLaunchOnLogin();
      }
    },
  })
);

Preferences.addSetting({
  id: "windowsLaunchOnLoginDisabledProfileBox",
  deps: ["windowsLaunchOnLoginEnabled"],
  visible: ({ windowsLaunchOnLoginEnabled }) => {
    if (AppConstants.platform !== "win") {
      return false;
    }
    let startWithLastProfile = Cc[
      "@mozilla.org/toolkit/profile-service;1"
    ].getService(Ci.nsIToolkitProfileService).startWithLastProfile;

    return !startWithLastProfile && windowsLaunchOnLoginEnabled.value;
  },
});

Preferences.addSetting({
  id: "windowsLaunchOnLoginDisabledBox",
  deps: ["launchOnLoginApproved", "windowsLaunchOnLoginEnabled"],
  visible: ({ launchOnLoginApproved, windowsLaunchOnLoginEnabled }) => {
    if (AppConstants.platform !== "win") {
      return false;
    }
    let startWithLastProfile = Cc[
      "@mozilla.org/toolkit/profile-service;1"
    ].getService(Ci.nsIToolkitProfileService).startWithLastProfile;

    return (
      startWithLastProfile &&
      !launchOnLoginApproved.value &&
      windowsLaunchOnLoginEnabled.value
    );
  },
});

Preferences.addSetting({
  /**
   * The "Open previous windows and tabs" option on about:preferences page.
   */
  id: "browserRestoreSession",
  pref: "browser.startup.page",
  deps: ["privateBrowsingAutoStart"],
  get:
    /**
     * Returns the value of the "Open previous windows and tabs" option based
     * on the value of the browser.privatebrowsing.autostart pref.
     *
     * @param {number | undefined} value
     * @returns {boolean}
     */
    value => {
      const pbAutoStartPref = Preferences.get(
        "browser.privatebrowsing.autostart"
      );
      let newValue = pbAutoStartPref.value
        ? false
        : value === gMainPane.STARTUP_PREF_RESTORE_SESSION;

      return newValue;
    },
  set: checked => {
    const startupPref = Preferences.get("browser.startup.page");
    let newValue;

    if (checked) {
      // We need to restore the blank homepage setting in our other pref
      if (startupPref.value === gMainPane.STARTUP_PREF_BLANK) {
        // @ts-ignore bug 1996860
        HomePage.safeSet("about:blank");
      }
      newValue = gMainPane.STARTUP_PREF_RESTORE_SESSION;
    } else {
      newValue = gMainPane.STARTUP_PREF_HOMEPAGE;
    }
    return newValue;
  },
  disabled: deps => {
    return deps.privateBrowsingAutoStart.value;
  },
});

Preferences.addSetting({
  id: "sessionRestoreNewTab",
  pref: "browser.sessionstore.newTabOnRestore",
  deps: ["browserRestoreSession"],
  visible: () =>
    Services.prefs.getBoolPref(
      "browser.sessionstore.newTabOnRestore.showSetting",
      false
    ),
  disabled: deps => !deps.browserRestoreSession.value,
});

Preferences.addSetting({
  id: "containersPane",
  onUserClick(e) {
    e.preventDefault();
    gotoPref("paneContainers2");
  },
});
Preferences.addSetting({ id: "containersPlaceholder" });
Preferences.addSetting({
  id: "legacyTranslationsVisible",
  deps: ["aiControlDefault", "aiControlTranslations"],
  visible: ({ aiControlDefault, aiControlTranslations }) =>
    !Services.prefs.getBoolPref("browser.settings-redesign.enabled", false) &&
    canShowAiFeature(aiControlTranslations, aiControlDefault),
});

Preferences.addSetting({
  id: "connectionSettings",
  onUserClick: () => gMainPane.showConnections(),
  controllingExtensionInfo: {
    storeId: PROXY_KEY,
    l10nId: "extension-controlling-proxy-config",
    allowControl: true,
  },
});

/**
 * A helper object containing all logic related to
 * setting the browser as the user's default.
 */
const DefaultBrowserHelper = {
  /**
   * @type {number}
   */
  _backoffIndex: 0,

  /**
   * @type {number | undefined}
   */
  _pollingTimer: undefined,

  /**
   * Keeps track of the last known browser
   * default value set to compare while polling.
   *
   * @type {boolean | undefined}
   */
  _lastPolledIsDefault: undefined,

  /**
   * @type {typeof import('../shell/ShellService.sys.mjs').ShellService | undefined}
   */
  get shellSvc() {
    return (
      AppConstants.HAVE_SHELL_SERVICE &&
      // @ts-ignore from utilityOverlay.js
      getShellService()
    );
  },

  /**
   * Sets up polling of whether the browser is set to default,
   * and calls provided hasChanged function when the state changes.
   *
   * @param {Function} hasChanged
   */
  pollForDefaultChanges(hasChanged) {
    if (this._pollingTimer) {
      return;
    }
    this._lastPolledIsDefault = this.isBrowserDefault;

    // Exponential backoff mechanism will delay the polling times if user doesn't
    // trigger SetDefaultBrowser for a long time.
    const backoffTimes = [
      1000, 1000, 1000, 1000, 2000, 2000, 2000, 5000, 5000, 10000,
    ];

    const pollForDefaultBrowser = () => {
      if (
        (location.hash == "" ||
          location.hash == "#general" ||
          location.hash == "#sync") &&
        document.visibilityState == "visible"
      ) {
        const { isBrowserDefault } = this;
        if (isBrowserDefault !== this._lastPolledIsDefault) {
          this._lastPolledIsDefault = isBrowserDefault;
          hasChanged();
        }
      }

      if (!this._pollingTimer) {
        return;
      }

      // approximately a "requestIdleInterval"
      this._pollingTimer = window.setTimeout(
        () => {
          window.requestIdleCallback(pollForDefaultBrowser);
        },
        backoffTimes[
          this._backoffIndex + 1 < backoffTimes.length
            ? this._backoffIndex++
            : backoffTimes.length - 1
        ]
      );
    };

    this._pollingTimer = window.setTimeout(() => {
      window.requestIdleCallback(pollForDefaultBrowser);
    }, backoffTimes[this._backoffIndex]);
  },

  /**
   * Stops timer for polling changes.
   */
  clearPollingForDefaultChanges() {
    if (this._pollingTimer) {
      clearTimeout(this._pollingTimer);
      this._pollingTimer = undefined;
    }
  },

  /**
   *  Checks if the browser is default through the shell service.
   */
  get isBrowserDefault() {
    if (!this.canCheck) {
      return false;
    }
    return this.shellSvc?.isDefaultBrowser(false, true);
  },

  /**
   * Attempts to set the browser as the user's
   * default through the shell service.
   *
   * @returns {Promise<void>}
   */
  async setDefaultBrowser() {
    // Reset exponential backoff delay time in order to do visual update in pollForDefaultBrowser.
    this._backoffIndex = 0;

    try {
      await this.shellSvc?.setDefaultBrowser(false);
    } catch (e) {
      console.error(e);
    }
  },

  /**
   * Checks whether the browser is capable of being made default.
   *
   * @type {boolean}
   */
  get canCheck() {
    return (
      this.shellSvc &&
      /**
       * Flatpak does not support setting nor detection of default browser
       */
      !gGIOService?.isRunningUnderFlatpak
    );
  },
};

Preferences.addSetting({
  id: "alwaysCheckDefault",
  pref: "browser.shell.checkDefaultBrowser",
  setup: emitChange => {
    if (!DefaultBrowserHelper.canCheck) {
      return;
    }
    DefaultBrowserHelper.pollForDefaultChanges(emitChange);
    // eslint-disable-next-line consistent-return
    return () => DefaultBrowserHelper.clearPollingForDefaultChanges();
  },
  /**
   * Show button for setting browser as default browser or information that
   * browser is already the default browser.
   */
  visible: () => DefaultBrowserHelper.canCheck,
  disabled: (_, setting) =>
    !DefaultBrowserHelper.canCheck ||
    setting.locked ||
    DefaultBrowserHelper.isBrowserDefault,
});

Preferences.addSetting({
  id: "isDefaultPane",
  deps: ["alwaysCheckDefault"],
  visible: () =>
    DefaultBrowserHelper.canCheck &&
    DefaultBrowserHelper.isBrowserDefault &&
    Services.policies.isAllowed("setDefaultBrowser") &&
    !Services.prefs.prefIsLocked("pref.general.disable_button.default_browser"),
});

Preferences.addSetting({
  id: "isNotDefaultPane",
  deps: ["alwaysCheckDefault"],
  visible: () =>
    DefaultBrowserHelper.canCheck &&
    !DefaultBrowserHelper.isBrowserDefault &&
    Services.policies.isAllowed("setDefaultBrowser") &&
    !Services.prefs.prefIsLocked("pref.general.disable_button.default_browser"),
  onUserClick: (e, { alwaysCheckDefault }) => {
    if (!DefaultBrowserHelper.canCheck) {
      return;
    }
    const setDefaultButton = /** @type {MozButton} */ (e.target);

    if (!setDefaultButton) {
      return;
    }
    if (setDefaultButton.disabled) {
      return;
    }

    /**
     * Disable the set default button, so that the user
     * doesn't try to hit it again while browser is being set to default.
     */
    setDefaultButton.disabled = true;
    alwaysCheckDefault.value = true;
    DefaultBrowserHelper.setDefaultBrowser().finally(() => {
      setDefaultButton.disabled = false;
    });
  },
});

// AI Control pref settings
Preferences.addSetting({
  id: "aiControlDefault",
  pref: "browser.ai.control.default",
});
Preferences.addSetting({
  id: "aiControlTranslations",
  pref: "browser.ai.control.translations",
});
Preferences.addSetting({
  id: "aiControlPdfjsAltText",
  pref: "browser.ai.control.pdfjsAltText",
});
Preferences.addSetting({
  id: "aiControlSmartTabGroups",
  pref: "browser.ai.control.smartTabGroups",
});
Preferences.addSetting({
  id: "aiControlLinkPreviews",
  pref: "browser.ai.control.linkPreviewKeyPoints",
});
Preferences.addSetting({
  id: "aiControlSidebarChatbot",
  pref: "browser.ai.control.sidebarChatbot",
});
Preferences.addSetting({
  id: "aiControlSmartWindow",
  pref: "browser.ai.control.smartWindow",
});

function createDefaultBrowserConfig({
  includeIsDefaultPane = true,
  inProgress = false,
  hiddenFromSearch = false,
} = {}) {
  const isDefaultPane = {
    id: "isDefaultPane",
    l10nId: "is-default-browser-2",
    control: "moz-promo",
    controlAttrs: {
      imagesrc: "chrome://global/skin/illustrations/kit-happy.svg",
      imagedisplay: "cover",
    },
  };

  const isNotDefaultPane = {
    id: "isNotDefaultPane",
    l10nId: "is-not-default-browser-2",
    control: "moz-promo",
    options: [
      {
        control: "moz-button",
        l10nId: "set-as-my-default-browser-2",
        id: "setDefaultButton",
        slot: "actions",

        controlAttrs: {
          type: "primary",
        },
      },
    ],
  };

  const items = includeIsDefaultPane
    ? [isDefaultPane, isNotDefaultPane]
    : [isNotDefaultPane];

  return {
    l10nId: "home-default-browser-title",
    headingLevel: 2,
    items,
    ...(inProgress && { inProgress }),
    ...(hiddenFromSearch && { hiddenFromSearch }),
  };
}

function createStartupConfig(hidden = false) {
  return {
    l10nId: "startup-group",
    headingLevel: 2,
    hidden,
    items: [
      {
        id: "browserRestoreSession",
        l10nId: "startup-restore-windows-and-tabs",
        items: [
          {
            id: "sessionRestoreNewTab",
            l10nId: "windows-launch-on-login-open-new-tab",
          },
        ],
      },
      {
        id: "windowsLaunchOnLogin",
        l10nId: "windows-launch-on-login",
      },
      {
        id: "windowsLaunchOnLoginDisabledBox",
        control: "moz-message-bar",
        controlAttrs: {
          role: "status",
        },
        options: [
          {
            control: "span",
            l10nId: "windows-launch-on-login-disabled",
            slot: "message",
            options: [
              {
                control: "a",
                controlAttrs: {
                  "data-l10n-name": "startup-link",
                  href: "ms-settings:startupapps",
                  target: "_self",
                },
              },
            ],
          },
        ],
      },
      {
        id: "windowsLaunchOnLoginDisabledProfileBox",
        control: "moz-message-bar",
        l10nId: "startup-windows-launch-on-login-profile-disabled",
        controlAttrs: {
          role: "status",
        },
      },
      {
        id: "alwaysCheckDefault",
        l10nId: "always-check-default",
      },
    ],
  };
}

SettingGroupManager.registerGroups({
  defaultBrowser: createDefaultBrowserConfig(),
  startup: createStartupConfig(
    Services.prefs.getBoolPref("browser-settings-redesign.enabled", false)
  ),
});

/**
 * @param {string} id - ID of {@link SettingGroup} custom element.
 */
function initSettingGroup(id) {
  /** @type {SettingGroup[]} */
  let groups = document.querySelectorAll(`setting-group[groupid=${id}]`);
  const config = SettingGroupManager.get(id);
  for (let group of groups) {
    if (group && config) {
      let sectionEnabled = srdSectionEnabled(id);

      if (
        (sectionEnabled && group.hasAttribute("data-srd-migrated")) ||
        (config.inProgress && !sectionEnabled)
      ) {
        group.remove();
      }

      let legacySections = document.querySelectorAll(
        `[data-srd-groupid=${id}]`
      );
      for (let section of legacySections) {
        if (sectionEnabled) {
          section.hidden = true;
          section.removeAttribute("data-category");
          section.setAttribute("data-hidden-from-search", "true");
        }
      }
      group.config = config;
      group.getSetting = Preferences.getSetting.bind(Preferences);
      group.srdEnabled = srdSectionPrefs.all;
    }
  }
}

// A promise that resolves when the list of application handlers is loaded.
// We store this in a global so tests can await it.
var promiseLoadHandlersList;

// Load the preferences string bundle for other locales with fallbacks.
function getBundleForLocales(newLocales) {
  let locales = Array.from(
    new Set([
      ...newLocales,
      ...Services.locale.requestedLocales,
      Services.locale.lastFallbackLocale,
    ])
  );
  return new Localization(
    ["browser/preferences/preferences.ftl", "branding/brand.ftl"],
    false,
    undefined,
    locales
  );
}

var gNodeToObjectMap = new WeakMap();

var gMainPane = {
  // browser.startup.page values
  STARTUP_PREF_BLANK: 0,
  STARTUP_PREF_HOMEPAGE: 1,
  STARTUP_PREF_RESTORE_SESSION: 3,

  /**
   * Initialization of gMainPane.
   */
  init() {
    /**
     * @param {string} aId
     * @param {string} aEventType
     * @param {(ev: Event) => void} aCallback
     */
    function setEventListener(aId, aEventType, aCallback) {
      document
        .getElementById(aId)
        .addEventListener(aEventType, aCallback.bind(gMainPane));
    }

    this.displayUseSystemLocale();

    if (Services.prefs.getBoolPref("intl.multilingual.enabled")) {
      gMainPane.initPrimaryBrowserLanguageUI();
    }

    gMainPane.initTranslations();

    // Initialize settings groups from the config object.
    initSettingGroup("browserLayout");
    initSettingGroup("appearance");
    initSettingGroup("drm");
    initSettingGroup("contrast");
    initSettingGroup("zoom");
    initSettingGroup("fonts");
    initSettingGroup("browserLanguage");
    initSettingGroup("websiteLanguage");
    initSettingGroup("browsing");
    initSettingGroup("keyboardAndScrolling");
    initSettingGroup("motionAndLink");
    initSettingGroup("updates");
    initSettingGroup("translations");
    initSettingGroup("spellCheck");
    initSettingGroup("performance");
    initSettingGroup("defaultBrowser");
    initSettingGroup("startup");
    initSettingGroup("importBrowserData");
    initSettingGroup("tabs");
    initSettingGroup("profiles");
    initSettingGroup("profilePane");

    setEventListener("manageBrowserLanguagesButton", "command", function () {
      gMainPane.showBrowserLanguagesSubDialog({ search: false });
    });

    setEventListener("chooseLanguage", "command", gMainPane.showLanguages);

    // Initilize Application section.

    if (!srdSectionEnabled("applications")) {
      AppFileHandler._init();
    }

    // Listen for window unload so we can remove our preference observers.
    window.addEventListener("unload", this);

    // Notify observers that the UI is now ready
    Services.obs.notifyObservers(window, "main-pane-loaded");
    this.setInitialized();
  },

  preInit() {
    promiseLoadHandlersList = new Promise((resolve, reject) => {
      window.addEventListener(
        "pageshow",
        async () => {
          await this.initialized;
          try {
            if (!srdSectionEnabled("applications")) {
              await AppFileHandler.preInit();
              Services.obs.notifyObservers(window, "app-handler-loaded");
            }
            resolve();
          } catch (ex) {
            reject(ex);
          }
        },
        { once: true }
      );
    });
  },

  handleSubcategory(subcategory) {
    if (Services.policies && !Services.policies.isAllowed("profileImport")) {
      return false;
    }
    if (subcategory == "migrate") {
      this.showMigrationWizardDialog();
      return true;
    }

    if (subcategory == "migrate-autoclose") {
      this.showMigrationWizardDialog({ closeTabWhenDone: true });
    }

    return false;
  },

  // CONTAINERS

  /*
   * preferences:
   *
   * privacy.userContext.enabled
   * - true if containers is enabled
   */

  async onGetStarted() {
    if (!AppConstants.MOZ_DEV_EDITION) {
      return;
    }
    const win = Services.wm.getMostRecentWindow("navigator:browser");
    if (!win) {
      return;
    }
    const user = await fxAccounts.getSignedInUser();
    if (user) {
      // We have a user, open Sync preferences in the same tab
      win.openTrustedLinkIn("about:preferences#sync", "current");
      return;
    }
    if (!(await FxAccounts.canConnectAccount())) {
      return;
    }
    let url =
      await FxAccounts.config.promiseConnectAccountURI("dev-edition-setup");
    let accountsTab = win.gBrowser.addWebTab(url);
    win.gBrowser.selectedTab = accountsTab;
  },

  // HOME PAGE
  /*
   * Preferences:
   *
   * browser.startup.page
   * - what page(s) to show when the user starts the application, as an integer:
   *
   *     0: a blank page (DEPRECATED - this can be set via browser.startup.homepage)
   *     1: the home page (as set by the browser.startup.homepage pref)
   *     2: the last page the user visited (DEPRECATED)
   *     3: windows and tabs from the last session (a.k.a. session restore)
   *
   *   The deprecated option is not exposed in UI; however, if the user has it
   *   selected and doesn't change the UI for this preference, the deprecated
   *   option is preserved.
   */

  /**
   * Utility function to enable/disable the button specified by aButtonID based
   * on the value of the Boolean preference specified by aPreferenceID.
   */
  updateButtons(aButtonID, aPreferenceID) {
    var button = document.getElementById(aButtonID);
    var preference = Preferences.get(aPreferenceID);
    button.disabled = !preference.value;
    return undefined;
  },

  /**
   * Initialize the translations view.
   */
  async initTranslations() {
    let legacyTranslationsVisible = Preferences.getSetting(
      "legacyTranslationsVisible"
    );
    /**
     * Which phase a language download is in.
     *
     * @typedef {"downloaded" | "loading" | "uninstalled"} DownloadPhase
     */

    let translationsGroup = document.getElementById("translationsGroup");
    let setTranslationsGroupVisbility = () => {
      // Immediately show the group so that the async load of the component does
      // not cause the layout to jump. The group will be empty initially.
      translationsGroup.hidden = !legacyTranslationsVisible.visible;
      translationsGroup.classList.toggle(
        "setting-hidden",
        translationsGroup.hidden
      );
    };
    setTranslationsGroupVisbility();

    legacyTranslationsVisible.on("change", setTranslationsGroupVisbility);
    window.addEventListener(
      "unload",
      () =>
        legacyTranslationsVisible.off("change", setTranslationsGroupVisbility),
      { once: true }
    );

    class TranslationsState {
      /**
       * The fully initialized state.
       *
       * @param {object} supportedLanguages
       * @param {Array<{ langTag: string, displayName: string}>} languageList
       * @param {Map<string, DownloadPhase>} downloadPhases
       */
      constructor(supportedLanguages, languageList, downloadPhases) {
        this.supportedLanguages = supportedLanguages;
        this.languageList = languageList;
        this.downloadPhases = downloadPhases;
      }

      /**
       * Handles all of the async initialization logic.
       */
      static async create() {
        const supportedLanguages =
          await TranslationsParent.getSupportedLanguages();
        const languageList =
          TranslationsParent.getLanguageList(supportedLanguages);
        const downloadPhases =
          await TranslationsState.createDownloadPhases(languageList);

        if (supportedLanguages.languagePairs.length === 0) {
          throw new Error(
            "The supported languages list was empty. RemoteSettings may not be available at the moment."
          );
        }

        return new TranslationsState(
          supportedLanguages,
          languageList,
          downloadPhases
        );
      }

      /**
       * Determine the download phase of each language file.
       *
       * @param {Array<{ langTag: string, displayName: string}>} languageList
       * @returns {Promise<Map<string, DownloadPhase>>} Map the language tag to whether it is downloaded.
       */
      static async createDownloadPhases(languageList) {
        const downloadPhases = new Map();
        for (const { langTag } of languageList) {
          downloadPhases.set(
            langTag,
            (await TranslationsParent.hasAllFilesForLanguage(langTag))
              ? "downloaded"
              : "uninstalled"
          );
        }
        return downloadPhases;
      }
    }

    class TranslationsView {
      /** @type {Map<string, XULButton>} */
      deleteButtons = new Map();
      /** @type {Map<string, XULButton>} */
      downloadButtons = new Map();

      /**
       * @param {TranslationsState} state
       */
      constructor(state) {
        this.state = state;
        this.elements = {
          settingsButton: document.getElementById(
            "translations-manage-settings-button"
          ),
          installList: document.getElementById(
            "translations-manage-install-list"
          ),
          installAll: document.getElementById(
            "translations-manage-install-all"
          ),
          deleteAll: document.getElementById("translations-manage-delete-all"),
          error: document.getElementById("translations-manage-error"),
        };
        this.setup();
      }

      setup() {
        this.buildLanguageList();

        this.elements.settingsButton.addEventListener(
          "command",
          gMainPane.showTranslationsSettings
        );
        this.elements.installAll.addEventListener(
          "command",
          this.handleInstallAll
        );
        this.elements.deleteAll.addEventListener(
          "command",
          this.handleDeleteAll
        );

        Services.obs.addObserver(this, "intl:app-locales-changed");
      }

      destroy() {
        Services.obs.removeObserver(this, "intl:app-locales-changed");
      }

      handleInstallAll = async () => {
        this.hideError();
        this.disableButtons(true);
        try {
          await TranslationsParent.downloadAllFiles();
          this.markAllDownloadPhases("downloaded");
        } catch (error) {
          TranslationsView.showError(
            "translations-manage-error-download",
            error
          );
          await this.reloadDownloadPhases();
          this.updateAllButtons();
        }
        this.disableButtons(false);
      };

      handleDeleteAll = async () => {
        this.hideError();
        this.disableButtons(true);
        try {
          await TranslationsUtils.deleteAllLanguageFiles();
          this.markAllDownloadPhases("uninstalled");
        } catch (error) {
          TranslationsView.showError("translations-manage-error-remove", error);
          // The download phases are invalidated with the error and must be reloaded.
          await this.reloadDownloadPhases();
          console.error(error);
        }
        this.disableButtons(false);
      };

      /**
       * @param {string} langTag
       * @returns {Function}
       */
      getDownloadButtonHandler(langTag) {
        return async () => {
          this.hideError();
          this.updateDownloadPhase(langTag, "loading");
          try {
            await TranslationsParent.downloadLanguageFiles(langTag);
            this.updateDownloadPhase(langTag, "downloaded");
          } catch (error) {
            TranslationsView.showError(
              "translations-manage-error-download",
              error
            );
            this.updateDownloadPhase(langTag, "uninstalled");
          }
        };
      }

      /**
       * @param {string} langTag
       * @returns {Function}
       */
      getDeleteButtonHandler(langTag) {
        return async () => {
          this.hideError();
          this.updateDownloadPhase(langTag, "loading");
          try {
            await TranslationsParent.deleteLanguageFiles(langTag);
            this.updateDownloadPhase(langTag, "uninstalled");
          } catch (error) {
            TranslationsView.showError(
              "translations-manage-error-remove",
              error
            );
            // The download phases are invalidated with the error and must be reloaded.
            await this.reloadDownloadPhases();
          }
        };
      }

      buildLanguageList() {
        const listFragment = document.createDocumentFragment();

        for (const { langTag, displayName } of this.state.languageList) {
          const hboxRow = document.createXULElement("hbox");
          hboxRow.classList.add("translations-manage-language");
          hboxRow.setAttribute("data-lang-tag", langTag);

          const languageLabel = document.createXULElement("label");
          languageLabel.textContent = displayName; // The display name is already localized.

          const downloadButton = document.createXULElement("button");
          const deleteButton = document.createXULElement("button");

          downloadButton.addEventListener(
            "command",
            this.getDownloadButtonHandler(langTag)
          );
          deleteButton.addEventListener(
            "command",
            this.getDeleteButtonHandler(langTag)
          );

          document.l10n.setAttributes(
            downloadButton,
            "translations-manage-language-download-button"
          );
          document.l10n.setAttributes(
            deleteButton,
            "translations-manage-language-remove-button"
          );

          downloadButton.hidden = true;
          deleteButton.hidden = true;

          this.deleteButtons.set(langTag, deleteButton);
          this.downloadButtons.set(langTag, downloadButton);

          hboxRow.appendChild(languageLabel);
          hboxRow.appendChild(downloadButton);
          hboxRow.appendChild(deleteButton);
          listFragment.appendChild(hboxRow);
        }
        this.updateAllButtons();
        this.elements.installList.appendChild(listFragment);
      }

      /**
       * Update the DownloadPhase for a single langTag.
       *
       * @param {string} langTag
       * @param {DownloadPhase} downloadPhase
       */
      updateDownloadPhase(langTag, downloadPhase) {
        this.state.downloadPhases.set(langTag, downloadPhase);
        this.updateButton(langTag, downloadPhase);
        this.updateHeaderButtons();
      }

      /**
       * Recreates the download map when the state is invalidated.
       */
      async reloadDownloadPhases() {
        this.state.downloadPhases =
          await TranslationsState.createDownloadPhases(this.state.languageList);
        this.updateAllButtons();
      }

      /**
       * Set all the downloads.
       *
       * @param {DownloadPhase} downloadPhase
       */
      markAllDownloadPhases(downloadPhase) {
        const { downloadPhases } = this.state;
        for (const key of downloadPhases.keys()) {
          downloadPhases.set(key, downloadPhase);
        }
        this.updateAllButtons();
      }

      /**
       * If all languages are downloaded, or no languages are downloaded then
       * the visibility of the buttons need to change.
       */
      updateHeaderButtons() {
        let allDownloaded = true;
        let allUninstalled = true;
        for (const downloadPhase of this.state.downloadPhases.values()) {
          if (downloadPhase === "loading") {
            // Don't count loading towards this calculation.
            continue;
          }
          allDownloaded &&= downloadPhase === "downloaded";
          allUninstalled &&= downloadPhase === "uninstalled";
        }

        this.elements.installAll.hidden = allDownloaded;
        this.elements.deleteAll.hidden = allUninstalled;
      }

      /**
       * Update the buttons according to their download state.
       */
      updateAllButtons() {
        this.updateHeaderButtons();
        for (const [langTag, downloadPhase] of this.state.downloadPhases) {
          this.updateButton(langTag, downloadPhase);
        }
      }

      /**
       * @param {string} langTag
       * @param {DownloadPhase} downloadPhase
       */
      updateButton(langTag, downloadPhase) {
        const downloadButton = this.downloadButtons.get(langTag);
        const deleteButton = this.deleteButtons.get(langTag);
        switch (downloadPhase) {
          case "downloaded":
            downloadButton.hidden = true;
            deleteButton.hidden = false;
            downloadButton.removeAttribute("disabled");
            break;
          case "uninstalled":
            downloadButton.hidden = false;
            deleteButton.hidden = true;
            downloadButton.removeAttribute("disabled");
            break;
          case "loading":
            downloadButton.hidden = false;
            deleteButton.hidden = true;
            downloadButton.setAttribute("disabled", "true");
            break;
        }
      }

      /**
       * @param {boolean} isDisabled
       */
      disableButtons(isDisabled) {
        this.elements.installAll.disabled = isDisabled;
        this.elements.deleteAll.disabled = isDisabled;
        for (const button of this.downloadButtons.values()) {
          button.disabled = isDisabled;
        }
        for (const button of this.deleteButtons.values()) {
          button.disabled = isDisabled;
        }
      }

      /**
       * This method is static in case an error happens during the creation of the
       * TranslationsState.
       *
       * @param {string} l10nId
       * @param {Error} error
       */
      static showError(l10nId, error) {
        console.error(error);
        const errorMessage = document.getElementById(
          "translations-manage-error"
        );
        errorMessage.hidden = false;
        document.l10n.setAttributes(errorMessage, l10nId);
      }

      hideError() {
        this.elements.error.hidden = true;
      }

      observe(_subject, topic, _data) {
        if (topic === "intl:app-locales-changed") {
          this.refreshLanguageListDisplay();
        }
      }

      refreshLanguageListDisplay() {
        try {
          const languageDisplayNames =
            TranslationsParent.createLanguageDisplayNames();

          for (const row of this.elements.installList.children) {
            const rowLangTag = row.getAttribute("data-lang-tag");
            if (!rowLangTag) {
              continue;
            }

            const label = row.querySelector("label");
            if (label) {
              const newDisplayName = languageDisplayNames.of(rowLangTag);
              if (label.textContent !== newDisplayName) {
                label.textContent = newDisplayName;
              }
            }
          }
        } catch (error) {
          console.error(error);
        }
      }
    }

    TranslationsState.create().then(
      state => {
        this._translationsView = new TranslationsView(state);
      },
      error => {
        // This error can happen when a user is not connected to the internet, or
        // RemoteSettings is down for some reason.
        TranslationsView.showError("translations-manage-error-list", error);
      }
    );
  },

  initPrimaryBrowserLanguageUI() {
    // This will register the "command" listener.
    let menulist = document.getElementById("primaryBrowserLocale");
    new SelectionChangedMenulist(menulist, event => {
      gMainPane.onPrimaryBrowserLanguageMenuChange(event);
    });

    gMainPane.updatePrimaryBrowserLanguageUI(Services.locale.appLocaleAsBCP47);
  },

  /**
   * Update the available list of locales and select the locale that the user
   * is "selecting". This could be the currently requested locale or a locale
   * that the user would like to switch to after confirmation.
   *
   * @param {string} selected - The selected BCP 47 locale.
   */
  async updatePrimaryBrowserLanguageUI(selected) {
    let available = await LangPackMatcher.getAvailableLocales();
    let localeNames = Services.intl.getLocaleDisplayNames(
      undefined,
      available,
      { preferNative: true }
    );
    let locales = available.map((code, i) => ({ code, name: localeNames[i] }));
    locales.sort((a, b) => a.name > b.name);

    let fragment = document.createDocumentFragment();
    for (let { code, name } of locales) {
      let menuitem = document.createXULElement("menuitem");
      menuitem.setAttribute("value", code);
      menuitem.setAttribute("label", name);
      fragment.appendChild(menuitem);
    }

    // Add an option to search for more languages if downloading is supported.
    if (Services.prefs.getBoolPref("intl.multilingual.downloadEnabled")) {
      let menuitem = document.createXULElement("menuitem");
      menuitem.id = "primaryBrowserLocaleSearch";
      menuitem.setAttribute(
        "label",
        await document.l10n.formatValue("browser-languages-search")
      );
      menuitem.setAttribute("value", "search");
      fragment.appendChild(menuitem);
    }

    let menulist = document.getElementById("primaryBrowserLocale");
    let menupopup = menulist.querySelector("menupopup");
    menupopup.textContent = "";
    menupopup.appendChild(fragment);
    menulist.value = selected;

    document.getElementById("browserLanguagesBox").hidden = false;
  },

  /* Show the confirmation message bar to allow a restart into the new locales. */
  async showConfirmLanguageChangeMessageBar(locales) {
    let messageBar = document.getElementById("confirmBrowserLanguage");

    // Get the bundle for the new locale.
    let newBundle = getBundleForLocales(locales);

    // Find the messages and labels.
    let messages = await Promise.all(
      [newBundle, document.l10n].map(async bundle =>
        bundle.formatValue("confirm-browser-language-change-description")
      )
    );
    let buttonLabels = await Promise.all(
      [newBundle, document.l10n].map(async bundle =>
        bundle.formatValue("confirm-browser-language-change-button")
      )
    );

    // If both the message and label are the same, just include one row.
    if (messages[0] == messages[1] && buttonLabels[0] == buttonLabels[1]) {
      messages.pop();
      buttonLabels.pop();
    }

    let contentContainer = messageBar.querySelector(
      ".message-bar-content-container"
    );
    contentContainer.textContent = "";

    for (let i = 0; i < messages.length; i++) {
      let messageContainer = document.createXULElement("hbox");
      messageContainer.classList.add("message-bar-content");
      messageContainer.style.flex = "1 50%";
      messageContainer.setAttribute("align", "center");

      let description = document.createXULElement("description");
      description.classList.add("message-bar-description");

      if (i == 0 && Services.intl.getScriptDirection(locales[0]) === "rtl") {
        description.classList.add("rtl-locale");
      }
      description.setAttribute("flex", "1");
      description.textContent = messages[i];
      messageContainer.appendChild(description);

      let button = document.createXULElement("button");
      button.addEventListener(
        "command",
        gMainPane.confirmBrowserLanguageChange
      );
      button.classList.add("message-bar-button");
      button.setAttribute("locales", locales.join(","));
      button.setAttribute("label", buttonLabels[i]);
      messageContainer.appendChild(button);

      contentContainer.appendChild(messageContainer);
    }

    messageBar.hidden = false;
    gMainPane.selectedLocalesForRestart = locales;
  },

  hideConfirmLanguageChangeMessageBar() {
    let messageBar = document.getElementById("confirmBrowserLanguage");
    messageBar.hidden = true;
    let contentContainer = messageBar.querySelector(
      ".message-bar-content-container"
    );
    contentContainer.textContent = "";
    gMainPane.requestingLocales = null;
  },

  /* Confirm the locale change and restart the browser in the new locale. */
  confirmBrowserLanguageChange(event) {
    let localesString = (event.target.getAttribute("locales") || "").trim();
    if (!localesString || !localesString.length) {
      return;
    }
    let locales = localesString.split(",");
    Multilingual.applyAndRestart(locales);
  },

  /* Show or hide the confirm change message bar based on the new locale. */
  onPrimaryBrowserLanguageMenuChange(event) {
    let locale = event.target.value;

    if (locale == "search") {
      gMainPane.showBrowserLanguagesSubDialog({ search: true });
      return;
    } else if (locale == Services.locale.appLocaleAsBCP47) {
      this.hideConfirmLanguageChangeMessageBar();
      return;
    }

    let newLocales = Array.from(
      new Set([locale, ...Services.locale.requestedLocales]).values()
    );

    Multilingual.recordTelemetry("reorder");

    switch (Multilingual.getTransitionType(newLocales)) {
      case Multilingual.TransitionType.RestartRequired:
        // Prepare to change the locales, as they were different.
        gMainPane.showConfirmLanguageChangeMessageBar(newLocales);
        gMainPane.updatePrimaryBrowserLanguageUI(newLocales[0]);
        break;
      case Multilingual.TransitionType.LiveReload:
        Services.locale.requestedLocales = newLocales;
        gMainPane.updatePrimaryBrowserLanguageUI(
          Services.locale.appLocaleAsBCP47
        );
        gMainPane.hideConfirmLanguageChangeMessageBar();
        break;
      case Multilingual.TransitionType.LocalesMatch:
        // They matched, so we can reset the UI.
        gMainPane.updatePrimaryBrowserLanguageUI(
          Services.locale.appLocaleAsBCP47
        );
        gMainPane.hideConfirmLanguageChangeMessageBar();
        break;
      default:
        throw new Error("Unhandled transition type.");
    }
  },

  /**
   *  Shows a window dialog containing the profile selector page.
   */
  manageProfiles() {
    const win = window.browsingContext.topChromeWindow;

    win.toOpenWindowByType(
      "about:profilemanager",
      "about:profilemanager",
      "chrome,extrachrome,menubar,resizable,scrollbars,status,toolbar,centerscreen"
    );
  },

  /**
   * Shows a dialog in which the preferred language for web content may be set.
   */
  showLanguages() {
    gSubDialog.open(
      "chrome://browser/content/preferences/dialogs/languages.xhtml"
    );
  },

  /**
   * Open the browser languages sub dialog in either the normal mode, or search mode.
   * The search mode is only available from the menu to change the primary browser
   * language.
   *
   * @param {{ search: boolean }} search
   */
  showBrowserLanguagesSubDialog({ search }) {
    // Record the telemetry event with an id to associate related actions.
    let telemetryId = parseInt(
      Services.telemetry.msSinceProcessStart(),
      10
    ).toString();
    let method = search ? "search" : "manage";
    Multilingual.recordTelemetry(method, telemetryId);

    let opts = {
      selectedLocalesForRestart: gMainPane.selectedLocalesForRestart,
      search,
      telemetryId,
    };
    gSubDialog.open(
      "chrome://browser/content/preferences/dialogs/browserLanguages.xhtml",
      { closingCallback: this.browserLanguagesClosed },
      opts
    );
  },

  /* Show or hide the confirm change message bar based on the updated ordering. */
  browserLanguagesClosed() {
    // When the subdialog is closed, settings are stored on gBrowserLanguagesDialog.
    // The next time the dialog is opened, a new gBrowserLanguagesDialog is created.
    let { selected } = this.gBrowserLanguagesDialog;

    this.gBrowserLanguagesDialog.recordTelemetry(
      selected ? "accept" : "cancel"
    );

    if (!selected) {
      // No locales were selected. Cancel the operation.
      return;
    }

    // Track how often locale fallback order is changed.
    // Drop the first locale and filter to only include the overlapping set
    const prevLocales = Services.locale.requestedLocales.filter(
      lc => selected.indexOf(lc) > 0
    );
    const newLocales = selected.filter(
      (lc, i) => i > 0 && prevLocales.includes(lc)
    );
    if (prevLocales.some((lc, i) => newLocales[i] != lc)) {
      this.gBrowserLanguagesDialog.recordTelemetry("setFallback");
    }

    switch (Multilingual.getTransitionType(selected)) {
      case Multilingual.TransitionType.RestartRequired:
        gMainPane.showConfirmLanguageChangeMessageBar(selected);
        gMainPane.updatePrimaryBrowserLanguageUI(selected[0]);
        break;
      case Multilingual.TransitionType.LiveReload:
        Services.locale.requestedLocales = selected;

        gMainPane.updatePrimaryBrowserLanguageUI(
          Services.locale.appLocaleAsBCP47
        );
        gMainPane.hideConfirmLanguageChangeMessageBar();
        break;
      case Multilingual.TransitionType.LocalesMatch:
        // They matched, so we can reset the UI.
        gMainPane.updatePrimaryBrowserLanguageUI(
          Services.locale.appLocaleAsBCP47
        );
        gMainPane.hideConfirmLanguageChangeMessageBar();
        break;
      default:
        throw new Error("Unhandled transition type.");
    }
  },

  displayUseSystemLocale() {
    let appLocale = Services.locale.appLocaleAsBCP47;
    let regionalPrefsLocales = Services.locale.regionalPrefsLocales;
    if (!regionalPrefsLocales.length) {
      return;
    }
    let systemLocale = regionalPrefsLocales[0];
    let localeDisplayname = Services.intl.getLocaleDisplayNames(
      undefined,
      [systemLocale],
      { preferNative: true }
    );
    if (!localeDisplayname.length) {
      return;
    }
    let localeName = localeDisplayname[0];
    if (appLocale.split("-u-")[0] != systemLocale.split("-u-")[0]) {
      let checkbox = document.getElementById("useSystemLocale");
      document.l10n.setAttributes(checkbox, "use-system-locale", {
        localeName,
      });
      checkbox.hidden = false;
    }
  },

  showTranslationsSettings() {
    gSubDialog.open(
      "chrome://browser/content/preferences/dialogs/translations.xhtml"
    );
  },

  // NETWORK
  /**
   * Displays a dialog in which proxy settings may be changed.
   */
  showConnections() {
    gSubDialog.open(
      "chrome://browser/content/preferences/dialogs/connection.xhtml"
    );
  },

  /**
   * Displays the migration wizard dialog in an HTML dialog.
   */
  async showMigrationWizardDialog({ closeTabWhenDone = false } = {}) {
    let migrationWizardDialog = document.getElementById(
      "migrationWizardDialog"
    );

    if (migrationWizardDialog.open) {
      return;
    }

    await customElements.whenDefined("migration-wizard");

    // Only create the migration-wizard once.
    if (!migrationWizardDialog.firstElementChild) {
      let wizard = document.createElement("migration-wizard");
      wizard.toggleAttribute("dialog-mode", true);
      migrationWizardDialog.appendChild(wizard);
      migrationWizardDialog.addEventListener(
        "MigrationWizard:Close",
        function (e) {
          e.currentTarget.close();
        }
      );
    }
    migrationWizardDialog.firstElementChild.requestState();

    migrationWizardDialog.addEventListener(
      "close",
      () => {
        // Let others know that the wizard is closed -- potentially because of a
        // user action within the dialog that dispatches "MigrationWizard:Close"
        // but this also covers cases like hitting Escape.
        Services.obs.notifyObservers(
          migrationWizardDialog,
          "MigrationWizard:Closed"
        );
        if (closeTabWhenDone) {
          window.close();
        }
      },
      { once: true }
    );

    migrationWizardDialog.showModal();
  },

  destroy() {
    window.removeEventListener("unload", this);

    // Clean up the TranslationsView instance if it exists
    if (this._translationsView) {
      this._translationsView.destroy();
      this._translationsView = null;
    }
  },

  // nsISupports

  QueryInterface: ChromeUtils.generateQI(["nsIObserver"]),

  // nsIObserver

  async observe(_, aTopic, aData) {
    if (aTopic == "nsPref:changed") {
      if (aData == PREF_CONTAINERS_EXTENSION) {
        return;
      }
      // Rebuild the list when there are changes to preferences that influence
      // whether or not to show certain entries in the list.
      if (
        !srdSectionEnabled("applications") &&
        !AppFileHandler._storingAction
      ) {
        await AppFileHandler._rebuildView();
      }
    }
  },

  // EventListener

  handleEvent(aEvent) {
    if (aEvent.type == "unload") {
      this.destroy();
      if (AppConstants.MOZ_UPDATER) {
        onUnload();
      }
    }
  },

  /**
   * Whether or not the given handler app is valid.
   *
   * @todo remove this method and use {@link AppFileHandler.isValidHandlerApp} when #appList dialog is no longer using it.
   * @param aHandlerApp {nsIHandlerApp} the handler app in question
   * @returns {boolean} whether or not it's valid
   */
  isValidHandlerApp(aHandlerApp) {
    return AppFileHandler.isValidHandlerApp(aHandlerApp);
  },

  /**
   * @todo remove this method and use {@link AppFileHandler._getIconURLForHandlerApp} when #appList dialog is no longer using it.
   * @param aHandlerApp {nsIHandlerApp}
   * @returns {string}
   */
  _getIconURLForHandlerApp(aHandlerApp) {
    return getIconURLForHandlerApp(aHandlerApp);
  },
};
gMainPane.initialized = new Promise(res => {
  gMainPane.setInitialized = res;
});

var gHilalPane = {
  init() {
    import("chrome://browser/content/preferences/m3e-web.all.min.mjs").catch(
      err => {
        console.error("Failed to load m3e-web.all.min.mjs", err);
      }
    );
    function setEventListener(aId, aEventType, aCallback) {
      const el = document.getElementById(aId);
      if (el) {
        el.addEventListener(aEventType, aCallback);
        if (aEventType === "command") {
          el.addEventListener("click", aCallback);
        }
      }
    }

    function wireCheckbox(checkbox, prefName, defaultValue) {
      if (!checkbox) return;
      const initialVal = Services.prefs.getBoolPref(prefName, defaultValue);
      checkbox.checked = initialVal;
      checkbox.toggleAttribute("checked", initialVal);
      if (initialVal) {
        checkbox.setAttribute("checked", "true");
      } else {
        checkbox.removeAttribute("checked");
      }

      if (customElements?.whenDefined) {
        customElements.whenDefined(checkbox.localName || "m3e-switch").then(() => {
          const currentVal = Services.prefs.getBoolPref(prefName, defaultValue);
          checkbox.checked = currentVal;
          checkbox.toggleAttribute("checked", currentVal);
        }).catch(() => {});
      }

      function onToggle() {
        const isChecked = !!(checkbox.checked ?? checkbox.hasAttribute("checked"));
        Services.prefs.setBoolPref(prefName, isChecked);
        checkbox.checked = isChecked;
        checkbox.toggleAttribute("checked", isChecked);
        if (isChecked) {
          checkbox.setAttribute("checked", "true");
        } else {
          checkbox.removeAttribute("checked");
        }
      }

      checkbox.addEventListener("command", onToggle);
      checkbox.addEventListener("change", onToggle);
      checkbox.addEventListener("input", onToggle);
      checkbox.addEventListener("click", onToggle);
    }

    // Interactive row click delegation: clicking on any settings-row toggles its switch
    const mainPane = document.getElementById("mainPrefPane");
    if (mainPane && !mainPane._hilalRowClickDelegated) {
      mainPane._hilalRowClickDelegated = true;
      mainPane.addEventListener("click", e => {
        const row = e.target.closest(".settings-row");
        if (!row) return;
        if (e.target.closest("button, m3e-button, html\\:m3e-button, a, input, select, m3e-segmented-button, html\\:m3e-segmented-button, m3e-button-segment, html\\:m3e-button-segment, radiogroup, radio, .m3-swatch-circle, richlistbox, richlistitem")) {
          return;
        }
        const switchEl = row.querySelector("m3e-switch, html\\:m3e-switch, checkbox.settings-switch, .settings-switch, moz-toggle");
        if (switchEl && e.target !== switchEl && !switchEl.contains(e.target)) {
          switchEl.click();
        }
      });
    }

    const hilalWsCheckbox = document.getElementById("hilalWorkspacesEnabled");
    const hilalWsPinnedPublicCheckbox = document.getElementById("hilalWorkspacesPinnedPublic");
    const hilalWsGroupsPublicCheckbox = document.getElementById("hilalWorkspacesGroupsPublic");
    const hilalPrivacyLevelRadioGroup = /** @type {HTMLElement|null} */ (
      document.getElementById("hilalPrivacyLevel")
    );
    const normalizePrivacyLevel = value =>
      ["standard", "strict", "extreme"].includes(value) ? value : "standard";
    const resetHilalWorkspaceContainers = () => {
      let workspaces = [];
      try {
        workspaces = JSON.parse(
          Services.prefs.getStringPref("hilal.workspaces.data", "[]")
        );
      } catch (e) {
        console.warn("Failed to parse Hilal workspace data during reset", e);
      }
      if (!Array.isArray(workspaces)) {
        return;
      }
      for (const workspace of workspaces) {
        const containerId = Number.parseInt(workspace?.containerId, 10);
        if (containerId) {
          try {
            if (lazy.ContextualIdentityService) {
              lazy.ContextualIdentityService.remove(containerId);
            }
          } catch (e) {
            console.warn("Failed to remove Hilal workspace container", e);
          }
        }
      }
    };

    try {
      wireCheckbox(hilalWsCheckbox, "hilal.workspaces.enabled", true);
      wireCheckbox(hilalWsPinnedPublicCheckbox, "hilal.workspaces.pinned.public", true);
      wireCheckbox(hilalWsGroupsPublicCheckbox, "hilal.workspaces.groups.public", false);
      wireCheckbox(document.getElementById("hubCompactToggle"), "hilal.compact.enabled", false);
    } catch (e) {
      console.error("Hilal workspaces checkbox init error:", e);
    }

    try {
      const hilalPrefMappings = [
        ["hilalUrlbarShowWorkspaceName", "hilal.urlbar.showWorkspaceName", false],
        ["hilalSidebarCompactEnabled", "hilal.compact.enabled", false],
        ["hilalSidebarCompactHideToolbar", "hilal.compact.hide_toolbox", false],
        ["hilalSidebarShowHorizontalTabs", "sidebar.verticalTabs.showHorizontal", false],
        ["hilalBoostsAutoPalette", "hilal.boosts.auto_palette.enabled", false],
      ];
      for (const [elementId, prefName, defaultValue] of hilalPrefMappings) {
        const checkbox = document.getElementById(elementId);
        wireCheckbox(checkbox, prefName, defaultValue);
      }
    } catch (e) {
      console.error("Hilal pref mappings init error:", e);
    }

    try {
      const hilalSidebarFooterCheckboxes = [
        ["hilalSidebarFooterBookmarks", "hilal.sidebar.footer.bookmarks", false],
        ["hilalSidebarFooterHistory", "hilal.sidebar.footer.history", true],
        ["hilalSidebarFooterPasswords", "hilal.sidebar.footer.passwords", false],
        ["hilalSidebarFooterDownloads", "hilal.sidebar.footer.downloads", true],
        ["hilalSidebarFooterPrivacy", "hilal.sidebar.footer.privacy", true],
        ["hilalSidebarFooterSettings", "hilal.sidebar.footer.settings", true],
      ];
      for (const [elementId, prefName, defaultValue] of hilalSidebarFooterCheckboxes) {
        const checkbox = document.getElementById(elementId);
        wireCheckbox(checkbox, prefName, defaultValue);
      }
    } catch (e) {
      console.error("Hilal sidebar footer checkboxes init error:", e);
    }

    const getHilalSidebarCustomItems = () => {
      try {
        const parsed = JSON.parse(
          Services.prefs.getStringPref("hilal.sidebar.customItems", "[]")
        );
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        console.warn("Failed to parse hilal.sidebar.customItems", e);
        return [];
      }
    };
    const setHilalSidebarCustomItems = items => {
      Services.prefs.setStringPref(
        "hilal.sidebar.customItems",
        JSON.stringify(items)
      );
    };

    const customList = document.getElementById("hilalSidebarCustomList");
    const customAddBtn = document.getElementById("hilalSidebarCustomAdd");
    const customRemoveBtn = document.getElementById("hilalSidebarCustomRemove");
    const customForm = document.getElementById("hilalSidebarCustomForm");
    const customNameInput = document.getElementById("hilalSidebarCustomName");
    const customUrlInput = document.getElementById("hilalSidebarCustomUrl");
    const customIconSelect = document.getElementById("hilalSidebarCustomIcon");
    const customSaveBtn = document.getElementById("hilalSidebarCustomSave");
    const customCancelBtn = document.getElementById("hilalSidebarCustomCancel");
    let editingCustomItemId = null;

    const refreshHilalSidebarCustomList = () => {
      if (!customList) {
        return;
      }
      customList.textContent = "";
      for (const item of getHilalSidebarCustomItems()) {
        if (!item?.id) {
          continue;
        }
        const row = document.createXULElement("richlistitem");
        row.setAttribute("itemId", item.id);
        row.setAttribute(
          "style",
          "padding: 6px; border-bottom: 1px solid var(--in-content-border-color); align-items: center; display: flex; flex-direction: row;"
        );

        const nameLabel = document.createXULElement("label");
        nameLabel.setAttribute("value", item.name || item.url || item.id);
        nameLabel.setAttribute(
          "style",
          "font-weight: bold; width: 160px; min-width: 160px; margin-right: 10px;"
        );
        row.appendChild(nameLabel);

        const urlLabel = document.createXULElement("label");
        urlLabel.setAttribute("value", item.url || "");
        urlLabel.setAttribute("flex", "1");
        urlLabel.setAttribute("crop", "end");
        row.appendChild(urlLabel);

        customList.appendChild(row);
      }
      if (customRemoveBtn) {
        customRemoveBtn.disabled = true;
      }
    };

    // Form problems show under the fields instead of in a modal alert.
    let customError = null;
    const showHilalSidebarCustomError = id => {
      if (!customError && id && customForm) {
        customError = document.createElementNS(
          "http://www.w3.org/1999/xhtml",
          "p"
        );
        customError.setAttribute("role", "alert");
        customError.setAttribute(
          "style",
          "margin: 10px 0 0; color: var(--md-sys-color-error, #b3261e);"
        );
        customForm.appendChild(customError);
      }
      if (!customError) {
        return;
      }
      customError.hidden = !id;
      if (id) {
        document.l10n.setAttributes(customError, id);
      }
    };

    const resetHilalSidebarCustomForm = () => {
      editingCustomItemId = null;
      showHilalSidebarCustomError(null);
      if (customForm) {
        customForm.hidden = true;
      }
      if (customNameInput) {
        customNameInput.value = "";
      }
      if (customUrlInput) {
        customUrlInput.value = "";
      }
      if (customIconSelect) {
        customIconSelect.value = "link";
      }
    };

    const showHilalSidebarCustomForm = item => {
      if (customForm) {
        customForm.hidden = false;
      }
      editingCustomItemId = item?.id || null;
      showHilalSidebarCustomError(null);
      if (customNameInput) {
        customNameInput.value = item?.name || "";
        customNameInput.focus();
      }
      if (customUrlInput) {
        customUrlInput.value = item?.url || "";
      }
      if (customIconSelect) {
        customIconSelect.value = item?.icon || "link";
      }
    };

    if (customList) {
      customList.addEventListener("select", () => {
        if (customRemoveBtn) {
          customRemoveBtn.disabled = !customList.selectedItem;
        }
      });
    }

    if (customAddBtn) {
      customAddBtn.addEventListener("command", () => {
        showHilalSidebarCustomForm(null);
      });
    }

    if (customCancelBtn) {
      customCancelBtn.addEventListener("command", resetHilalSidebarCustomForm);
    }

    if (customSaveBtn) {
      customSaveBtn.addEventListener("command", () => {
        const name = customNameInput ? customNameInput.value.trim() : "";
        const url = customUrlInput ? customUrlInput.value.trim() : "";
        const icon = customIconSelect ? customIconSelect.value : "link";
        if (!name || !url) {
          showHilalSidebarCustomError("hilal-sidebar-custom-error-required");
          return;
        }

        const items = getHilalSidebarCustomItems();
        const itemId =
          editingCustomItemId ||
          `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const nextItem = { id: itemId, name, url, icon };
        const existingIndex = items.findIndex(item => item.id === itemId);
        if (existingIndex >= 0) {
          items[existingIndex] = nextItem;
        } else {
          items.push(nextItem);
        }
        setHilalSidebarCustomItems(items);
        refreshHilalSidebarCustomList();
        resetHilalSidebarCustomForm();
      });
    }

    if (customRemoveBtn) {
      customRemoveBtn.addEventListener("command", () => {
        const selected = customList ? customList.selectedItem : null;
        if (!selected) {
          return;
        }
        const itemId = selected.getAttribute("itemId");
        if (
          !itemId ||
          !Services.prompt.confirm(
            window,
            "Remove Shortcut",
            "Remove this custom sidebar shortcut?"
          )
        ) {
          return;
        }
        setHilalSidebarCustomItems(
          getHilalSidebarCustomItems().filter(item => item.id !== itemId)
        );
        refreshHilalSidebarCustomList();
        resetHilalSidebarCustomForm();
      });
    }

    refreshHilalSidebarCustomList();

    // Follow the browser when its accent changes (workspace, site, boost).
    // The search field shows focus by lifting (hilal-settings.css); its
    // native focus ring sits inside the widget's shadow DOM, out of reach of
    // the stylesheet.
    customElements.whenDefined("moz-input-search").then(async () => {
      const search = document.getElementById("searchInput");
      await search?.updateComplete;
      search?.shadowRoot?.querySelector("input")?.style.setProperty("outline", "none");
    });
    const onBrowserAccent = () => applyPreferencesTheme();
    Services.obs.addObserver(onBrowserAccent, "hilal-accent-changed");
    window.addEventListener(
      "unload",
      () => Services.obs.removeObserver(onBrowserAccent, "hilal-accent-changed"),
      { once: true }
    );
    // Automatic colors: boosts for unboosted sites and the site's accent.
    const hilalAutoBoostMode = document.getElementById("hilalAutoBoostMode");
    if (hilalAutoBoostMode) {
      const showMode = mode => {
        for (const seg of hilalAutoBoostMode.querySelectorAll("m3e-button-segment")) {
          const on = seg.getAttribute("value") === mode;
          seg.checked = on;
          seg.toggleAttribute("checked", on);
        }
      };
      showMode(Services.prefs.getStringPref("hilal.boosts.auto.mode", "off"));
      hilalAutoBoostMode.addEventListener("click", e => {
        const seg = e.target.closest("m3e-button-segment");
        const mode = seg?.getAttribute("value");
        if (mode) {
          Services.prefs.setStringPref("hilal.boosts.auto.mode", mode);
          showMode(mode);
        }
      });
    }
    try {
      wireCheckbox(document.getElementById("hilalAutoBoostDarken"), "hilal.boosts.auto.darken", true);
      wireCheckbox(document.getElementById("hilalFollowSiteColor"), "hilal.theme.followSite", false);
    } catch (e) {
      console.error("Hilal automatic colors init error:", e);
    }

    // Sidebar and tabs: segmented choices, visual layout cards, and footer switches
    const syncLayoutCards = layoutVal => {
      for (const card of document.querySelectorAll(".hilal-layout-card[data-layout-value]")) {
        const active = card.dataset.layoutValue === layoutVal;
        card.setAttribute("aria-checked", active ? "true" : "false");
        card.toggleAttribute("data-selected", active);
      }
      const segGroup = document.getElementById("hilalTabLayout");
      if (segGroup) {
        for (const seg of segGroup.querySelectorAll("m3e-button-segment")) {
          const on = seg.getAttribute("value") === layoutVal;
          seg.checked = on;
          seg.toggleAttribute("checked", on);
        }
      }
    };
    for (const group of document.querySelectorAll("#hilalSidebarGroup m3e-segmented-button[data-pref]")) {
      const pref = group.dataset.pref;
      const show = value => {
        for (const seg of group.querySelectorAll("m3e-button-segment")) {
          const on = seg.getAttribute("value") === value;
          seg.checked = on;
          seg.toggleAttribute("checked", on);
        }
        if (pref === "hilal.tabs.layoutMode") {
          syncLayoutCards(value);
        }
      };
      show(Services.prefs.getStringPref(pref, group.dataset.default));
      group.addEventListener("click", e => {
        const value = e.target.closest("m3e-button-segment")?.getAttribute("value");
        if (value) {
          Services.prefs.setStringPref(pref, value);
          show(value);
          this.refreshControlCenterHub?.();
        }
      });
    }
    syncLayoutCards(Services.prefs.getStringPref("hilal.tabs.layoutMode", "vertical"));
    document.addEventListener("click", e => {
      const card = e.target.closest?.(".hilal-layout-card[data-layout-value]");
      if (!card) return;
      const val = card.dataset.layoutValue;
      if (val) {
        Services.prefs.setStringPref("hilal.tabs.layoutMode", val);
        syncLayoutCards(val);
        this.refreshControlCenterHub?.();
      }
    });
    for (const toggle of document.querySelectorAll("#hilalSidebarFooterChoices m3e-switch[data-pref]")) {
      wireCheckbox(toggle, toggle.dataset.pref, Services.prefs.getDefaultBranch("").getBoolPref(toggle.dataset.pref, false));
    }

    const syncPrivacyTierUI = level => {
      const normalized = normalizePrivacyLevel(level);
      if (hilalPrivacyLevelRadioGroup) {
        hilalPrivacyLevelRadioGroup.value = normalized;
        const segments = hilalPrivacyLevelRadioGroup.querySelectorAll("m3e-button-segment, m3e-button, radio");
        for (const s of segments) {
          const isSel = s.value === normalized || s.getAttribute("value") === normalized;
          s.checked = isSel;
          s.selected = isSel;
          if (isSel) {
            s.setAttribute("selected", "true");
            s.setAttribute("checked", "true");
          } else {
            s.removeAttribute("selected");
            s.removeAttribute("checked");
          }
        }
      }
      for (const btn of document.querySelectorAll("[data-privacy-level]")) {
        const active = btn.dataset.privacyLevel === normalized;
        btn.setAttribute("aria-checked", active ? "true" : "false");
        btn.toggleAttribute("data-selected", active);
      }
      const hubSummary = document.getElementById("hubPrivacySummary");
      if (hubSummary) {
        document.l10n.setAttributes(
          hubSummary,
          `hilal-privacy-tier-${normalized}-note`
        );
      }
    };

    const setPrivacyLevel = val => {
      const level = normalizePrivacyLevel(val || hilalPrivacyLevelRadioGroup?.value);
      syncPrivacyTierUI(level);
      Services.prefs.setStringPref("hilal.privacy.level", level);
      this.refreshControlCenterHub?.();
    };

    syncPrivacyTierUI(Services.prefs.getStringPref("hilal.privacy.level", "standard"));

    if (hilalPrivacyLevelRadioGroup) {
      hilalPrivacyLevelRadioGroup.addEventListener("command", () => setPrivacyLevel());
      hilalPrivacyLevelRadioGroup.addEventListener("change", e => {
        const val = hilalPrivacyLevelRadioGroup.value || e.target?.value;
        if (val) setPrivacyLevel(val);
      });
      hilalPrivacyLevelRadioGroup.addEventListener("input", e => {
        const val = hilalPrivacyLevelRadioGroup.value || e.target?.value;
        if (val) setPrivacyLevel(val);
      });
      hilalPrivacyLevelRadioGroup.addEventListener("click", e => {
        const seg = e.target.closest("m3e-button-segment, m3e-button, radio");
        const val = seg?.value || seg?.getAttribute("value");
        if (val) {
          setPrivacyLevel(val);
        }
      });
    }
    document.addEventListener("click", e => {
      const tierBtn = e.target.closest?.("[data-privacy-level]");
      if (tierBtn?.dataset.privacyLevel) {
        setPrivacyLevel(tierBtn.dataset.privacyLevel);
      }
    });
    setEventListener("hilalAboutVersionBtn", "click", () => {
      window.browsingContext.topChromeWindow.openAboutDialog();
    });
    setEventListener("hilalSystemAddonsBtn", "click", () => {
      window.browsingContext.topChromeWindow.BrowserAddonUI.openAddonsMgr();
    });
    setEventListener("hilalWorkspacesReset", "click", async function () {
      const [title, message] = await document.l10n.formatValues([
        "hilal-workspaces-reset-confirm-title",
        "hilal-workspaces-reset-confirm-message",
      ]);
      if (Services.prompt.confirm(window, title, message)) {
        resetHilalWorkspaceContainers();
        Services.prefs.setStringPref("hilal.workspaces.data", "[]");
        Services.prefs.setStringPref("hilal.workspaces.active", "default");
        Services.prefs.setBoolPref("hilal.workspaces.enabled", true);
        Services.prefs.setBoolPref("hilal.workspaces.pinned.public", true);
        Services.prefs.setBoolPref("hilal.workspaces.groups.public", false);
        if (hilalWsCheckbox) {
          hilalWsCheckbox.checked = true;
        }
        if (hilalWsPinnedPublicCheckbox) {
          hilalWsPinnedPublicCheckbox.checked = true;
        }
        if (hilalWsGroupsPublicCheckbox) {
          hilalWsGroupsPublicCheckbox.checked = false;
        }
        if (hilalPrivacyLevelRadioGroup) {
          hilalPrivacyLevelRadioGroup.value = "standard";
        }
      }
    });

    // -- Hilal Accent Color & Theme Customization ----------------------------
    const accentModeRadioGroup = document.getElementById("hilalAccentMode");
    const workspaceColorsSection = document.getElementById("hilalWorkspaceColorsSection");
    const globalColorSection = document.getElementById("hilalGlobalColorSection");
    const boostsColorSection = document.getElementById("hilalBoostsColorSection");
    const workspaceColorList = document.getElementById("hilalWorkspaceColorList");
    const globalColorSwatches = document.getElementById("hilalGlobalColorSwatches");
    const globalCustomColor = document.getElementById("hilalGlobalCustomColor");

    const { HilalPalette } = ChromeUtils.importESModule(
      "resource:///modules/HilalPalette.sys.mjs"
    );

    const getWorkspacesData = () => {
      try {
        const raw = Services.prefs.getStringPref("hilal.workspaces.data", "[]");
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0
          ? parsed
          : [{ id: "default", name: "Default", emoji: "", color: "purple" }];
      } catch (e) {
        return [{ id: "default", name: "Default", emoji: "", color: "purple" }];
      }
    };

    const setWorkspacesData = data => {
      Services.prefs.setStringPref("hilal.workspaces.data", JSON.stringify(data));
    };

    const resolveWorkspaceHex = colorVal =>
      HilalPalette.hexOf(colorVal || "purple");

    const colorSwatch = (choice, current, onPick) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "m3-swatch-circle";
      swatch.style.setProperty("--swatch-color", choice.hex);
      swatch.style.backgroundColor = choice.hex;
      document.l10n.setAttributes(
        swatch,
        "hilal-color-choice",
        HilalPalette.l10nArgs(choice.id)
      );
      if (HilalPalette.find(current) === choice) {
        swatch.setAttribute("selected", "true");
      }
      swatch.addEventListener("click", () => onPick(choice));
      return swatch;
    };

    const refreshWorkspacesRosterUI = () => {
      const roster = document.getElementById("hilalWorkspacesRoster");
      if (!roster) return;
      roster.textContent = "";
      const workspaces = getWorkspacesData();
      const activeId = Services.prefs.getStringPref(
        "hilal.workspaces.active",
        workspaces[0]?.id || "default"
      );
      for (const ws of workspaces) {
        const pill = document.createElement("div");
        pill.className = "hilal-workspace-roster-chip";
        if (ws.id === activeId) {
          pill.setAttribute("data-active", "true");
        }
        const dot = document.createElement("span");
        dot.className = "hilal-workspace-roster-dot";
        dot.style.backgroundColor = resolveWorkspaceHex(ws.color);
        pill.appendChild(dot);

        const name = document.createElement("span");
        name.className = "hilal-workspace-roster-name";
        name.textContent = ws.name || ws.id;
        pill.appendChild(name);

        if (ws.id === activeId) {
          const badge = document.createElement("span");
          badge.className = "workspace-active-badge";
          document.l10n.setAttributes(badge, "hilal-workspace-active-badge");
          pill.appendChild(badge);
        }
        roster.appendChild(pill);
      }
    };

    const refreshHubAccentUI = () => {
      const hubSwatches = document.getElementById("hubAccentSwatches");
      const hubSource = document.getElementById("hubActiveAccentSource");
      const hubThemePills = document.getElementById("hubThemePills");
      const contentOverride = Services.prefs.getIntPref(
        "layout.css.prefers-color-scheme.content-override",
        2
      );
      if (hubThemePills) {
        for (const btn of hubThemePills.querySelectorAll("[data-theme-override]")) {
          const active = Number(btn.dataset.themeOverride) === contentOverride;
          btn.setAttribute("aria-checked", active ? "true" : "false");
          btn.toggleAttribute("data-selected", active);
        }
      }
      if (!hubSwatches) return;
      hubSwatches.textContent = "";
      const mode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
      const workspaces = getWorkspacesData();
      const activeId = Services.prefs.getStringPref(
        "hilal.workspaces.active",
        workspaces[0]?.id || "default"
      );
      const activeWs = workspaces.find(w => w.id === activeId) || workspaces[0];
      if (hubSource) {
        if (mode === "global") {
          document.l10n.setAttributes(hubSource, "hilal-accent-mode-global");
        } else {
          hubSource.removeAttribute("data-l10n-id");
          hubSource.textContent = activeWs?.name || "Default";
        }
      }
      const currentVal =
        mode === "global"
          ? Services.prefs.getStringPref("hilal.theme.globalAccentColor", "#af51f5")
          : activeWs?.color || "purple";
      // The tile has room for the first eight; Appearance offers them all.
      for (const choice of HilalPalette.choices.slice(0, 8)) {
        hubSwatches.appendChild(
          colorSwatch(choice, currentVal, () => {
            if (mode === "global") {
              Services.prefs.setStringPref("hilal.theme.globalAccentColor", choice.hex);
              refreshGlobalColorUI();
            } else if (activeWs) {
              activeWs.color = choice.id;
              setWorkspacesData(workspaces);
              refreshWorkspaceColorsUI();
            }
            refreshHubAccentUI();
            refreshWorkspacesRosterUI();
            applyPreferencesTheme();
          })
        );
      }
    };

    const refreshWorkspaceColorsUI = () => {
      refreshWorkspacesRosterUI();
      if (!workspaceColorList) return;
      workspaceColorList.textContent = "";
      const workspaces = getWorkspacesData();
      const activeId = Services.prefs.getStringPref("hilal.workspaces.active", workspaces[0]?.id || "default");

      for (const ws of workspaces) {
        const row = document.createElement("div");
        row.className = "workspace-color-row";

        const meta = document.createElement("div");
        meta.className = "workspace-meta";

        const emojiBadge = document.createElement("div");
        emojiBadge.className = "workspace-emoji-badge";
        const dot = document.createElement("span");
        dot.className = "hilal-workspace-roster-dot";
        dot.style.backgroundColor = resolveWorkspaceHex(ws.color);
        emojiBadge.appendChild(dot);
        meta.appendChild(emojiBadge);

        const nameLabel = document.createElement("span");
        nameLabel.className = "workspace-name-label";
        nameLabel.textContent = ws.name || ws.id;
        meta.appendChild(nameLabel);

        if (ws.id === activeId) {
          const activeBadge = document.createElement("span");
          activeBadge.className = "workspace-active-badge";
          document.l10n.setAttributes(activeBadge, "hilal-workspace-active-badge");
          meta.appendChild(activeBadge);
        }

        row.appendChild(meta);

        // Swatches
        const swatches = document.createElement("div");
        swatches.className = "m3-color-swatches";

        for (const choice of HilalPalette.choices) {
          swatches.appendChild(
            colorSwatch(choice, ws.color, () => {
              ws.color = choice.id;
              setWorkspacesData(workspaces);
              refreshWorkspaceColorsUI();
              applyPreferencesTheme();
            })
          );
        }

        const custom = document.createElement("input");
        custom.type = "color";
        custom.className = "custom-color-input";
        custom.value = resolveWorkspaceHex(ws.color);
        document.l10n.setAttributes(custom, "hilal-color-custom");
        // The row is rebuilt once the color is chosen, not while the system's
        // color picker is still open on this input.
        custom.addEventListener("input", () => {
          ws.color = HilalPalette.find(custom.value)?.id || custom.value;
          setWorkspacesData(workspaces);
          applyPreferencesTheme();
        });
        custom.addEventListener("change", refreshWorkspaceColorsUI);
        swatches.appendChild(custom);

        row.appendChild(swatches);
        workspaceColorList.appendChild(row);
      }
    };

    const refreshGlobalColorUI = () => {
      if (!globalColorSwatches) return;
      globalColorSwatches.textContent = "";
      const currentColor = Services.prefs.getStringPref("hilal.theme.globalAccentColor", "#af51f5");

      for (const choice of HilalPalette.choices) {
        globalColorSwatches.appendChild(
          colorSwatch(choice, currentColor, () => {
            Services.prefs.setStringPref("hilal.theme.globalAccentColor", choice.hex);
            refreshGlobalColorUI();
            applyPreferencesTheme();
          })
        );
      }

      if (globalCustomColor) {
        globalCustomColor.value = resolveWorkspaceHex(currentColor);
      }
    };

    if (globalCustomColor) {
      globalCustomColor.addEventListener("input", () => {
        const hex = globalCustomColor.value;
        Services.prefs.setStringPref("hilal.theme.globalAccentColor", hex);
        refreshGlobalColorUI();
        applyPreferencesTheme();
      });
    }

    const updateAccentModeUI = (mode) => {
      if (workspaceColorsSection) {
        workspaceColorsSection.hidden = (mode !== "workspace");
      }
      if (globalColorSection) {
        globalColorSection.hidden = (mode !== "global");
      }
      if (boostsColorSection) {
        boostsColorSection.hidden = (mode !== "boosts");
      }
      if (accentModeRadioGroup) {
        accentModeRadioGroup.value = mode;
        const segments = accentModeRadioGroup.querySelectorAll("m3e-button-segment, m3e-button, radio");
        for (const s of segments) {
          const val = s.getAttribute("value") || s.value;
          const isSel = (val === mode);
          s.checked = isSel;
          s.selected = isSel;
          if (isSel) {
            s.setAttribute("selected", "true");
            s.setAttribute("checked", "true");
          } else {
            s.removeAttribute("selected");
            s.removeAttribute("checked");
          }
        }
      }
    };

    this.syncSubDialogTheme = subDoc => {
      if (!subDoc?.documentElement) return;
      const src = document.documentElement;
      const dst = subDoc.documentElement;
      for (let i = 0; i < src.style.length; i++) {
        const prop = src.style[i];
        if (prop.startsWith("--")) {
          dst.style.setProperty(prop, src.style.getPropertyValue(prop));
        }
      }
      const theme = src.getAttribute("data-theme");
      if (theme) {
        dst.setAttribute("data-theme", theme);
      }
    };

    const syncOpenSubDialogs = () => {
      for (const frame of document.querySelectorAll("#dialogStack .dialogFrame")) {
        this.syncSubDialogTheme(frame.contentDocument);
      }
    };

    const applyPreferencesTheme = () => {
      // The browser window's Material tokens are the source of truth;
      // copying them keeps Settings in the same colors as the browser.
      const browserWin = Services.wm.getMostRecentWindow("navigator:browser");
      const browserStyle = browserWin?.document.documentElement.style;
      if (browserStyle?.getPropertyValue("--primary")) {
        const root = document.documentElement;
        for (let i = 0; i < browserStyle.length; i++) {
          const name = browserStyle[i];
          if (name.startsWith("--")) {
            root.style.setProperty(name, browserStyle.getPropertyValue(name));
          }
        }
        root.setAttribute(
          "data-theme",
          browserWin.MaterialYouTheme?.isDarkMode?.() ? "dark" : "light"
        );
        syncOpenSubDialogs();
        return;
      }
      // 1. Resolve Accent Color
      const mode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
      let hex = "#0b57d0";
      if (mode === "global") {
        const globalHex = Services.prefs.getStringPref("hilal.theme.globalAccentColor", "#af51f5");
        hex = resolveWorkspaceHex(globalHex);
      } else if (mode === "boosts") {
        hex = "#7c5cff";
      } else {
        try {
          const workspaces = JSON.parse(Services.prefs.getStringPref("hilal.workspaces.data", "[]"));
          const activeId = Services.prefs.getStringPref("hilal.workspaces.active", workspaces[0]?.id || "default");
          const activeWs = workspaces.find(w => w.id === activeId) || workspaces[0];
          hex = resolveWorkspaceHex(activeWs?.color);
        } catch (e) {
          hex = "#af51f5";
        }
      }

      // 2. Resolve Dark / Light Mode
      const contentOverride = Services.prefs.getIntPref("layout.css.prefers-color-scheme.content-override", 2);
      let isDark = false;
      if (contentOverride === 0) {
        isDark = true;
      } else if (contentOverride === 1) {
        isDark = false;
      } else {
        isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      }

      document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

      // Apply dynamic tokens
      document.documentElement.style.setProperty("--primary", hex);
      document.documentElement.style.setProperty("--md-sys-color-primary", hex);
      document.documentElement.style.setProperty("--color-accent-primary", hex);
      if (isDark) {
        const container = `color-mix(in srgb, ${hex} 32%, #1b1e25)`;
        const onContainer = `color-mix(in srgb, ${hex} 35%, #ffffff)`;
        document.documentElement.style.setProperty("--primary-container", container);
        document.documentElement.style.setProperty("--on-primary-container", onContainer);
        document.documentElement.style.setProperty("--md-sys-color-primary-container", container);
        document.documentElement.style.setProperty("--md-sys-color-on-primary-container", onContainer);
      } else {
        const container = `color-mix(in srgb, ${hex} 20%, #f2f3fa)`;
        const onContainer = `color-mix(in srgb, ${hex} 75%, #181c22)`;
        document.documentElement.style.setProperty("--primary-container", container);
        document.documentElement.style.setProperty("--on-primary-container", onContainer);
        document.documentElement.style.setProperty("--md-sys-color-primary-container", container);
        document.documentElement.style.setProperty("--md-sys-color-on-primary-container", onContainer);
      }
      syncOpenSubDialogs();
    };

    if (accentModeRadioGroup) {
      const currentMode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
      updateAccentModeUI(currentMode);

      const onModeChange = (modeVal) => {
        const selected = modeVal || accentModeRadioGroup.value;
        if (!selected) return;
        Services.prefs.setStringPref("hilal.theme.accentMode", selected);
        if (selected === "boosts") {
          Services.prefs.setBoolPref("hilal.boosts.auto_palette.enabled", true);
          Services.prefs.setBoolPref("hilal.boosts.browser_ui.enabled", true);
          Services.prefs.setBoolPref("hilal.boosts.enabled", true);
        }
        updateAccentModeUI(selected);
        applyPreferencesTheme();
      };

      accentModeRadioGroup.addEventListener("command", () => onModeChange());
      accentModeRadioGroup.addEventListener("change", (e) => {
        const val = accentModeRadioGroup.value || e.target?.value;
        if (val) onModeChange(val);
      });
      accentModeRadioGroup.addEventListener("input", (e) => {
        const val = accentModeRadioGroup.value || e.target?.value;
        if (val) onModeChange(val);
      });

      const segButtons = accentModeRadioGroup.querySelectorAll("m3e-button-segment, m3e-button, radio");
      for (const seg of segButtons) {
        seg.addEventListener("click", () => {
          const val = seg.getAttribute("value") || seg.value;
          if (val) onModeChange(val);
        });
      }
    }

    refreshWorkspaceColorsUI();
    refreshGlobalColorUI();
    refreshHubAccentUI();
    applyPreferencesTheme();
    syncOpenSubDialogs();

    // -- Hilal App Icon Customization ---------------------------------------
    const { HilalIconManager, ICON_VARIANTS } = ChromeUtils.importESModule(
      "resource:///modules/HilalIconManager.sys.mjs"
    );
    const iconModeGroup = document.getElementById("hilalIconMode");
    const iconColorGrid = document.getElementById("hilalIconColorGrid");
    const iconPickerDesc = document.getElementById("hilalIconPickerDesc");

    const refreshAppIconUI = () => {
      const iconMode = HilalIconManager.getMode();
      const activeColorId = HilalIconManager.resolveEffectiveColorId();

      if (iconPickerDesc) {
        document.l10n.setAttributes(
          iconPickerDesc,
          iconMode === "auto"
            ? "hilal-icon-picker-auto-desc"
            : "hilal-icon-picker-manual-desc"
        );
      }

      if (iconModeGroup) {
        iconModeGroup.value = iconMode;
        for (const seg of iconModeGroup.querySelectorAll("m3e-button-segment")) {
          const isSel = seg.getAttribute("value") === iconMode;
          seg.checked = isSel;
          seg.selected = isSel;
          seg.toggleAttribute("selected", isSel);
          seg.toggleAttribute("checked", isSel);
        }
      }

      if (iconColorGrid) {
        iconColorGrid.toggleAttribute("data-auto", iconMode === "auto");
        iconColorGrid.textContent = "";
        for (const variant of ICON_VARIANTS) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hilal-icon-card";
          btn.disabled = iconMode === "auto";
          btn.style.setProperty("--icon-swatch", variant.hex);
          if (variant.id === activeColorId) {
            btn.setAttribute("selected", "true");
          }

          const img = document.createElement("img");
          img.className = "hilal-icon-preview";
          img.src = `chrome://branding/content/logos/logo-${variant.id}.png`;
          img.alt = variant.label;

          const label = document.createElement("span");
          label.className = "hilal-icon-label";
          label.textContent = variant.label;

          btn.appendChild(img);
          btn.appendChild(label);
          btn.addEventListener("click", () => {
            if (HilalIconManager.getMode() !== "manual") {
              return;
            }
            Services.prefs.setStringPref("hilal.icon.color", variant.id);
            refreshAppIconUI();
          });
          iconColorGrid.appendChild(btn);
        }
      }
    };

    if (iconModeGroup) {
      const onIconModeSelect = val => {
        if (val !== "manual" && val !== "auto") return;
        Services.prefs.setStringPref("hilal.icon.mode", val);
        refreshAppIconUI();
      };
      iconModeGroup.addEventListener("change", e => {
        onIconModeSelect(iconModeGroup.value || e.target?.value);
      });
      for (const seg of iconModeGroup.querySelectorAll("m3e-button-segment")) {
        seg.addEventListener("click", () => {
          onIconModeSelect(seg.getAttribute("value") || seg.value);
        });
      }
    }

    refreshAppIconUI();
    Services.prefs.addObserver("hilal.icon.mode", refreshAppIconUI);
    Services.prefs.addObserver("hilal.icon.color", refreshAppIconUI);
    Services.obs.addObserver(refreshAppIconUI, "hilal-accent-changed");
    window.addEventListener("unload", () => {
      Services.prefs.removeObserver("hilal.icon.mode", refreshAppIconUI);
      Services.prefs.removeObserver("hilal.icon.color", refreshAppIconUI);
      Services.obs.removeObserver(refreshAppIconUI, "hilal-accent-changed");
    });

    document.getElementById("hubThemePills")?.addEventListener("click", e => {
      const btn = e.target.closest("[data-theme-override]");
      if (!btn) return;
      Services.prefs.setIntPref(
        "layout.css.prefers-color-scheme.content-override",
        Number(btn.dataset.themeOverride)
      );
      refreshHubAccentUI();
      applyPreferencesTheme();
      this.refreshControlCenterHub?.();
    });

    const themePrefObserver = () => {
      refreshWorkspaceColorsUI();
      refreshGlobalColorUI();
      refreshHubAccentUI();
      applyPreferencesTheme();
      syncOpenSubDialogs();
      this.refreshControlCenterHub?.();
    };
    try {
      Services.prefs.addObserver("hilal.workspaces.data", themePrefObserver);
      Services.prefs.addObserver("hilal.workspaces.active", themePrefObserver);
      Services.prefs.addObserver("hilal.theme.accentMode", themePrefObserver);
      Services.prefs.addObserver("hilal.theme.globalAccentColor", themePrefObserver);
      Services.prefs.addObserver("layout.css.prefers-color-scheme.content-override", themePrefObserver);
      Services.prefs.addObserver("hilal.tabs.layoutMode", () => {
        syncLayoutCards(Services.prefs.getStringPref("hilal.tabs.layoutMode", "vertical"));
        this.refreshControlCenterHub?.();
      });
      Services.prefs.addObserver("hilal.compact.enabled", () => {
        const on = Services.prefs.getBoolPref("hilal.compact.enabled", false);
        for (const id of ["hubCompactToggle", "hilalSidebarCompactEnabled"]) {
          const sw = document.getElementById(id);
          if (sw) {
            sw.checked = on;
            sw.toggleAttribute("checked", on);
          }
        }
        this.refreshControlCenterHub?.();
      });
      Services.prefs.addObserver("hilal.privacy.level", () => {
        syncPrivacyTierUI(Services.prefs.getStringPref("hilal.privacy.level", "standard"));
        this.refreshControlCenterHub?.();
      });
      if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyPreferencesTheme);
      }
      window.addEventListener("unload", () => {
        try {
          Services.prefs.removeObserver("hilal.workspaces.data", themePrefObserver);
          Services.prefs.removeObserver("hilal.workspaces.active", themePrefObserver);
          Services.prefs.removeObserver("hilal.theme.accentMode", themePrefObserver);
          Services.prefs.removeObserver("hilal.theme.globalAccentColor", themePrefObserver);
          Services.prefs.removeObserver("layout.css.prefers-color-scheme.content-override", themePrefObserver);
        } catch (e) {}
      });
    } catch (e) {}

    // -- Hilal Bangs Customization -------------------------------------------
    const { HilalBangs } = ChromeUtils.importESModule(
      "resource:///modules/HilalBangs.sys.mjs"
    );

    const bangsList = document.getElementById("hilalBangsList");
    const bangsAddBtn = document.getElementById("hilalBangsAdd");
    const bangsRemoveBtn = document.getElementById("hilalBangsRemove");
    const bangsForm = document.getElementById("hilalBangsForm");
    const bangsTriggerInput = document.getElementById("hilalBangsTrigger");
    const bangsSearchUrlInput = document.getElementById("hilalBangsSearchUrl");
    const bangsHomeUrlInput = document.getElementById("hilalBangsHomeUrl");
    const bangsSaveBtn = document.getElementById("hilalBangsSave");
    const bangsCancelBtn = document.getElementById("hilalBangsCancel");
    const bangsFilterInput = document.getElementById("hilalBangsFilter");
    const bangsCountBadge = document.getElementById("hilalBangsCountBadge");

    const applyBangsFilter = () => {
      if (!bangsList) return;
      const q = (bangsFilterInput?.value || "").trim().toLowerCase();
      let visibleTotal = 0;
      for (const item of bangsList.querySelectorAll(".hilal-bang-row")) {
        if (!q) {
          item.hidden = false;
          visibleTotal++;
          continue;
        }
        const trig = (item.getAttribute("trigger") || "").toLowerCase();
        const url = (item.querySelector(".hilal-bang-url")?.getAttribute("value") || "").toLowerCase();
        const show = trig.includes(q.replace(/^!/, "")) || url.includes(q);
        item.hidden = !show;
        if (show) visibleTotal++;
      }
      const emptyEl = document.getElementById("hilalBangsEmpty");
      if (emptyEl) {
        emptyEl.hidden = visibleTotal > 0;
      }
    };
    bangsFilterInput?.addEventListener("input", applyBangsFilter);

    const refreshBangsList = () => {
      if (!bangsList) {
        return;
      }
      bangsList.textContent = "";

      const defaults = HilalBangs.getDefaultBangs();
      const customs = HilalBangs.getCustomBangs() || [];
      let totalCount = 0;

      const addRow = (trigger, search, home, isCustom) => {
        totalCount++;
        const item = document.createXULElement("richlistitem");
        item.className = "hilal-bang-row";
        item.setAttribute("trigger", trigger);
        item.setAttribute("isCustom", isCustom ? "true" : "false");

        const triggerLabel = document.createXULElement("label");
        triggerLabel.className = "hilal-bang-trigger";
        triggerLabel.setAttribute("value", "!" + trigger);
        item.appendChild(triggerLabel);

        const typeLabel = document.createXULElement("label");
        typeLabel.className = "hilal-bang-type";
        document.l10n.setAttributes(
          typeLabel,
          isCustom ? "hilal-bangs-custom-label" : "hilal-bangs-default-label"
        );
        item.appendChild(typeLabel);

        const urlLabel = document.createXULElement("label");
        urlLabel.className = "hilal-bang-url";
        urlLabel.setAttribute("value", search);
        urlLabel.setAttribute("flex", "1");
        urlLabel.setAttribute("crop", "end");
        item.appendChild(urlLabel);

        bangsList.appendChild(item);
      };

      // Add custom bangs first
      for (const entry of customs) {
        if (entry && entry.trigger) {
          addRow(entry.trigger, entry.search, entry.home || "", true);
        }
      }

      // Add default bangs
      for (const [trigger, data] of Object.entries(defaults)) {
        addRow(trigger, data.search, data.home, false);
      }
      if (bangsCountBadge) {
        bangsCountBadge.textContent = String(totalCount);
      }
      applyBangsFilter();
      this._bangsCount = totalCount;
      this.refreshControlCenterHub?.();
    };

    if (bangsList) {
      bangsList.addEventListener("select", () => {
        const selected = bangsList.selectedItem;
        if (selected) {
          const isCustom = selected.getAttribute("isCustom") === "true";
          if (bangsRemoveBtn) {
            bangsRemoveBtn.disabled = !isCustom;
          }
        } else {
          if (bangsRemoveBtn) {
            bangsRemoveBtn.disabled = true;
          }
        }
      });
    }

    // Form problems show under the fields instead of in a modal alert.
    const bangsError = document.getElementById("hilalBangsError");
    const showBangsError = (id, args) => {
      if (!bangsError) {
        return;
      }
      bangsError.hidden = !id;
      if (id) {
        document.l10n.setAttributes(bangsError, id, args);
      }
    };

    if (bangsAddBtn) {
      bangsAddBtn.addEventListener("click", () => {
        showBangsError(null);
        if (bangsForm) {
          bangsForm.hidden = false;
        }
        if (bangsTriggerInput) {
          bangsTriggerInput.value = "";
          bangsTriggerInput.focus();
        }
        if (bangsSearchUrlInput) {
          bangsSearchUrlInput.value = "";
        }
        if (bangsHomeUrlInput) {
          bangsHomeUrlInput.value = "";
        }
      });
    }

    if (bangsCancelBtn) {
      bangsCancelBtn.addEventListener("click", () => {
        showBangsError(null);
        if (bangsForm) {
          bangsForm.hidden = true;
        }
      });
    }

    if (bangsSaveBtn) {
      bangsSaveBtn.addEventListener("click", () => {
        const trigger = bangsTriggerInput ? bangsTriggerInput.value.trim().toLowerCase().replace(/^!/, "") : "";
        const search = bangsSearchUrlInput ? bangsSearchUrlInput.value.trim() : "";
        const home = bangsHomeUrlInput ? bangsHomeUrlInput.value.trim() : "";

        if (!trigger || !search) {
          showBangsError("hilal-bangs-error-required");
          return;
        }
        // Without {query} the search terms would be dropped.
        if (!search.includes("{query}")) {
          showBangsError("hilal-bangs-error-query");
          return;
        }

        // Check if trigger is already in use by default bangs
        const defaults = HilalBangs.getDefaultBangs();
        if (trigger in defaults) {
          showBangsError("hilal-bangs-error-reserved", { trigger });
          return;
        }

        const customs = HilalBangs.getCustomBangs() || [];
        const existingIndex = customs.findIndex(c => c.trigger === trigger);

        if (existingIndex >= 0) {
          customs[existingIndex] = { trigger, search, home };
        } else {
          customs.push({ trigger, search, home });
        }

        HilalBangs.setCustomBangs(customs);
        refreshBangsList();
        showBangsError(null);

        if (bangsForm) {
          bangsForm.hidden = true;
        }
      });
    }

    if (bangsRemoveBtn) {
      bangsRemoveBtn.addEventListener("click", () => {
        const selected = bangsList ? bangsList.selectedItem : null;
        if (!selected) {
          return;
        }

        const trigger = selected.getAttribute("trigger");
        const isCustom = selected.getAttribute("isCustom") === "true";

        // A bang is quick to add again, so it goes without a question.
        if (isCustom && trigger) {
          const customs = HilalBangs.getCustomBangs() || [];
          const filtered = customs.filter(c => c.trigger !== trigger);
          HilalBangs.setCustomBangs(filtered);
          refreshBangsList();
        }
      });
    }

    refreshBangsList();

    // -- Hilal Language Customization -----------------------------------------
    const languageSelect = document.getElementById("hilalLanguageSelect");
    const languageApplyBtn = document.getElementById("hilalLanguageApply");

    try {
      if (languageSelect && languageApplyBtn) {
        const getChosenLocale = () =>
          Services.prefs.prefHasUserValue("intl.locale.requested")
            ? Services.locale.requestedLocales[0] || ""
            : "";

        const initLanguageUI = async () => {
          let available = [];
          try {
            const matcher = window.LangPackMatcher || ChromeUtils.importESModule(
              "moz-src:///intl/locale/LangPackMatcher.sys.mjs"
            ).LangPackMatcher;
            if (matcher && matcher.getAvailableLocales) {
              available = await matcher.getAvailableLocales();
            }
          } catch (e) {
            // fallback
          }

          if (!available || !available.length) {
            available = ["en-US", "tr"];
          }

          if (!available.includes("en-US")) {
            available.push("en-US");
          }
          if (!available.includes("tr")) {
            available.push("tr");
          }

          let localeNames = [];
          try {
            localeNames = Services.intl.getLocaleDisplayNames(undefined, available, {
              preferNative: true,
            });
          } catch (e) {
            localeNames = available.map(code =>
              code.startsWith("tr") ? "Türkçe" : (code.startsWith("en") ? "English (US)" : code)
            );
          }

          languageSelect.textContent = "";

          const currentLocale = Services.locale.appLocaleAsBCP47;
          const systemLabel = currentLocale.startsWith("tr")
            ? "Sistem Dili (Varsayılan)"
            : "System Language (Default)";

          const systemOption = document.createElement("option");
          systemOption.value = "";
          systemOption.textContent = systemLabel;
          languageSelect.appendChild(systemOption);

          for (let i = 0; i < available.length; i++) {
            const code = available[i];
            const name = localeNames[i] || code;
            const option = document.createElement("option");
            option.value = code;
            option.textContent = name;
            languageSelect.appendChild(option);
          }

          // Without an explicit choice, requestedLocales mirrors the OS
          // (for example en-TR), which is what "System Language" means.
          const currentPrimary = getChosenLocale();
          if (currentPrimary && !available.includes(currentPrimary)) {
            const option = document.createElement("option");
            option.value = currentPrimary;
            try {
              option.textContent = Services.intl.getLocaleDisplayNames(
                undefined,
                [currentPrimary],
                { preferNative: true }
              )[0];
            } catch (e) {
              option.textContent = currentPrimary;
            }
            languageSelect.appendChild(option);
          }
          languageSelect.value = currentPrimary;
        };

        initLanguageUI();

        languageApplyBtn.addEventListener("click", () => {
          const selected = languageSelect.value;
          const requestedLocales = Services.locale.requestedLocales || [];
          const currentPrimary = getChosenLocale();

          if (selected === currentPrimary) {
            return;
          }
          const nextLocales = selected
            ? Array.from(new Set([selected, ...requestedLocales]).values())
            : [];

          const currentLocale = Services.locale.appLocaleAsBCP47;
          const title = currentLocale.startsWith("tr") ? "Yeniden Başlatma Gerekli" : "Restart Required";
          const message = currentLocale.startsWith("tr")
            ? "Dil değişikliğini uygulamak için tarayıcının yeniden başlatılması gerekiyor. Şimdi yeniden başlatılsın mı?"
            : "The browser needs to be restarted to apply language changes. Restart now?";

          if (Services.prompt.confirm(window, title, message)) {
            Multilingual.applyAndRestart(nextLocales);
          }
        });
      }
    } catch (e) {
      console.error("Hilal language settings init error:", e);
    }

    try {
      gHilalShortcutsSettings.init();
    } catch (e) {
      console.error("Hilal shortcuts settings init error:", e);
    }

    // -- Control Center Hub, Breadcrumb, and Top Category Switcher -----------
    const versionStr = AppConstants.MOZ_APP_VERSION_DISPLAY || AppConstants.MOZ_APP_VERSION || "";
    const hubVerPill = document.getElementById("hilalHubVersionPill");
    if (hubVerPill) {
      hubVerPill.textContent = `v${versionStr}`;
    }
    const hubVerLine = document.getElementById("hubVersionLine");
    if (hubVerLine) {
      document.l10n.setAttributes(hubVerLine, "hilal-hub-version-line", {
        version: versionStr,
      });
    }
    const sysVerText = document.getElementById("hilalSystemVersionText");
    if (sysVerText && versionStr) {
      document.l10n.setAttributes(sysVerText, "hilal-hub-version-line", {
        version: versionStr,
      });
    }

    const updateDefaultBrowserBadge = () => {
      const pairs = [
        [
          document.getElementById("hubDefaultBadge"),
          document.getElementById("hubSetDefaultBtn"),
        ],
        [
          document.getElementById("hilalSystemDefaultBadge"),
          document.getElementById("hilalSystemSetDefaultBtn"),
        ],
      ];
      let hasShell = false;
      let isDef = false;
      try {
        const shell = window.getShellService?.();
        if (shell) {
          hasShell = true;
          isDef = shell.isDefaultBrowser(false);
        }
      } catch (e) {}
      for (const [badge, setBtn] of pairs) {
        if (!badge || !setBtn) continue;
        if (!hasShell) {
          badge.hidden = true;
          setBtn.hidden = true;
        } else {
          badge.hidden = !isDef;
          setBtn.hidden = isDef;
        }
      }
    };
    updateDefaultBrowserBadge();
    const onSetDefault = async () => {
      try {
        await window.getShellService?.()?.setDefaultBrowser(false);
      } catch (e) {}
      updateDefaultBrowserBadge();
    };
    setEventListener("hubSetDefaultBtn", "click", onSetDefault);
    setEventListener("hilalSystemSetDefaultBtn", "click", onSetDefault);
    setEventListener("hubOpenSync", "click", () => {
      window.gotoPref("paneSync");
    });
    setEventListener("hilalPrivacyAdvancedBtn", "click", () => {
      window.gotoPref("etp");
    });
    setEventListener("hilalPrivacyDashboardBtn", "click", () => {
      window.browsingContext?.topChromeWindow?.openTrustedLinkIn?.(
        "about:protections",
        "tab"
      );
    });
    setEventListener("hubOpenImport", "click", () => {
      try {
        const topWin = window.browsingContext?.topChromeWindow || window;
        MigrationUtils.showMigrationWizard(topWin, {
          entrypoint: MigrationUtils.MIGRATION_ENTRYPOINTS.PREFERENCES,
        });
      } catch (e) {
        window.gotoPref("paneSync");
      }
    });
    setEventListener("hubOpenAddons", "click", () => {
      window.browsingContext.topChromeWindow.BrowserAddonUI.openAddonsMgr();
    });
    setEventListener("hubOpenPasswords", "click", () => {
      try {
        LoginHelper.openPasswordManager(window, { entryPoint: "preferences" });
      } catch (e) {
        window.gotoPref("panePrivacy-logins");
      }
    });
    setEventListener("hilalBackToHub", "click", () => {
      window.gotoPref("paneHilalHub");
    });

    document.addEventListener("click", e => {
      const navBtn = e.target.closest?.("[data-goto]");
      if (!navBtn) return;
      const target = navBtn.getAttribute("data-goto");
      if (target) {
        e.preventDefault();
        window.gotoPref(target);
      }
    });

    // Slash "/" focuses Find in Settings; Escape clears or returns to Hub
    const searchInputEl = document.getElementById("searchInput");
    const slashHintEl = document.getElementById("hilalSearchSlashHint");
    const syncSlashHint = () => {
      if (!slashHintEl || !searchInputEl) return;
      const active =
        document.activeElement === searchInputEl ||
        searchInputEl.matches(":focus-within") ||
        !!searchInputEl.value;
      slashHintEl.hidden = active;
    };
    searchInputEl?.addEventListener("focusin", syncSlashHint);
    searchInputEl?.addEventListener("focusout", syncSlashHint);
    searchInputEl?.addEventListener("input", syncSlashHint);
    window.addEventListener("keydown", e => {
      if (e.defaultPrevented) return;
      const dialogOpen = !document.getElementById("dialogStack")?.hidden;
      if (dialogOpen) return;
      const tag = e.target?.localName || "";
      const editable =
        ["input", "textarea", "select", "moz-input-search", "moz-input-text", "moz-select"].includes(tag) ||
        e.target?.isContentEditable ||
        e.target?.classList?.contains("recording-active");
      if (e.key === "/" && !editable && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputEl?.focus();
      } else if (
        e.key === "Escape" &&
        !editable &&
        document.body.dataset.hilalView === "subpage"
      ) {
        e.preventDefault();
        window.gotoPref("paneHilalHub");
      }
    });

    this.refreshControlCenterHub = () => {
      try {
        const contentOverride = Services.prefs.getIntPref(
          "layout.css.prefers-color-scheme.content-override",
          2
        );
        const themeKey =
          contentOverride === 0
            ? "hilal-welcome-theme-dark"
            : contentOverride === 1
              ? "hilal-welcome-theme-light"
              : "hilal-welcome-theme-system";
        const lookEl = document.getElementById("hubSummaryLook");
        if (lookEl) {
          document.l10n.setAttributes(lookEl, themeKey);
        }

        const layoutMode = Services.prefs.getStringPref(
          "hilal.tabs.layoutMode",
          "vertical"
        );
        const layoutKey =
          layoutMode === "horizontal"
            ? "hilal-tab-layout-horizontal"
            : layoutMode === "dual"
              ? "hilal-tab-layout-dual"
              : "hilal-tab-layout-vertical";
        const tabsEl = document.getElementById("hubSummaryTabs");
        if (tabsEl) {
          document.l10n.setAttributes(tabsEl, layoutKey);
        }

        const wsEnabled = Services.prefs.getBoolPref("hilal.workspaces.enabled", true);
        const wsEl = document.getElementById("hubSummaryWorkspaces");
        if (wsEl) {
          if (!wsEnabled) {
            document.l10n.setAttributes(wsEl, "hilal-shortcut-off");
          } else {
            document.l10n.setAttributes(wsEl, "hilal-hub-workspaces-count", {
              count: getWorkspacesData().length,
            });
          }
        }

        const scEl = document.getElementById("hubSummaryShortcuts");
        if (scEl) {
          const totalSc = gHilalShortcutsSettings.CATEGORIES.reduce(
            (n, c) => n + c.items.length,
            0
          );
          document.l10n.setAttributes(scEl, "hilal-hub-shortcuts-count", {
            count: totalSc,
          });
        }

        const searchEl = document.getElementById("hubSummarySearch");
        if (searchEl) {
          const count = this._bangsCount || Object.keys(HilalBangs.getDefaultBangs()).length;
          document.l10n.setAttributes(searchEl, "hilal-hub-bangs-count", {
            count,
          });
        }

        const privLevel = normalizePrivacyLevel(
          Services.prefs.getStringPref("hilal.privacy.level", "standard")
        );
        const privEl = document.getElementById("hubSummaryPrivacy");
        if (privEl) {
          document.l10n.setAttributes(
            privEl,
            `hilal-privacy-level-${privLevel}`
          );
        }

        const dlEl = document.getElementById("hubSummaryDownloads");
        if (dlEl) {
          const useDir = Services.prefs.getBoolPref("browser.download.useDownloadDir", true);
          document.l10n.setAttributes(
            dlEl,
            useDir ? "hilal-hub-downloads-auto" : "hilal-hub-downloads-ask"
          );
        }

        const sysEl = document.getElementById("hubSummarySystem");
        if (sysEl) {
          const localeCode = (Services.locale.appLocaleAsBCP47 || "en").split("-")[0].toUpperCase();
          sysEl.textContent = `${localeCode} · v${versionStr}`;
        }
      } catch (e) {}
    };

    const CATEGORY_TITLE_L10N = {
      paneHilal: "hilal-cat-look-title",
      paneHilalTabs: "hilal-cat-tabs-title",
      paneHilalWorkspaces: "hilal-cat-workspaces-title",
      paneSearch: "hilal-cat-search-title",
      panePrivacy: "hilal-cat-privacy-title",
      paneDownloads: "hilal-cat-downloads-title",
      paneHilalShortcuts: "hilal-cat-shortcuts-title",
      paneSync: "hilal-cat-system-title",
      paneSearchResults: "search-results-header",
    };

    this.updateNavigationChrome = category => {
      let rootCategory = category || "paneHilalHub";
      try {
        const lookup = rootCategory.replace(/^pane./, m => m[4].toLowerCase());
        const chain = SettingPaneManager.getWithParents(lookup);
        if (chain.length > 1) {
          rootCategory = friendlyPrefCategoryNameToInternalName(chain[0].id);
        }
      } catch (e) {}

      const isHub = rootCategory === "paneHilalHub";
      const isSearch = rootCategory === "paneSearchResults";
      document.body.dataset.hilalView = isHub
        ? "hub"
        : isSearch
          ? "search"
          : "subpage";

      const hubHeader = document.getElementById("hilalHubHeaderBar");
      const breadcrumbBar = document.getElementById("hilalBreadcrumbBar");
      const breadcrumbCurrent = document.getElementById("hilalBreadcrumbCurrent");
      const catSwitcher = document.getElementById("hilalCategorySwitcher");

      if (hubHeader) hubHeader.hidden = !isHub;
      if (breadcrumbBar) breadcrumbBar.hidden = isHub;
      if (catSwitcher) catSwitcher.hidden = isHub || isSearch;

      if (breadcrumbCurrent && !isHub) {
        const l10nId = CATEGORY_TITLE_L10N[rootCategory];
        if (l10nId) {
          document.l10n.setAttributes(breadcrumbCurrent, l10nId);
        }
      }

      if (catSwitcher) {
        for (const pill of catSwitcher.querySelectorAll(".hilal-top-cat-pill")) {
          const active = pill.dataset.goto === rootCategory;
          pill.toggleAttribute("data-selected", active);
          if (active) {
            pill.setAttribute("aria-current", "page");
            pill.scrollIntoView({ inline: "nearest", block: "nearest" });
          } else {
            pill.removeAttribute("aria-current");
          }
        }
        updateSwitcherOverflow();
      }

      if (isHub) {
        updateDefaultBrowserBadge();
        const catSwitcherEl = document.getElementById("hilalCategorySwitcher");
    const updateSwitcherOverflow = () => {
      if (!catSwitcherEl || catSwitcherEl.hidden) return;
      const canScrollLeft = catSwitcherEl.scrollLeft > 4;
      const canScrollRight =
        catSwitcherEl.scrollWidth - catSwitcherEl.clientWidth - catSwitcherEl.scrollLeft > 4;
      catSwitcherEl.classList.toggle("is-overflow-start", canScrollLeft);
      catSwitcherEl.classList.toggle("is-overflow-end", canScrollRight);
    };
    catSwitcherEl?.addEventListener("scroll", updateSwitcherOverflow, { passive: true });
    window.addEventListener("resize", updateSwitcherOverflow, { passive: true });

    this.refreshControlCenterHub();
      }
    };

    const catSwitcherEl = document.getElementById("hilalCategorySwitcher");
    const updateSwitcherOverflow = () => {
      if (!catSwitcherEl || catSwitcherEl.hidden) return;
      const canScrollLeft = catSwitcherEl.scrollLeft > 4;
      const canScrollRight =
        catSwitcherEl.scrollWidth - catSwitcherEl.clientWidth - catSwitcherEl.scrollLeft > 4;
      catSwitcherEl.classList.toggle("is-overflow-start", canScrollLeft);
      catSwitcherEl.classList.toggle("is-overflow-end", canScrollRight);
    };
    catSwitcherEl?.addEventListener("scroll", updateSwitcherOverflow, { passive: true });
    window.addEventListener("resize", updateSwitcherOverflow, { passive: true });

    this.refreshControlCenterHub();
    this.updateNavigationChrome("paneHilalHub");
    this.placeHostedGroups();
    document.addEventListener("paneshown", e => {
      this.updateNavigationChrome(e.detail?.category);
      this.placeHostedGroups();
    });
  },

  // Hilal's groups placed inside the 8 unified <setting-pane> elements.
  HOSTED_GROUPS: {
    hilalThemeColorsGroup: { pane: "paneHilal", afterGroup: "appearance" },
    hilalAutoColorsGroup: { pane: "paneHilal", afterId: "hilalThemeColorsGroup" },
    hilalAppIconGroup: { pane: "paneHilal", afterId: "hilalAutoColorsGroup" },
    hilalSidebarGroup: { pane: "paneHilalTabs", at: "top" },
    hilalCompactGroup: { pane: "paneHilalTabs", afterId: "hilalSidebarGroup" },
    hilalWorkspacesGroup: { pane: "paneHilalWorkspaces", at: "top" },
    hilalShortcutsGroup: { pane: "paneHilalShortcuts", at: "top" },
    hilalPrivacyGroup: { pane: "panePrivacy", at: "top" },
    hilalBangsGroup: { pane: "paneSearch", at: "end" },
    hilalSystemAboutGroup: { pane: "paneSync", at: "top" },
  },

  async placeHostedGroups() {
    this._hostedGroups ??= new Map(
      Object.keys(this.HOSTED_GROUPS).map(id => [id, document.getElementById(id)])
    );
    for (let [
      id,
      { pane: paneName, at, afterGroup, afterId },
    ] of Object.entries(this.HOSTED_GROUPS)) {
      let group = this._hostedGroups.get(id);
      let pane = document.querySelector(
        `setting-pane[data-category="${paneName}"]`
      );
      if (!group || !pane?.initialized || pane.contains(group)) {
        continue;
      }
      await pane.updateComplete;
      let section = pane.querySelector(":scope > section");
      let header = section?.querySelector(":scope > moz-page-header");
      if (!header || pane.contains(group)) {
        continue;
      }
      let anchor =
        (afterGroup &&
          section.querySelector(`setting-group[groupid="${afterGroup}"]`)) ||
        (afterId && section.querySelector(`#${afterId}`));
      if (anchor) {
        anchor.after(group);
      } else if (at == "top") {
        header.after(group);
      } else {
        section.append(group);
      }
      group.hidden = false;
    }
    try {
      let updatesCfg = SettingGroupManager.get("updates");
      if (updatesCfg && updatesCfg.iconSrc !== "chrome://browser/skin/icons/refresh-cw.svg") {
        updatesCfg.iconSrc = "chrome://browser/skin/icons/refresh-cw.svg";
      }
      let updatesFieldset = document.querySelector(
        'setting-group[groupid="updates"] moz-fieldset'
      );
      if (updatesFieldset) {
        updatesFieldset.iconSrc = "chrome://browser/skin/icons/refresh-cw.svg";
      }
    } catch (e) {}
  },
};

// Hilal serves its own new tab page, so Firefox's newtab feed never runs the
// code that registers the Home page's "homepage", "customHomepage" and "home"
// groups when that page loads (AboutPreferences.sys.mjs in the newtab
// add-on). These groups take their place, unless Firefox's were registered.
var gHilalHomeSettings = {
  TOPICS: ["home-pane-loaded", "customHomepage-pane-loaded"],
  HOME_URL: "about:home",
  BLANK_URL: "chrome://browser/content/blanktab.html",

  // The new tab page's options, shared with its Customize sheet.
  NEWTAB_PREFS: [
    { id: "hilal.newtab.background", type: "string" },
    { id: "hilal.newtab.background.color", type: "string" },
    { id: "hilal.newtab.background.image", type: "string" },
    { id: "hilal.newtab.background.seeds", type: "string" },
    { id: "hilal.newtab.clock.shapes", type: "bool" },
    { id: "hilal.newtab.clock.format", type: "string" },
    { id: "hilal.newtab.date", type: "bool" },
    { id: "hilal.newtab.shortcuts", type: "bool" },
    { id: "hilal.newtab.shortcuts.rows", type: "int" },
    { id: "hilal.newtab.chips", type: "bool" },
  ],
  BACKGROUND_COLORS: ["sage", "sky", "lavender", "rose", "sand", "slate"],

  init() {
    for (let topic of this.TOPICS) {
      Services.obs.addObserver(this, topic);
    }
    window.addEventListener(
      "unload",
      () => {
        for (let topic of this.TOPICS) {
          Services.obs.removeObserver(this, topic);
        }
      },
      { once: true }
    );
  },

  observe(subject) {
    if (subject != window) {
      return;
    }
    try {
      SettingGroupManager.get("homepage");
      return;
    } catch (e) {
      // Not registered yet; that is what happens here.
    }
    window.MozXULElement.insertFTLIfNeeded("browser/newtab/newtab.ftl");
    Preferences.addAll(this.NEWTAB_PREFS);
    this.addHomepageSettings();
    this.addCustomHomepageSettings();
    this.addNewTabSettings();
    SettingGroupManager.registerGroups({
      homepage: this.homepageGroup(),
      customHomepage: this.customHomepageGroup(),
      home: this.newTabGroup(),
    });
  },

  get HomePage() {
    return ChromeUtils.importESModule("resource:///modules/HomePage.sys.mjs")
      .HomePage;
  },

  isBuiltInHomepage(value) {
    return [this.HOME_URL, this.BLANK_URL, "about:blank"].includes(
      value.trim()
    );
  },

  addHomepageSettings() {
    const HOME_URL = this.HOME_URL;
    const BLANK_URL = this.BLANK_URL;

    Preferences.addSetting({
      id: "homepageNewWindows",
      pref: "browser.startup.homepage",
      useCustomHomepage: false,
      get(prefVal) {
        if (this.useCustomHomepage) {
          return "custom";
        }
        switch (prefVal) {
          case HOME_URL:
            return "home";
          case BLANK_URL:
          case "about:blank":
            return "blank";
          default:
            return "custom";
        }
      },
      set(value, _, setting) {
        let wasCustom = this.useCustomHomepage;
        this.useCustomHomepage = value === "custom";
        if (wasCustom !== this.useCustomHomepage) {
          setting.onChange();
        }
        switch (value) {
          case "home":
            return HOME_URL;
          case "blank":
            return BLANK_URL;
          default:
            // The addresses themselves are picked on the Custom URLs page.
            return setting.pref.value;
        }
      },
    });

    Preferences.addSetting({
      id: "homepageDisplayPref",
      pref: "browser.startup.homepage",
    });
    Preferences.addSetting({
      id: "disableCurrentPagesButton",
      pref: "pref.browser.homepage.disable_button.current_page",
    });
    Preferences.addSetting({
      id: "disableBookmarkButton",
      pref: "pref.browser.homepage.disable_button.bookmark_page",
    });

    Preferences.addSetting({
      id: "homepageGoToCustomHomepageUrlPanel",
      deps: ["homepageNewWindows", "homepageDisplayPref"],
      visible: ({ homepageNewWindows }) => homepageNewWindows.value === "custom",
      onUserClick: () => window.gotoPref("customHomepage"),
      getControlConfig: (config, { homepageDisplayPref }) => {
        let value = homepageDisplayPref.value;
        let description = this.isBuiltInHomepage(value)
          ? null
          : this.HomePage.parseCustomHomepageURLs(value)
              .map(url => BrowserUtils.formatURIStringForDisplay(url))
              .filter(Boolean)
              .join(", ");
        return {
          ...config,
          controlAttrs: { ...config.controlAttrs, ".description": description },
        };
      },
    });

    Preferences.addSetting({
      id: "homepageNewTabs",
      pref: "browser.newtabpage.enabled",
      get: prefVal => (prefVal ? "home" : "blank"),
      set: value => value === "home",
    });

    Preferences.addSetting({
      id: "homepageRestoreDefaults",
      pref: "pref.browser.homepage.disable_button.restore_default",
      deps: ["homepageNewWindows", "homepageNewTabs"],
      disabled: ({ homepageNewWindows, homepageNewTabs }) =>
        homepageNewWindows.value === "home" && homepageNewTabs.value === "home",
      onUserClick: (e, { homepageNewWindows, homepageNewTabs }) => {
        e.preventDefault();
        homepageNewWindows.value = "home";
        homepageNewTabs.value = "home";
      },
    });
  },

  homepageGroup() {
    return {
      headingLevel: 2,
      iconSrc: "chrome://browser/skin/window.svg",
      l10nId: "hilal-home-homepage-group",
      subcategory: "homepage",
      items: [
        {
          id: "homepageNewWindows",
          subcategory: "homeOverride",
          control: "moz-select",
          l10nId: "hilal-home-new-windows",
          options: [
            { value: "home", l10nId: "hilal-home-choice-newtab" },
            { value: "blank", l10nId: "home-mode-choice-blank-srd" },
            { value: "custom", l10nId: "home-mode-choice-custom-srd" },
          ],
        },
        {
          id: "homepageGoToCustomHomepageUrlPanel",
          control: "moz-box-button",
          l10nId: "home-homepage-custom-homepage-button",
          loadPane: "customHomepage",
        },
        {
          id: "homepageNewTabs",
          subcategory: "newtabOverride",
          control: "moz-select",
          l10nId: "home-homepage-new-tabs",
          options: [
            { value: "home", l10nId: "hilal-home-choice-newtab" },
            { value: "blank", l10nId: "home-mode-choice-blank-srd" },
          ],
        },
        {
          id: "homepageRestoreDefaults",
          control: "moz-button",
          iconSrc: "chrome://global/skin/icons/arrow-counterclockwise-16.svg",
          l10nId: "home-restore-defaults-srd",
          controlAttrs: { id: "restoreDefaultHomePageBtn" },
        },
      ],
    };
  },

  // Firefox's Custom URLs page: add an address, reorder or remove them, or
  // take the open tabs or bookmarks.
  addCustomHomepageSettings() {
    const { HomePage } = this;
    const isBuiltIn = value => this.isBuiltInHomepage(value);

    Preferences.addSetting({
      id: "customHomepageAddUrlInput",
      deps: ["homepageDisplayPref"],
      _inputValue: "",
      get() {
        return this._inputValue;
      },
      set(value, _, setting) {
        this._inputValue = value.trim();
        setting.onChange();
      },
      disabled: ({ homepageDisplayPref }) => homepageDisplayPref.locked,
    });

    Preferences.addSetting({
      id: "customHomepageAddAddressButton",
      deps: ["homepageDisplayPref", "customHomepageAddUrlInput"],
      onUserClick(e, { homepageDisplayPref, customHomepageAddUrlInput }) {
        // The fieldset takes focus; focusing the button commits the input.
        e.target.focus();
        let url = customHomepageAddUrlInput.value;
        if (!url) {
          return;
        }
        let current = homepageDisplayPref.value.trim();
        if (isBuiltIn(current) || current.startsWith("moz-extension://")) {
          homepageDisplayPref.value = url;
        } else {
          let urls = HomePage.parseCustomHomepageURLs(current);
          urls.push(url);
          homepageDisplayPref.value = urls.join("|");
        }
        customHomepageAddUrlInput.value = "";
      },
      disabled: ({ homepageDisplayPref }) => homepageDisplayPref.locked,
    });

    Preferences.addSetting({
      id: "customHomepageReplaceWithCurrentPagesButton",
      deps: ["homepageDisplayPref", "disableCurrentPagesButton"],
      setup(emitChange) {
        let win = Services.wm.getMostRecentWindow("navigator:browser");
        if (!win) {
          return () => {};
        }
        let { tabContainer } = win.gBrowser;
        let events = ["TabOpen", "TabClose", "TabPinned", "TabUnpinned"];
        for (let type of events) {
          tabContainer.addEventListener(type, emitChange);
        }
        return () => {
          for (let type of events) {
            tabContainer.removeEventListener(type, emitChange);
          }
        };
      },
      onUserClick(e, { homepageDisplayPref }) {
        let tabs = HomePage.getTabsForCustomHomepage();
        if (tabs.length) {
          homepageDisplayPref.value = tabs
            .map(t => t.linkedBrowser.currentURI.spec)
            .join("|");
        }
      },
      disabled: ({ disableCurrentPagesButton, homepageDisplayPref }) =>
        HomePage.getTabsForCustomHomepage().length < 1 ||
        disableCurrentPagesButton?.value === true ||
        homepageDisplayPref.locked,
    });

    Preferences.addSetting({
      id: "customHomepageReplaceWithBookmarksButton",
      deps: ["homepageDisplayPref", "disableBookmarkButton"],
      onUserClick(e, { homepageDisplayPref }) {
        let rv = { urls: null, names: null };
        window.gSubDialog.open(
          "chrome://browser/content/preferences/dialogs/selectBookmark.xhtml",
          {
            features: "resizable=yes, modal=yes",
            closingCallback: event => {
              if (event.detail.button == "accept" && rv.urls) {
                homepageDisplayPref.value = rv.urls.join("|");
              }
            },
          },
          rv
        );
      },
      disabled: ({ disableBookmarkButton, homepageDisplayPref }) =>
        disableBookmarkButton?.value === true || homepageDisplayPref.locked,
    });

    Preferences.addSetting({
      id: "customHomepageBoxGroup",
      deps: ["homepageDisplayPref"],
      getControlConfig(config, { homepageDisplayPref }) {
        let value = homepageDisplayPref.value;
        let locked = homepageDisplayPref.locked;
        let listItems;
        if (isBuiltIn(value)) {
          listItems = [
            {
              control: "moz-box-item",
              l10nId: "home-custom-homepage-no-results",
              controlAttrs: { class: "description-deemphasized" },
            },
          ];
        } else {
          listItems = HomePage.parseCustomHomepageURLs(value).map(
            (url, index) => ({
              id: `customHomepageUrl-${index}`,
              key: `url-${index}-${url}`,
              control: "moz-box-item",
              controlAttrs: {
                label: BrowserUtils.formatURIStringForDisplay(url),
                "data-url": url,
              },
              options: locked
                ? []
                : [
                    {
                      control: "moz-button",
                      iconSrc: "chrome://global/skin/icons/delete.svg",
                      l10nId: "home-custom-homepage-delete-address-button",
                      slot: "actions-start",
                      controlAttrs: {
                        "data-action": "delete",
                        "data-index": index,
                      },
                    },
                  ],
            })
          );
        }
        return {
          ...config,
          controlAttrs: {
            ...config.controlAttrs,
            type: isBuiltIn(value) || locked ? "list" : "reorderable-list",
          },
          options: [
            {
              id: "customHomepageBoxForm",
              control: "moz-box-item",
              slot: "header",
              items: [
                {
                  id: "customHomepageAddUrlInput",
                  l10nId: "home-custom-homepage-address",
                  control: "moz-input-text",
                },
                {
                  id: "customHomepageAddAddressButton",
                  l10nId: "home-custom-homepage-address-button",
                  control: "moz-button",
                  slot: "actions",
                },
              ],
            },
            ...listItems,
            {
              id: "customHomepageBoxActions",
              control: "moz-box-item",
              l10nId: "home-custom-homepage-replace-with-prompt",
              slot: "footer",
              items: [
                {
                  id: "customHomepageReplaceWithCurrentPagesButton",
                  l10nId: "home-custom-homepage-current-pages-button",
                  control: "moz-button",
                  slot: "actions",
                },
                {
                  id: "customHomepageReplaceWithBookmarksButton",
                  l10nId: "home-custom-homepage-bookmarks-button",
                  control: "moz-button",
                  slot: "actions",
                },
              ],
            },
          ],
        };
      },
      onUserReorder(e, { homepageDisplayPref }) {
        let urls = HomePage.parseCustomHomepageURLs(homepageDisplayPref.value);
        homepageDisplayPref.value = e.target
          .reorderArrayFromEvent(urls, e)
          .join("|");
      },
      onUserClick(e, { homepageDisplayPref }) {
        if (
          e.target.localName != "moz-button" ||
          e.target.getAttribute("data-action") != "delete"
        ) {
          return;
        }
        let urls = HomePage.parseCustomHomepageURLs(homepageDisplayPref.value);
        let index = Number(e.target.dataset.index);
        if (Number.isInteger(index) && index >= 0 && index < urls.length) {
          urls.splice(index, 1);
          homepageDisplayPref.value = urls.join("|");
        }
      },
    });
  },

  customHomepageGroup() {
    return {
      headingLevel: 2,
      l10nId: "home-custom-homepage-card-header",
      iconSrc: "chrome://global/skin/icons/link.svg",
      items: [
        {
          id: "customHomepageBoxGroup",
          control: "moz-box-group",
          controlAttrs: { type: "list" },
        },
      ],
    };
  },

  // Uses the locale's own hour cycle until a format is picked.
  localeUses24Hour() {
    let { hourCycle } = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
    }).resolvedOptions();
    return hourCycle == "h23" || hourCycle == "h24";
  },

  addNewTabSettings() {
    const COLORS = this.BACKGROUND_COLORS;
    const COLOR_PREF = "hilal.newtab.background.color";
    const IMAGE_PREF = "hilal.newtab.background.image";

    Preferences.addSetting({
      id: "hilalNewTabBackground",
      pref: "hilal.newtab.background",
      // One list for the kind of background and, for a color, which one.
      get(prefVal) {
        if (prefVal == "color") {
          let color = Services.prefs.getStringPref(COLOR_PREF, "");
          return COLORS.includes(color) ? color : COLORS[0];
        }
        return ["tint", "image"].includes(prefVal) ? prefVal : "none";
      },
      set(value) {
        if (COLORS.includes(value)) {
          Services.prefs.setStringPref(COLOR_PREF, value);
          return "color";
        }
        return value;
      },
      setup(emitChange) {
        Services.prefs.addObserver(COLOR_PREF, emitChange);
        Services.prefs.addObserver(IMAGE_PREF, emitChange);
        return () => {
          Services.prefs.removeObserver(COLOR_PREF, emitChange);
          Services.prefs.removeObserver(IMAGE_PREF, emitChange);
        };
      },
      // Your own image is picked on the new tab page itself.
      getControlConfig(config) {
        let hasImage = !!Services.prefs.getStringPref(IMAGE_PREF, "");
        return {
          ...config,
          options: config.options.filter(o => o.value != "image" || hasImage),
        };
      },
    });

    Preferences.addSetting({
      id: "hilalNewTabClockShapes",
      pref: "hilal.newtab.clock.shapes",
    });
    Preferences.addSetting({
      id: "hilalNewTabClock24",
      pref: "hilal.newtab.clock.format",
      get: prefVal =>
        prefVal == "24" || (prefVal != "12" && this.localeUses24Hour()),
      set: checked => (checked ? "24" : "12"),
    });
    Preferences.addSetting({
      id: "hilalNewTabDate",
      pref: "hilal.newtab.date",
    });
    Preferences.addSetting({
      id: "hilalNewTabShortcuts",
      pref: "hilal.newtab.shortcuts",
    });
    Preferences.addSetting({
      id: "hilalNewTabShortcutRows",
      pref: "hilal.newtab.shortcuts.rows",
      deps: ["hilalNewTabShortcuts"],
      get: prefVal => prefVal != 1,
      set: checked => (checked ? 2 : 1),
      disabled: ({ hilalNewTabShortcuts }) => !hilalNewTabShortcuts.value,
    });
    Preferences.addSetting({
      id: "hilalNewTabChips",
      pref: "hilal.newtab.chips",
    });
    Preferences.addSetting({
      id: "hilalNewTabReset",
      onUserClick: e => {
        e.preventDefault();
        const { resetSettings } = ChromeUtils.importESModule(
          "resource:///actors/HilalNewTabParent.sys.mjs"
        );
        resetSettings().catch(console.error);
      },
    });
  },

  newTabGroup() {
    return {
      headingLevel: 2,
      iconSrc: "chrome://browser/skin/customize.svg",
      l10nId: "hilal-home-newtab-group",
      subcategory: "contents",
      items: [
        {
          id: "hilalNewTabBackground",
          control: "moz-select",
          l10nId: "hilal-home-newtab-background",
          options: [
            { value: "none", l10nId: "hilal-home-newtab-bg-none" },
            { value: "tint", l10nId: "hilal-home-newtab-bg-tint" },
            ...this.BACKGROUND_COLORS.map(color => ({
              value: color,
              l10nId: `hilal-home-newtab-bg-${color}`,
            })),
            { value: "image", l10nId: "hilal-home-newtab-bg-image" },
          ],
        },
        { id: "hilalNewTabClockShapes", l10nId: "hilal-home-newtab-clock-shapes" },
        { id: "hilalNewTabClock24", l10nId: "hilal-home-newtab-clock-24" },
        { id: "hilalNewTabDate", l10nId: "hilal-home-newtab-date" },
        {
          id: "hilalNewTabShortcuts",
          l10nId: "hilal-home-newtab-shortcuts",
          items: [
            {
              id: "hilalNewTabShortcutRows",
              l10nId: "hilal-home-newtab-two-rows",
            },
          ],
        },
        { id: "hilalNewTabChips", l10nId: "hilal-home-newtab-chips" },
        {
          id: "hilalNewTabReset",
          control: "moz-button",
          iconSrc: "chrome://global/skin/icons/arrow-counterclockwise-16.svg",
          l10nId: "hilal-home-newtab-reset",
        },
      ],
    };
  },
};

var gHilalShortcutsSettings = {
  init() {
    this._container = document.getElementById("hilalShortcutsContainer");
    this._defaultsBtn = document.getElementById("hilalShortcutsRestoreDefaults");
    this._filterInput = document.getElementById("hilalShortcutsFilter");
    this._statusBadge = document.getElementById("hilalShortcutsStatusBadge");

    if (!this._container) return;

    this.refresh();

    this._filterInput?.addEventListener("input", () => this._applyFilter());

    if (this._defaultsBtn) {
      const onRestore = async () => {
        const [title, message] = await document.l10n.formatValues([
          "hilal-shortcuts-reset-confirm-title",
          "hilal-shortcuts-reset-confirm-message",
        ]);
        if (Services.prompt.confirm(window, title, message)) {
          Services.prefs.clearUserPref("hilal.keyboard.shortcuts.data");
          this.refresh();
        }
      };
      this._defaultsBtn.addEventListener("command", onRestore);
      this._defaultsBtn.addEventListener("click", onRestore);
    }
  },

  _applyFilter() {
    if (!this._container) return;
    const q = (this._filterInput?.value || "").trim().toLowerCase();
    let totalVisible = 0;
    for (const card of this._container.querySelectorAll(".shortcuts-category-card")) {
      let visibleCount = 0;
      for (const row of card.querySelectorAll(".shortcut-row-container")) {
        const text = (row.textContent || "").toLowerCase();
        const show = !q || text.includes(q);
        row.hidden = !show;
        if (show) {
          visibleCount++;
          totalVisible++;
        }
      }
      card.hidden = visibleCount === 0;
    }
    const emptyEl = document.getElementById("hilalShortcutsEmpty");
    if (emptyEl) {
      emptyEl.hidden = totalVisible > 0;
    }
  },

  _updateStatusBadge() {
    if (!this._statusBadge) return;
    let userShortcuts = {};
    try {
      userShortcuts = JSON.parse(
        Services.prefs.getStringPref("hilal.keyboard.shortcuts.data", "{}")
      );
    } catch (e) {}
    const customCount = Object.keys(userShortcuts).length;
    const totalCount = this.CATEGORIES.reduce((n, c) => n + c.items.length, 0);
    if (customCount > 0) {
      document.l10n.setAttributes(
        this._statusBadge,
        "hilal-shortcuts-custom-count",
        { count: customCount }
      );
    } else {
      document.l10n.setAttributes(
        this._statusBadge,
        "hilal-hub-shortcuts-count",
        { count: totalCount }
      );
    }
  },

  getShortcut(id) {
    let userShortcuts = {};
    try {
      userShortcuts = JSON.parse(Services.prefs.getStringPref("hilal.keyboard.shortcuts.data", "{}"));
    } catch (e) {}

    if (userShortcuts[id] !== undefined) {
      return userShortcuts[id];
    }
    return this.getDefaultShortcut(id);
  },

  getDefaultShortcut(id) {
    const isMac = AppConstants.platform === "macosx";
    const defaults = {
      "key_toggleSidebar": isMac ? { key: "Z", modifiers: "control" } : { key: "Z", modifiers: "control,alt" },
      "key_hilalNewWorkspace": { key: "W", modifiers: "accel,alt" },
      "key_hilalNextWorkspace": { key: "]", modifiers: "accel,alt" },
      "key_hilalPrevWorkspace": { key: "[", modifiers: "accel,alt" },
      "key_hilalToggleWorkspaces": { key: "E", modifiers: "accel,alt" },
      "key_hilalToggleCompactMode": { key: "M", modifiers: "accel,alt" },
      "key_toggleCompactHideToolbar": { key: "T", modifiers: "accel,alt" },
      "key_focusUrlbar": { key: "L", modifiers: "accel" },
      "key_newNavigator": { key: "N", modifiers: "accel" },
      "key_newNavigatorTab": { key: "T", modifiers: "accel" },
      "key_closeWindow": { key: "W", modifiers: "accel,shift" },
      "key_close": { key: "W", modifiers: "accel" },
      "key_undoCloseTab": { key: "T", modifiers: "accel,shift" },
      "key_gotoHistory": isMac ? { key: "H", modifiers: "accel,shift" } : { key: "H", modifiers: "accel" },
      "key_viewBookmarksSidebar": { key: "B", modifiers: "accel" }
    };
    return defaults[id] || { key: "", modifiers: "" };
  },

  // Each shortcut: its key id, and the Fluent ids of its name and
  // description (hilal-shortcut-<l10n> and hilal-shortcut-<l10n>-desc).
  CATEGORIES: [
    {
      l10n: "workspaces",
      items: [
        { id: "key_hilalNewWorkspace", l10n: "new-workspace" },
        { id: "key_hilalToggleWorkspaces", l10n: "toggle-workspaces" },
        { id: "key_hilalNextWorkspace", l10n: "next-workspace" },
        { id: "key_hilalPrevWorkspace", l10n: "prev-workspace" },
      ],
    },
    {
      l10n: "sidebar",
      items: [
        { id: "key_hilalToggleCompactMode", l10n: "compact-sidebar" },
        { id: "key_toggleCompactHideToolbar", l10n: "compact-topbar" },
        { id: "key_toggleSidebar", l10n: "sidebar-panel" },
        { id: "key_viewBookmarksSidebar", l10n: "bookmarks" },
        { id: "key_gotoHistory", l10n: "history" },
      ],
    },
    {
      l10n: "tabs",
      items: [
        { id: "key_newNavigatorTab", l10n: "new-tab" },
        { id: "key_close", l10n: "close-tab" },
        { id: "key_undoCloseTab", l10n: "reopen-tab" },
        { id: "key_newNavigator", l10n: "new-window" },
        { id: "key_closeWindow", l10n: "close-window" },
      ],
    },
    {
      l10n: "navigation",
      items: [{ id: "key_focusUrlbar", l10n: "address-bar" }],
    },
  ],

  refresh() {
    this._container.textContent = "";
    for (let cat of this.CATEGORIES) {
      this._container.appendChild(this._createCategoryCard(cat));
    }
    this._updateStatusBadge();
    this._applyFilter();
    window.gHilalPane?.refreshControlCenterHub?.();
  },

  _createCategoryCard(cat) {
    let card = document.createElement("div");
    card.setAttribute("class", "shortcuts-category-card");

    let title = document.createElement("div");
    title.setAttribute("class", "shortcuts-category-title");
    document.l10n.setAttributes(title, `hilal-shortcuts-cat-${cat.l10n}`);
    card.appendChild(title);

    for (let item of cat.items) {
      let rowContainer = document.createElement("div");
      rowContainer.setAttribute("class", "shortcut-row-container");
      rowContainer.setAttribute("id", `container_${item.id}`);

      let row = document.createElement("div");
      row.setAttribute("class", "shortcut-row");

      let info = document.createElement("div");
      info.setAttribute("class", "shortcut-info");

      let label = document.createElement("span");
      label.setAttribute("class", "shortcut-label");
      document.l10n.setAttributes(label, `hilal-shortcut-${item.l10n}`);

      let desc = document.createElement("span");
      desc.setAttribute("class", "shortcut-desc");
      document.l10n.setAttributes(desc, `hilal-shortcut-${item.l10n}-desc`);

      info.appendChild(label);
      info.appendChild(desc);
      row.appendChild(info);

      let controls = document.createElement("div");
      controls.setAttribute("class", "shortcut-controls");

      let kbdContainer = document.createElement("div");
      kbdContainer.setAttribute("class", "kbd-container");

      let shortcut = this.getShortcut(item.id);
      this._renderKeycaps(kbdContainer, shortcut.key, shortcut.modifiers);
      controls.appendChild(kbdContainer);

      let btnEdit = document.createElement("button");
      btnEdit.setAttribute("class", "shortcut-action-btn");
      document.l10n.setAttributes(btnEdit, "hilal-shortcut-edit");
      btnEdit.addEventListener("click", () => {
        this._startCapture(item.id, btnEdit, kbdContainer, rowContainer);
      });
      controls.appendChild(btnEdit);

      let btnClear = document.createElement("button");
      btnClear.setAttribute("class", "shortcut-clear-btn");
      btnClear.textContent = "×";
      document.l10n.setAttributes(btnClear, "hilal-shortcut-clear");
      btnClear.addEventListener("click", () => {
        this._save(item.id, "", "");
      });
      controls.appendChild(btnClear);

      row.appendChild(controls);
      rowContainer.appendChild(row);
      card.appendChild(rowContainer);
    }

    return card;
  },

  _renderKeycaps(container, key, modifiers) {
    container.textContent = "";
    if (!key && !modifiers) {
      let span = document.createElement("span");
      span.setAttribute("class", "shortcut-off");
      document.l10n.setAttributes(span, "hilal-shortcut-off");
      container.appendChild(span);
      return;
    }

    const mac = AppConstants.platform === "macosx";
    let mods = (modifiers || "").split(",");
    let parts = [];
    if (mac) {
      // macOS order: Control, Option, Shift, Command.
      if (mods.includes("control")) parts.push("\u2303");
      if (mods.includes("alt")) parts.push("\u2325");
      if (mods.includes("shift")) parts.push("\u21E7");
      if (mods.includes("accel")) parts.push("\u2318");
    } else {
      if (mods.includes("accel") || mods.includes("control")) parts.push("Ctrl");
      if (mods.includes("alt")) parts.push("Alt");
      if (mods.includes("shift")) parts.push("Shift");
    }
    if (key) {
      parts.push(key);
    }

    for (let part of parts) {
      let kbd = document.createElement("kbd");
      kbd.setAttribute("class", "shortcut-keycap");
      kbd.textContent = part;
      container.appendChild(kbd);
    }
  },

  _startCapture(id, btn, kbdContainer, rowContainer) {
    btn.setAttribute("class", "shortcut-action-btn recording-active");
    document.l10n.setAttributes(btn, "hilal-shortcut-recording");
    btn.focus();

    // Clear conflict banners if any
    let activeBanner = rowContainer.querySelector(".shortcut-conflict-banner");
    if (activeBanner) activeBanner.remove();

    const updateLivePreview = (e) => {
      let mods = [];
      if (e.metaKey) mods.push("accel");
      if (e.ctrlKey) mods.push("control");
      if (e.altKey) mods.push("alt");
      if (e.shiftKey) mods.push("shift");

      let k = e.key;
      if (["Meta", "Control", "Alt", "Shift"].includes(k)) {
        k = "";
      } else if (k.length === 1) {
        k = k.toUpperCase();
      }

      this._renderKeycaps(kbdContainer, k, mods.join(","));
    };

    const handler = (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === "Escape") {
        cleanup();
        this.refresh();
        return;
      }

      let modifiers = [];
      if (e.metaKey) modifiers.push("accel");
      if (e.ctrlKey) modifiers.push("control");
      if (e.altKey) modifiers.push("alt");
      if (e.shiftKey) modifiers.push("shift");

      let key = e.key;
      // Filter out isolated modifier key presses
      if (["Meta", "Control", "Alt", "Shift"].includes(key)) {
        updateLivePreview(e);
        return;
      }

      if (key.length === 1) {
        key = key.toUpperCase();
      }

      cleanup();
      this._handleCapturedShortcut(id, key, modifiers.join(","), rowContainer);
    };

    const keyupHandler = (e) => {
      updateLivePreview(e);
    };

    const blurHandler = () => {
      cleanup();
      this.refresh();
    };

    const cleanup = () => {
      btn.removeEventListener("keydown", handler, true);
      btn.removeEventListener("keyup", keyupHandler, true);
      btn.removeEventListener("blur", blurHandler, true);
      btn.setAttribute("class", "shortcut-action-btn");
      document.l10n.setAttributes(btn, "hilal-shortcut-edit");
    };

    btn.addEventListener("keydown", handler, true);
    btn.addEventListener("keyup", keyupHandler, true);
    btn.addEventListener("blur", blurHandler, true);
  },

  _handleCapturedShortcut(id, key, modifiers, rowContainer) {
    let conflict = this._detectConflict(id, key, modifiers);
    if (conflict) {
      this._showConflictBanner(id, key, modifiers, conflict, rowContainer);
    } else {
      this._save(id, key, modifiers);
    }
  },

  _detectConflict(id, key, modifiers) {
    if (!key && !modifiers) return null;

    const categories = this.CATEGORIES;

    for (let cat of categories) {
      for (let item of cat.items) {
        if (item.id === id) continue;
        let other = this.getShortcut(item.id);
        if (other.key === key && other.modifiers === modifiers) {
          return item;
        }
      }
    }
    return null;
  },

  _showConflictBanner(id, key, modifiers, conflict, rowContainer) {
    let activeBanner = rowContainer.querySelector(".shortcut-conflict-banner");
    if (activeBanner) activeBanner.remove();

    let banner = document.createElement("div");
    banner.setAttribute("class", "shortcut-conflict-banner");

    let text = document.createElement("span");
    text.setAttribute("class", "shortcut-conflict-text");
    document.l10n
      .formatValue(`hilal-shortcut-${conflict.l10n}`)
      .then(action =>
        document.l10n.setAttributes(text, "hilal-shortcut-conflict", { action })
      );
    banner.appendChild(text);

    let actions = document.createElement("div");
    actions.setAttribute("class", "shortcut-conflict-actions");

    let btnOverwrite = document.createElement("button");
    btnOverwrite.setAttribute("class", "conflict-action-link");
    document.l10n.setAttributes(btnOverwrite, "hilal-shortcut-overwrite");
    btnOverwrite.addEventListener("click", () => {
      this._overwrite(id, key, modifiers, conflict.id);
    });
    actions.appendChild(btnOverwrite);

    let btnCancel = document.createElement("button");
    btnCancel.setAttribute("class", "conflict-action-link");
    document.l10n.setAttributes(btnCancel, "hilal-shortcut-cancel");
    btnCancel.addEventListener("click", () => {
      this.refresh();
    });
    actions.appendChild(btnCancel);

    banner.appendChild(actions);
    rowContainer.appendChild(banner);
  },

  _overwrite(id, key, modifiers, conflictId) {
    let userShortcuts = {};
    try {
      userShortcuts = JSON.parse(Services.prefs.getStringPref("hilal.keyboard.shortcuts.data", "{}"));
    } catch (e) {}

    userShortcuts[conflictId] = { key: "", modifiers: "" };
    userShortcuts[id] = { key, modifiers };

    Services.prefs.setStringPref("hilal.keyboard.shortcuts.data", JSON.stringify(userShortcuts));
    this.refresh();
  },

  _save(id, key, modifiers) {
    let userShortcuts = {};
    try {
      userShortcuts = JSON.parse(Services.prefs.getStringPref("hilal.keyboard.shortcuts.data", "{}"));
    } catch (e) {}

    userShortcuts[id] = { key, modifiers };
    Services.prefs.setStringPref("hilal.keyboard.shortcuts.data", JSON.stringify(userShortcuts));
    this.refresh();
  }
};

var {
  InternalHandlerInfoWrapper,
  getFileDisplayName,
  getLocalHandlerApp,
  HandlerServiceHelpers,
  getIconURLForHandlerApp,
} = ChromeUtils.importESModule(
  "chrome://browser/content/preferences/config/downloads.mjs",
  { global: "current" }
);

/**
 * @typedef {MozOption & {
 * handlerApp: nsIHandlerApp | null | void
 * }} ApplicationFileHandlerItemActionsMenuOption
 */

let gHandlerListItemFragment = window.MozXULElement.parseXULToFragment(`
  <richlistitem>
    <hbox class="typeContainer" flex="1" align="center">
      <html:img class="typeIcon" width="16" height="16" />
      <label class="typeDescription" flex="1" crop="end"/>
    </hbox>
    <hbox class="actionContainer" flex="1" align="center">
      <html:img class="actionIcon" width="16" height="16"/>
      <label class="actionDescription" flex="1" crop="end"/>
    </hbox>
    <hbox class="actionsMenuContainer" flex="1">
      <menulist class="actionsMenu" flex="1" crop="end" selectedIndex="1" aria-labelledby="actionColumn">
        <menupopup/>
      </menulist>
    </hbox>
  </richlistitem>
`);

/**
 * This is associated to <richlistitem> elements in the handlers view.
 * Maintained to support the legacy "Applications" section.
 */
class HandlerListItem {
  /**
   * @param {Node} node
   * @returns {Node | undefined}
   */
  static forNode(node) {
    return gNodeToObjectMap.get(node);
  }

  /**
   * @param {HandlerInfoWrapper} handlerInfoWrapper
   */
  constructor(handlerInfoWrapper) {
    this.handlerInfoWrapper = handlerInfoWrapper;
  }

  /**
   *
   * @param {Array<[string, string, string]>} iterable
   */
  setOrRemoveAttributes(iterable) {
    for (let [selector, name, value] of iterable) {
      let node = selector ? this.node.querySelector(selector) : this.node;
      if (value) {
        node.setAttribute(name, value);
      } else {
        node.removeAttribute(name);
      }
    }
  }

  createNode(list) {
    list.appendChild(document.importNode(gHandlerListItemFragment, true));
    this.node = list.lastChild;
    gNodeToObjectMap.set(this.node, this);
  }

  setupNode() {
    this.node
      .querySelector(".actionsMenu")
      .addEventListener("command", event =>
        AppFileHandler.onSelectAction(event.originalTarget)
      );

    let typeDescription = this.handlerInfoWrapper.typeDescription;
    this.setOrRemoveAttributes([
      [null, "type", this.handlerInfoWrapper.type],
      [".typeIcon", "srcset", this.handlerInfoWrapper.iconSrcSet],
    ]);
    localizeElement(
      this.node.querySelector(".typeDescription"),
      typeDescription
    );
    this.showActionsMenu = false;
  }

  refreshAction() {
    let { actionIconClass } = this.handlerInfoWrapper;
    this.setOrRemoveAttributes([
      [null, APP_ICON_ATTR_NAME, actionIconClass],
      [
        ".actionIcon",
        "srcset",
        actionIconClass ? null : this.handlerInfoWrapper.actionIconSrcset,
      ],
    ]);
    const selectedItem = this.node.querySelector("[selected=true]");
    if (!selectedItem) {
      console.error("No selected item for " + this.handlerInfoWrapper.type);
      return;
    }
    const { id, args } = document.l10n.getAttributes(selectedItem);
    const messageIDs = {
      "applications-action-save": "applications-action-save-label",
      "applications-always-ask": "applications-always-ask-label",
      "applications-open-inapp": "applications-open-inapp-label",
      "applications-use-app-default": "applications-use-app-default-label",
      "applications-use-app": "applications-use-app-label",
      "applications-use-os-default": "applications-use-os-default-label",
      "applications-use-other": "applications-use-other-label",
    };
    localizeElement(this.node.querySelector(".actionDescription"), {
      id: messageIDs[id],
      args,
    });
    localizeElement(this.node.querySelector(".actionsMenu"), { id, args });
  }

  set showActionsMenu(value) {
    this.setOrRemoveAttributes([
      [".actionContainer", "hidden", value],
      [".actionsMenuContainer", "hidden", !value],
    ]);
  }
}

/**
 * This API facilitates dual-model of some localization APIs which
 * may operate on raw strings of l10n id/args pairs.
 *
 * The l10n can be:
 *
 * {raw: string} - raw strings to be used as text value of the element
 * {id: string} - l10n-id
 * {id: string, args: object} - l10n-id + l10n-args
 */
function localizeElement(node, l10n) {
  if (l10n.hasOwnProperty("raw")) {
    node.removeAttribute("data-l10n-id");
    node.textContent = l10n.raw;
  } else {
    document.l10n.setAttributes(node, l10n.id, l10n.args);
  }
}

/**
 * Handler class for the legacy "Applications" section of settings. This can be
 * removed when we ship the redesigned settings page.
 */
let AppFileHandler = (function () {
  return new (class Handler {
    /**
     * The set of types the app knows how to handle.  A hash of HandlerInfoWrapper
     * objects, indexed by type.
     *
     * @type {Record<string, any>}
     */
    _handledTypes = {};

    /**
     * The list of types we can show, sorted by the sort column/direction.
     * An array of HandlerInfoWrapper objects.  We build this list when we first
     * load the data and then rebuild it when users change a pref that affects
     * what types we can show or change the sort column/direction.
     * Note: this isn't necessarily the list of types we *will* show; if the user
     * provides a filter string, we'll only show the subset of types in this list
     * that match that string.
     *
     * @type {Array<any>}
     */
    _visibleTypes = [];

    /**
     * @type {HandlerListItem | null}
     */
    selectedHandlerListItem = null;

    // Sorting & Filtering

    /**
     * @type {Element | null}
     */
    _sortColumn = null;

    /**
     * Currently-showing handler items.
     *
     * @type {Array<ApplicationListItem>}
     */
    items = [];

    get _list() {
      return document.getElementById("handlersView");
    }

    get _filter() {
      return document.getElementById("filter");
    }

    initialized = false;

    async preInit() {
      this._initListEventHandlers();
      this._loadInternalHandlers();
      this._loadApplicationHandlers();

      await this._rebuildVisibleTypes();
      await this._rebuildView();
      await this._sortListView();
    }

    _init() {
      setEventListener("filter", "MozInputSearch:search", () => this.filter());
      setEventListener("typeColumn", "click", e => this.sort(e));
      setEventListener("actionColumn", "click", e => this.sort(e));

      // Figure out how we should be sorting the list.  We persist sort settings
      // across sessions, so we can't assume the default sort column/direction.
      // XXX should we be using the XUL sort service instead?
      if (
        document.getElementById("actionColumn").hasAttribute("sortDirection")
      ) {
        this._sortColumn = document.getElementById("actionColumn");
        // The typeColumn element always has a sortDirection attribute,
        // either because it was persisted or because the default value
        // from the xul file was used.  If we are sorting on the other
        // column, we should remove it.
        document.getElementById("typeColumn").removeAttribute("sortDirection");
      } else {
        this._sortColumn = document.getElementById("typeColumn");
      }
    }

    async _rebuildVisibleTypes() {
      this._visibleTypes = [];

      // Map whose keys are string descriptions and values are references to the
      // first visible HandlerInfoWrapper that has this description. We use this
      // to determine whether or not to annotate descriptions with their types to
      // distinguish duplicate descriptions from each other.
      let visibleDescriptions = new Map();
      for (let type in this._handledTypes) {
        // Yield before processing each handler info object to avoid monopolizing
        // the main thread, as the objects are retrieved lazily, and retrieval
        // can be expensive on Windows.
        await new Promise(resolve => Services.tm.dispatchToMainThread(resolve));

        let handlerInfo = this._handledTypes[type];

        // We couldn't find any reason to exclude the type, so include it.
        this._visibleTypes.push(handlerInfo);

        let key = JSON.stringify(handlerInfo.description);
        let otherHandlerInfo = visibleDescriptions.get(key);
        if (!otherHandlerInfo) {
          // This is the first type with this description that we encountered
          // while rebuilding the _visibleTypes array this time. Make sure the
          // flag is reset so we won't add the type to the description.
          handlerInfo.disambiguateDescription = false;
          visibleDescriptions.set(key, handlerInfo);
        } else {
          // There is at least another type with this description. Make sure we
          // add the type to the description on both HandlerInfoWrapper objects.
          handlerInfo.disambiguateDescription = true;
          otherHandlerInfo.disambiguateDescription = true;
        }
      }
    }

    _loadApplicationHandlers() {
      HandlerServiceHelpers.loadApplicationHandlers(this._handledTypes);
    }

    _initListEventHandlers() {
      this._list.addEventListener("select", event => {
        if (event.target != this._list) {
          return;
        }

        let handlerListItem =
          this._list.selectedItem &&
          HandlerListItem.forNode(this._list.selectedItem);
        if (this.selectedHandlerListItem == handlerListItem) {
          return;
        }

        if (this.selectedHandlerListItem) {
          this.selectedHandlerListItem.showActionsMenu = false;
        }
        this.selectedHandlerListItem = handlerListItem;
        if (handlerListItem) {
          this.rebuildActionsMenu();
          handlerListItem.showActionsMenu = true;
        }
      });
    }

    _loadInternalHandlers() {
      HandlerServiceHelpers.loadInternalHandlers(this._handledTypes);
    }

    async _rebuildView() {
      let lastSelectedType =
        this.selectedHandlerListItem &&
        this.selectedHandlerListItem.handlerInfoWrapper.type;
      this.selectedHandlerListItem = null;

      // Clear the list of entries.
      this._list.textContent = "";

      var visibleTypes = this._visibleTypes;

      let items = visibleTypes.map(
        visibleType => new HandlerListItem(visibleType)
      );
      let itemsFragment = document.createDocumentFragment();
      let lastSelectedItem;
      for (let item of items) {
        item.createNode(itemsFragment);
        if (item.handlerInfoWrapper.type == lastSelectedType) {
          lastSelectedItem = item;
        }
      }

      for (let item of items) {
        item.setupNode();
        this.rebuildActionsMenu(item.node, item.handlerInfoWrapper);
        item.refreshAction();
      }

      // If the user is filtering the list, then only show matching types.
      // If we filter, we need to first localize the fragment, to
      // be able to filter by localized values.
      if (this._filter.value) {
        await document.l10n.translateFragment(itemsFragment);

        this._filterView(itemsFragment);

        document.l10n.pauseObserving();
        this._list.appendChild(itemsFragment);
        document.l10n.resumeObserving();
      } else {
        // Otherwise we can just append the fragment and it'll
        // get localized via the Mutation Observer.
        this._list.appendChild(itemsFragment);
      }

      if (lastSelectedItem) {
        this._list.selectedItem = lastSelectedItem.node;
      }
    }

    /**
     * Sort the list when the user clicks on a column header.
     *
     * @param {CustomEvent} event
     */
    sort(event) {
      if (event.button != 0) {
        return;
      }
      var column = event.target;

      // If the user clicked on a new sort column, remove the direction indicator
      // from the old column.
      if (this._sortColumn && this._sortColumn != column) {
        this._sortColumn.removeAttribute("sortDirection");
      }

      this._sortColumn = column;

      // Set (or switch) the sort direction indicator.
      if (column.getAttribute("sortDirection") == "ascending") {
        column.setAttribute("sortDirection", "descending");
      } else {
        column.setAttribute("sortDirection", "ascending");
      }

      this._sortListView();
    }

    async _sortListView() {
      if (!this._sortColumn) {
        return;
      }
      let comp = new Services.intl.Collator(undefined, {
        usage: "sort",
      });

      await document.l10n.translateFragment(this._list);
      let items = Array.from(this._list.children);

      let textForNode;
      if (this._sortColumn.getAttribute("value") === "type") {
        textForNode = n => n.querySelector(".typeDescription").textContent;
      } else {
        textForNode = n =>
          n.querySelector(".actionsMenu").getAttribute("label");
      }

      let sortDir = this._sortColumn.getAttribute("sortDirection");
      let multiplier = sortDir == "descending" ? -1 : 1;
      items.sort(
        (a, b) => multiplier * comp.compare(textForNode(a), textForNode(b))
      );

      // Re-append items in the correct order:
      items.forEach(item => this._list.appendChild(item));
    }

    _filterView(frag = this._list) {
      const filterValue = this._filter.value.toLowerCase();
      for (let elem of frag.children) {
        const typeDescription =
          elem.querySelector(".typeDescription").textContent;
        const actionDescription = elem
          .querySelector(".actionDescription")
          .getAttribute("value");
        elem.hidden =
          !typeDescription.toLowerCase().includes(filterValue) &&
          !actionDescription.toLowerCase().includes(filterValue);
      }
    }

    /**
     * Creates the header item.
     *
     * @return {MozBoxItem}
     */
    _buildHeader() {
      const headerElement = /** @type {MozBoxItem} */ (
        document.createElement("moz-box-item")
      );
      headerElement.slot = "header";
      this.typeColumn = document.createElement("label");
      this.typeColumn.setAttribute("data-l10n-id", "applications-type-heading");
      headerElement.appendChild(this.typeColumn);

      this.actionColumn = document.createElement("label");
      this.actionColumn.slot = "actions";
      this.actionColumn.setAttribute(
        "data-l10n-id",
        "applications-action-heading"
      );
      headerElement.appendChild(this.actionColumn);

      return headerElement;
    }

    /**
     * Sorts the items alphabetically by their label.
     *
     * @param {Array<ApplicationFileHandlerItemActionsMenuOption>} unorderedItems
     * @returns {Array<ApplicationFileHandlerItemActionsMenuOption>}
     */
    _sortItems(unorderedItems) {
      let comp = new Services.intl.Collator(undefined, {
        usage: "sort",
      });
      const textForNode = item => item.getAttribute("label");
      let multiplier = 1;
      return unorderedItems.sort(
        (a, b) => multiplier * comp.compare(textForNode(a), textForNode(b))
      );
    }

    filter() {
      this._rebuildView();
    }

    focusFilterBox() {
      this._filter.focus();
      this._filter.select();
    }

    // Changes

    // Whether or not we are currently storing the action selected by the user.
    // We use this to suppress notification-triggered updates to the list when
    // we make changes that may spawn such updates.
    // XXXgijs: this was definitely necessary when we changed feed preferences
    // from within _storeAction and its calltree. Now, it may still be
    // necessary, to avoid calling _rebuildView. bug 1499350 has more details.
    _storingAction = false;

    onSelectAction(aActionItem) {
      this._storingAction = true;

      try {
        this._storeAction(aActionItem);
      } finally {
        this._storingAction = false;
      }
    }

    _storeAction(aActionItem) {
      var handlerInfo = this.selectedHandlerListItem.handlerInfoWrapper;

      let action = parseInt(aActionItem.getAttribute("action"));

      // Set the preferred application handler.
      // We leave the existing preferred app in the list when we set
      // the preferred action to something other than useHelperApp so that
      // legacy datastores that don't have the preferred app in the list
      // of possible apps still include the preferred app in the list of apps
      // the user can choose to handle the type.
      if (action == Ci.nsIHandlerInfo.useHelperApp) {
        handlerInfo.preferredApplicationHandler = aActionItem.handlerApp;
      }

      // Set the "always ask" flag.
      if (action == Ci.nsIHandlerInfo.alwaysAsk) {
        handlerInfo.alwaysAskBeforeHandling = true;
      } else {
        handlerInfo.alwaysAskBeforeHandling = false;
      }

      // Set the preferred action.
      handlerInfo.preferredAction = action;

      handlerInfo.store();

      // Update the action label and image to reflect the new preferred action.
      this.selectedHandlerListItem.refreshAction();
    }

    manageApp(aEvent) {
      // Don't let the normal "on select action" handler get this event,
      // as we handle it specially ourselves.
      aEvent.stopPropagation();

      var handlerInfo = this.selectedHandlerListItem.handlerInfoWrapper;

      let onComplete = () => {
        // Rebuild the actions menu so that we revert to the previous selection,
        // or "Always ask" if the previous default application has been removed
        this.rebuildActionsMenu();

        // update the richlistitem too. Will be visible when selecting another row
        this.selectedHandlerListItem.refreshAction();
      };

      gSubDialog.open(
        "chrome://browser/content/preferences/dialogs/applicationManager.xhtml",
        { features: "resizable=no", closingCallback: onComplete },
        handlerInfo
      );
    }

    async chooseApp(aEvent) {
      // Don't let the normal "on select action" handler get this event,
      // as we handle it specially ourselves.
      aEvent.stopPropagation();

      var handlerApp;
      let chooseAppCallback = aHandlerApp => {
        // Rebuild the actions menu whether the user picked an app or canceled.
        // If they picked an app, we want to add the app to the menu and select it.
        // If they canceled, we want to go back to their previous selection.
        this.rebuildActionsMenu();

        // If the user picked a new app from the menu, select it.
        if (aHandlerApp) {
          let typeItem = this._list.selectedItem;
          let actionsMenu = typeItem.querySelector(".actionsMenu");
          let menuItems = actionsMenu.menupopup.childNodes;
          for (let i = 0; i < menuItems.length; i++) {
            let menuItem = menuItems[i];
            if (
              menuItem.handlerApp &&
              menuItem.handlerApp.equals(aHandlerApp)
            ) {
              actionsMenu.selectedIndex = i;
              this.onSelectAction(menuItem);
              break;
            }
          }
        }
      };

      if (AppConstants.platform == "win") {
        var params = {};
        var handlerInfo = this.selectedHandlerListItem.handlerInfoWrapper;

        params.mimeInfo = handlerInfo.wrappedHandlerInfo;
        params.title = await document.l10n.formatValue(
          "applications-select-helper"
        );
        if ("id" in handlerInfo.description) {
          params.description = await document.l10n.formatValue(
            handlerInfo.description.id,
            handlerInfo.description.args
          );
        } else {
          params.description = handlerInfo.typeDescription.raw;
        }
        params.filename = null;
        params.handlerApp = null;

        let onAppSelected = () => {
          if (this.isValidHandlerApp(params.handlerApp)) {
            handlerApp = params.handlerApp;

            // Add the app to the type's list of possible handlers.
            handlerInfo.addPossibleApplicationHandler(handlerApp);
          }

          chooseAppCallback(handlerApp);
        };

        gSubDialog.open(
          "chrome://global/content/appPicker.xhtml",
          { closingCallback: onAppSelected },
          params
        );
      } else {
        let winTitle = await document.l10n.formatValue(
          "applications-select-helper"
        );
        let fp = Cc["@mozilla.org/filepicker;1"].createInstance(
          Ci.nsIFilePicker
        );
        let fpCallback = aResult => {
          if (
            aResult == Ci.nsIFilePicker.returnOK &&
            fp.file &&
            this._isValidHandlerExecutable(fp.file)
          ) {
            handlerApp = Cc[
              "@mozilla.org/uriloader/local-handler-app;1"
            ].createInstance(Ci.nsILocalHandlerApp);
            handlerApp.name = getFileDisplayName(fp.file);
            handlerApp.executable = fp.file;

            // Add the app to the type's list of possible handlers.
            let handler = this.selectedHandlerListItem.handlerInfoWrapper;
            handler.addPossibleApplicationHandler(handlerApp);

            chooseAppCallback(handlerApp);
          }
        };

        // Prompt the user to pick an app.  If they pick one, and it's a valid
        // selection, then add it to the list of possible handlers.
        fp.init(window.browsingContext, winTitle, Ci.nsIFilePicker.modeOpen);
        fp.appendFilters(Ci.nsIFilePicker.filterApps);
        fp.open(fpCallback);
      }
    }

    /**
     * Rebuild the actions menu for the selected entry.  Gets called by
     * the richlistitem constructor when an entry in the list gets selected.
     */
    rebuildActionsMenu(
      typeItem = this._list.selectedItem,
      handlerInfo = this.selectedHandlerListItem.handlerInfoWrapper
    ) {
      var menu = typeItem.querySelector(".actionsMenu");
      var menuPopup = menu.menupopup;

      // Clear out existing items.
      while (menuPopup.hasChildNodes()) {
        menuPopup.removeChild(menuPopup.lastChild);
      }

      let internalMenuItem;
      // Add the "Open in Firefox" option for optional internal handlers.
      if (
        handlerInfo instanceof InternalHandlerInfoWrapper &&
        !handlerInfo.preventInternalViewing
      ) {
        internalMenuItem = document.createXULElement("menuitem");
        internalMenuItem.setAttribute(
          "action",
          Ci.nsIHandlerInfo.handleInternally
        );
        internalMenuItem.className = "menuitem-iconic";
        document.l10n.setAttributes(
          internalMenuItem,
          "applications-open-inapp"
        );
        internalMenuItem.setAttribute(APP_ICON_ATTR_NAME, "handleInternally");
        menuPopup.appendChild(internalMenuItem);
      }

      var askMenuItem = document.createXULElement("menuitem");
      askMenuItem.setAttribute("action", Ci.nsIHandlerInfo.alwaysAsk);
      askMenuItem.className = "menuitem-iconic";
      document.l10n.setAttributes(askMenuItem, "applications-always-ask");
      askMenuItem.setAttribute(APP_ICON_ATTR_NAME, "ask");
      menuPopup.appendChild(askMenuItem);

      // Create a menu item for saving to disk.
      // Note: this option isn't available to protocol types, since we don't know
      // what it means to save a URL having a certain scheme to disk.
      if (handlerInfo.wrappedHandlerInfo instanceof Ci.nsIMIMEInfo) {
        var saveMenuItem = document.createXULElement("menuitem");
        saveMenuItem.setAttribute("action", Ci.nsIHandlerInfo.saveToDisk);
        document.l10n.setAttributes(saveMenuItem, "applications-action-save");
        saveMenuItem.setAttribute(APP_ICON_ATTR_NAME, "save");
        saveMenuItem.className = "menuitem-iconic";
        menuPopup.appendChild(saveMenuItem);
      }

      // Add a separator to distinguish these items from the helper app items
      // that follow them.
      let menuseparator = document.createXULElement("menuseparator");
      menuPopup.appendChild(menuseparator);

      // Create a menu item for the OS default application, if any.
      if (handlerInfo.hasDefaultHandler) {
        var defaultMenuItem = document.createXULElement("menuitem");
        defaultMenuItem.setAttribute(
          "action",
          Ci.nsIHandlerInfo.useSystemDefault
        );
        // If an internal option is available, don't show the application
        // name for the OS default to prevent two options from appearing
        // that may both say "Firefox".
        if (internalMenuItem) {
          document.l10n.setAttributes(
            defaultMenuItem,
            "applications-use-os-default"
          );
          defaultMenuItem.setAttribute("image", ICON_URL_APP);
        } else {
          document.l10n.setAttributes(
            defaultMenuItem,
            "applications-use-app-default",
            {
              "app-name": handlerInfo.defaultDescription,
            }
          );
          let image = handlerInfo.iconURLForSystemDefault;
          if (image) {
            defaultMenuItem.setAttribute("image", image);
          }
        }

        menuPopup.appendChild(defaultMenuItem);
      }

      // Create menu items for possible handlers.
      let preferredApp = handlerInfo.preferredApplicationHandler;
      var possibleAppMenuItems = [];
      for (let possibleApp of handlerInfo.possibleApplicationHandlers.enumerate()) {
        if (!this.isValidHandlerApp(possibleApp)) {
          continue;
        }

        let menuItem = document.createXULElement("menuitem");
        menuItem.setAttribute("action", Ci.nsIHandlerInfo.useHelperApp);
        let label;
        if (possibleApp instanceof Ci.nsILocalHandlerApp) {
          label = getFileDisplayName(possibleApp.executable);
        } else {
          label = possibleApp.name;
        }
        document.l10n.setAttributes(menuItem, "applications-use-app", {
          "app-name": label,
        });
        let image = getIconURLForHandlerApp(possibleApp);
        if (image) {
          menuItem.setAttribute("image", image);
        }

        // Attach the handler app object to the menu item so we can use it
        // to make changes to the datastore when the user selects the item.
        menuItem.handlerApp = possibleApp;

        menuPopup.appendChild(menuItem);
        possibleAppMenuItems.push(menuItem);
      }
      // Add gio handlers
      if (gGIOService) {
        var gioApps = gGIOService.getAppsForURIScheme(handlerInfo.type);
        let possibleHandlers = handlerInfo.possibleApplicationHandlers;
        for (let handler of gioApps.enumerate(Ci.nsIHandlerApp)) {
          // OS handler share the same name, it's most likely the same app, skipping...
          if (handler.name == handlerInfo.defaultDescription) {
            continue;
          }
          // Check if the handler is already in possibleHandlers
          let appAlreadyInHandlers = false;
          for (let i = possibleHandlers.length - 1; i >= 0; --i) {
            let app = possibleHandlers.queryElementAt(i, Ci.nsIHandlerApp);
            // nsGIOMimeApp::Equals is able to compare with nsILocalHandlerApp
            if (handler.equals(app)) {
              appAlreadyInHandlers = true;
              break;
            }
          }
          if (!appAlreadyInHandlers) {
            let menuItem = document.createXULElement("menuitem");
            menuItem.setAttribute("action", Ci.nsIHandlerInfo.useHelperApp);
            document.l10n.setAttributes(menuItem, "applications-use-app", {
              "app-name": handler.name,
            });

            let image = getIconURLForHandlerApp(handler);
            if (image) {
              menuItem.setAttribute("image", image);
            }

            // Attach the handler app object to the menu item so we can use it
            // to make changes to the datastore when the user selects the item.
            menuItem.handlerApp = handler;

            menuPopup.appendChild(menuItem);
            possibleAppMenuItems.push(menuItem);
          }
        }
      }

      // Create a menu item for selecting a local application.
      let canOpenWithOtherApp = true;
      if (AppConstants.platform == "win") {
        // On Windows, selecting an application to open another application
        // would be meaningless so we special case executables.
        let executableType = Cc["@mozilla.org/mime;1"]
          .getService(Ci.nsIMIMEService)
          .getTypeFromExtension("exe");
        canOpenWithOtherApp = handlerInfo.type != executableType;
      }
      if (canOpenWithOtherApp) {
        let menuItem = document.createXULElement("menuitem");
        menuItem.className = "choose-app-item";
        menuItem.addEventListener("command", function (e) {
          AppFileHandler.chooseApp(e);
        });
        document.l10n.setAttributes(menuItem, "applications-use-other");
        menuPopup.appendChild(menuItem);
      }

      // Create a menu item for managing applications.
      if (possibleAppMenuItems.length) {
        let menuItem = document.createXULElement("menuseparator");
        menuPopup.appendChild(menuItem);
        menuItem = document.createXULElement("menuitem");
        menuItem.className = "manage-app-item";
        menuItem.addEventListener("command", function (e) {
          AppFileHandler.manageApp(e);
        });
        document.l10n.setAttributes(menuItem, "applications-manage-app");
        menuPopup.appendChild(menuItem);
      }

      // Select the item corresponding to the preferred action.  If the always
      // ask flag is set, it overrides the preferred action.  Otherwise we pick
      // the item identified by the preferred action (when the preferred action
      // is to use a helper app, we have to pick the specific helper app item).
      if (handlerInfo.alwaysAskBeforeHandling) {
        menu.selectedItem = askMenuItem;
      } else {
        // The nsHandlerInfoAction enumeration values in nsIHandlerInfo identify
        // the actions the application can take with content of various types.
        // But since we've stopped support for plugins, there's no value
        // identifying the "use plugin" action, so we use this constant instead.
        const kActionUsePlugin = 5;

        switch (handlerInfo.preferredAction) {
          case Ci.nsIHandlerInfo.handleInternally:
            if (internalMenuItem) {
              menu.selectedItem = internalMenuItem;
            } else {
              console.error("No menu item defined to set!");
            }
            break;
          case Ci.nsIHandlerInfo.useSystemDefault:
            // We might not have a default item if we're not aware of an
            // OS-default handler for this type:
            menu.selectedItem = defaultMenuItem || askMenuItem;
            break;
          case Ci.nsIHandlerInfo.useHelperApp:
            if (preferredApp) {
              let preferredItem = possibleAppMenuItems.find(v =>
                v.handlerApp.equals(preferredApp)
              );
              if (preferredItem) {
                menu.selectedItem = preferredItem;
              } else {
                // This shouldn't happen, but let's make sure we end up with a
                // selected item:
                let possible = possibleAppMenuItems
                  .map(v => v.handlerApp && v.handlerApp.name)
                  .join(", ");
                console.error(
                  new Error(
                    `Preferred handler for ${handlerInfo.type} not in list of possible handlers!? (List: ${possible})`
                  )
                );
                menu.selectedItem = askMenuItem;
              }
            }
            break;
          case kActionUsePlugin:
            // We no longer support plugins, select "ask" instead:
            menu.selectedItem = askMenuItem;
            break;
          case Ci.nsIHandlerInfo.saveToDisk:
            menu.selectedItem = saveMenuItem;
            break;
        }
      }
    }

    /**
     * Whether or not the given handler app is valid.
     *
     * @param aHandlerApp {nsIHandlerApp} the handler app in question
     * @returns {boolean} whether or not it's valid
     */
    isValidHandlerApp(aHandlerApp) {
      if (!aHandlerApp) {
        return false;
      }

      if (aHandlerApp instanceof Ci.nsILocalHandlerApp) {
        return this._isValidHandlerExecutable(aHandlerApp.executable);
      }

      if (aHandlerApp instanceof Ci.nsIWebHandlerApp) {
        return aHandlerApp.uriTemplate;
      }

      if (aHandlerApp instanceof Ci.nsIGIOMimeApp) {
        return aHandlerApp.command;
      }
      if (aHandlerApp instanceof Ci.nsIGIOHandlerApp) {
        return aHandlerApp.id;
      }

      return false;
    }

    _isValidHandlerExecutable(aExecutable) {
      let leafName;
      if (AppConstants.platform == "win") {
        leafName = `${AppConstants.MOZ_APP_NAME}.exe`;
      } else if (AppConstants.platform == "macosx") {
        leafName = AppConstants.MOZ_MACBUNDLE_NAME;
      } else {
        leafName = `${AppConstants.MOZ_APP_NAME}-bin`;
      }
      return (
        aExecutable &&
        aExecutable.exists() &&
        aExecutable.isExecutable() &&
        // XXXben - we need to compare this with the running instance executable
        //          just don't know how to do that via script...
        // XXXmano TBD: can probably add this to nsIShellService
        aExecutable.leafName != leafName
      );
    }
  })();
})();
