/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The panel of the toolbar's colors button. Its markup is in
 * panel-views.inc.xhtml. Fields with the name of a pref change that pref.
 */

import { HilalAutomaticBoosts } from "moz-src:///browser/components/hilal/boosts/HilalAutomaticBoosts.sys.mjs";
import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { HilalSwatches } from "moz-src:///browser/components/hilal/HilalSwatches.sys.mjs";
import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  CustomizableUI: "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
  PanelMultiView: "moz-src:///browser/components/customizableui/PanelMultiView.sys.mjs",
});

const { prefs } = Services;

const VIEW_ID = "PanelUI-hilal-colors";
const GRADIENT_PREF = "hilal.glass.gradient";

class ColorsPanel {
  #win;
  #view;
  #accent;

  constructor(win, view) {
    this.#win = win;
    this.#view = view;
    this.#accent = new HilalSwatches(this.#get("accent"), "accent");
    // Else Tab stops at every swatch, and not once for all of them.
    for (const field of view.querySelectorAll("input, moz-toggle")) {
      field.dataset.capturesFocus = true;
    }
    view.addEventListener("input", this);
    view.addEventListener("toggle", this);
  }

  handleEvent({ target }) {
    if (this.#get("accent").contains(target)) {
      this.#setAccent(this.#accent.value);
    } else if (target == this.#get("this-site")) {
      HilalAutomaticBoosts.setExcluded(this.#site, !target.pressed);
    } else {
      this.#save(target);
    }
    this.#showPageAccent();
  }

  #get(name) {
    return this.#view.querySelector(`#hilal-colors-${name}`);
  }

  get #site() {
    const { currentURI } = this.#win.gBrowser;
    return /^https?$/.test(currentURI.scheme) ? currentURI.host.replace(/^www\./, "") : null;
  }

  fill() {
    this.#accent.value = HilalColors.normalize(HilalTheme.accentOf(this.#win));
    for (const field of this.#view.querySelectorAll("[name^='hilal.']")) {
      const { name } = field;
      switch (prefs.getPrefType(name)) {
        case prefs.PREF_BOOL:
          field.pressed = prefs.getBoolPref(name);
          break;
        case prefs.PREF_INT:
          field.value = prefs.getIntPref(name);
          break;
        default:
          field.checked = field.value == prefs.getStringPref(name);
      }
    }
    const site = this.#site;
    const thisSite = this.#get("this-site");
    thisSite.hidden = !site;
    if (site) {
      thisSite.pressed = !HilalAutomaticBoosts.isExcluded(site);
      this.#win.document.l10n.setArgs(thisSite, { host: site });
    }
    this.#showPageAccent();
  }

  #save({ name, value, pressed }) {
    switch (prefs.getPrefType(name)) {
      case prefs.PREF_BOOL:
        prefs.setBoolPref(name, pressed);
        break;
      case prefs.PREF_INT:
        prefs.setIntPref(name, value);
        break;
      default:
        prefs.setStringPref(name, value);
    }
  }

  #setAccent(color) {
    HilalTheme.setAccent(this.#win, color);
    // The other gradients would hide it.
    if (!["none", "workspace"].includes(prefs.getStringPref(GRADIENT_PREF))) {
      prefs.setStringPref(GRADIENT_PREF, "workspace");
      this.fill();
    }
  }

  #showPageAccent() {
    const color = HilalTheme.pageAccentOf(this.#win);
    const note = this.#get("page-accent");
    note.hidden = !color;
    note.style.setProperty("--hilal-swatch", color);
  }
}

export const HilalColorsPanel = {
  initWindow(win) {
    const button = lazy.CustomizableUI.getWidget("hilal-colors-button").forWindow(win).node;
    const open = event => win.PanelUI.showSubView(VIEW_ID, button, event);
    button.addEventListener("command", open);
    button.addEventListener("keypress", open);

    const view = lazy.PanelMultiView.getViewNode(win.document, VIEW_ID);
    let panel;
    view.addEventListener("ViewShowing", () => {
      panel ??= new ColorsPanel(win, view);
      panel.fill();
    });
  },
};
