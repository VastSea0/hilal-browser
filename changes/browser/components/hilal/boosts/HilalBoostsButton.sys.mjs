/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The Boosts button in the address bar. Its panel, in panel-views.inc.xhtml,
 * lists the Boosts of the site that is open.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  CustomizableUI: "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
  gHilalBoostsManager: "moz-src:///browser/components/hilal/boosts/HilalBoostsManager.sys.mjs",
  PanelMultiView: "moz-src:///browser/components/customizableui/PanelMultiView.sys.mjs",
});

const VIEW_ID = "PanelUI-hilal-boosts";
const ENABLED_PREF = "hilal.boosts.enabled";

const buttons = new WeakMap();

class BoostsButton {
  #win;
  #button;
  #view;

  constructor(win) {
    const { document } = win;
    this.#win = win;
    this.#button = document.getElementById("hilal-boosts-button");
    this.#view = lazy.PanelMultiView.getViewNode(document, VIEW_ID);

    this.#button.addEventListener("command", event => this.#open(event));
    this.#view.addEventListener("ViewShowing", () => this.#fill());
    this.#view.addEventListener("toggle", ({ target }) => this.#toggle(target));
    this.#view.addEventListener("click", ({ target }) => this.#click(target));
  }

  get #domain() {
    return this.#win.gBrowser.currentURI.host;
  }

  // Only the Boosts that change something
  get #boosts() {
    const boosts = lazy.gHilalBoostsManager.loadBoostsFromStore(this.#domain) ?? [];
    return boosts.filter(({ boostEntry }) => boostEntry.boostData.changeWasMade);
  }

  update() {
    const { currentURI } = this.#win.gBrowser;
    const canBoost =
      Services.prefs.getBoolPref(ENABLED_PREF) && /^https?$/.test(currentURI.scheme);
    this.#button.hidden = !canBoost;
    this.#button.toggleAttribute(
      "active",
      canBoost && !!lazy.gHilalBoostsManager.getActiveBoostId(currentURI.host)
    );
  }

  #open(event) {
    if (this.#boosts.length) {
      this.#win.PanelUI.showSubView(VIEW_ID, this.#button, event);
    } else {
      this.#create();
    }
  }

  #fill() {
    const { document } = this.#win;
    const activeId = lazy.gHilalBoostsManager.getActiveBoostId(this.#domain);
    const rows = this.#boosts.map(({ id, boostEntry: { boostData } }) => {
      const color = document.createElement("span");
      if (boostData.enableColorBoost) {
        color.style.background = `hsl(${boostData.dotAngleDeg}deg 75% 58%)`;
      }
      const toggle = document.createElement("moz-toggle");
      toggle.inputLayout = "inline-end";
      toggle.label = boostData.boostName;
      toggle.pressed = id == activeId;
      toggle.value = id;
      if (boostData.nightOnly) {
        toggle.dataset.l10nAttrs = "description";
        document.l10n.setAttributes(toggle, "hilal-boosts-only-dark");
      }
      const edit = document.createElement("button");
      edit.value = id;
      document.l10n.setAttributes(edit, "hilal-boosts-edit");
      return [color, toggle, edit];
    });
    this.#view.querySelector("#hilal-boosts-list").replaceChildren(...rows.flat());
    document.l10n.setAttributes(this.#view.querySelector("legend"), "hilal-boosts-of-site", {
      site: this.#domain.replace(/^www\./, ""),
    });
  }

  // A site has one Boost at a time.
  #toggle({ value }) {
    lazy.gHilalBoostsManager.toggleBoostActiveForDomain(this.#domain, value);
    const activeId = lazy.gHilalBoostsManager.getActiveBoostId(this.#domain);
    for (const toggle of this.#view.querySelectorAll("moz-toggle")) {
      toggle.pressed = toggle.value == activeId;
    }
  }

  #click(target) {
    if (target.localName != "button") {
      return;
    }
    lazy.CustomizableUI.hidePanelForNode(target);
    if (target.value) {
      this.#edit(lazy.gHilalBoostsManager.loadBoostFromStore(this.#domain, target.value));
    } else {
      this.#create();
    }
  }

  #create() {
    this.#edit(lazy.gHilalBoostsManager.createNewBoost(this.#domain));
  }

  #edit(boost) {
    lazy.gHilalBoostsManager.openBoostWindow(this.#win, boost, this.#win.gBrowser.currentURI);
  }
}

export const HilalBoostsButton = {
  init() {
    Services.obs.addObserver(this, "hilal-boosts-update");
    Services.prefs.addObserver(ENABLED_PREF, this);
  },

  observe() {
    lazy.BrowserWindowTracker.orderedWindows.forEach(this.update);
  },

  initWindow(win) {
    buttons.set(win, new BoostsButton(win));
    this.update(win);
  },

  update(win) {
    buttons.get(win)?.update();
  },

  /**
   * Shows a short message below the address bar.
   *
   * @param {Window} win A browser window.
   * @param {string} messageId A string in hilal-boosts.ftl.
   */
  showMessage(win, messageId) {
    win.ConfirmationHint.show(win.gURLBar, messageId, { hideCheckmark: true });
  },
};
