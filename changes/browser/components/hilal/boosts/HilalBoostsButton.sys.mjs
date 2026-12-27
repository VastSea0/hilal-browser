/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalBoostEditor } from "moz-src:///browser/components/hilal/boosts/HilalBoostEditor.sys.mjs";
import { HilalBoostPages } from "moz-src:///browser/components/hilal/boosts/HilalBoostPages.sys.mjs";
import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  CustomizableUI:
    "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
  PanelMultiView:
    "moz-src:///browser/components/customizableui/PanelMultiView.sys.mjs",
});

const VIEW_ID = "PanelUI-hilal-boosts";

const buttons = new WeakMap();

/** The button and its panel in one browser window. */
class BoostsButton {
  #win;
  #button;
  #view;
  // The site that is open, null if it cannot have a Boost
  #domain = null;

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

  update() {
    const page = HilalBoostPages.actorOf(this.#win.gBrowser.selectedBrowser);
    const domain = (HilalBoosts.enabled && page?.domain) || null;
    if (domain != this.#domain) {
      this.#domain = domain;
      lazy.CustomizableUI.hidePanelForNode(this.#view);
    }
    this.#button.hidden = !domain;
    this.#button.toggleAttribute("active", !!HilalBoosts.active(domain));
  }

  async #open(event) {
    await HilalBoosts.ready;
    if (HilalBoosts.list(this.#domain).length) {
      this.#win.PanelUI.showSubView(VIEW_ID, this.#button, event);
    } else if (this.#domain) {
      HilalBoostEditor.open(this.#win);
    }
  }

  #fill() {
    const { document } = this.#win;
    const active = HilalBoosts.active(this.#domain);
    const rows = HilalBoosts.list(this.#domain).map(boost => {
      const color = document.createElement("span");
      if (boost.enableColorBoost) {
        color.style.background = `hsl(${boost.dotAngleDeg}deg 75% 58%)`;
      }
      const toggle = document.createElement("moz-toggle");
      toggle.inputLayout = "inline-end";
      toggle.label = boost.boostName;
      toggle.pressed = boost.id == active?.id;
      toggle.value = boost.id;
      if (boost.nightOnly) {
        toggle.dataset.l10nAttrs = "description";
        document.l10n.setAttributes(toggle, "hilal-boosts-only-dark");
      }
      const edit = document.createElement("button");
      edit.value = boost.id;
      document.l10n.setAttributes(edit, "hilal-boosts-edit");
      return [color, toggle, edit];
    });
    this.#view
      .querySelector("#hilal-boosts-list")
      .replaceChildren(...rows.flat());
    document.l10n.setAttributes(
      this.#view.querySelector("legend"),
      "hilal-boosts-of-site",
      {
        site: this.#domain.replace(/^www\./, ""),
      }
    );
  }

  // A site has one Boost at a time.
  #toggle({ value, pressed }) {
    HilalBoosts.activate(this.#domain, pressed ? value : null);
    for (const toggle of this.#view.querySelectorAll("moz-toggle")) {
      toggle.pressed = pressed && toggle.value == value;
    }
  }

  #click({ localName, value }) {
    if (localName == "button") {
      lazy.CustomizableUI.hidePanelForNode(this.#view);
      HilalBoostEditor.open(this.#win, value || null);
    }
  }
}

/**
 * The Boosts button in the address bar. Its panel, in panel-views.inc.xhtml,
 * lists the Boosts of the site that is open.
 */
export const HilalBoostsButton = {
  init() {
    Services.obs.addObserver(this, HilalBoosts.TOPIC);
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
};
