/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalAutomaticBoosts } from "moz-src:///browser/components/hilal/boosts/HilalAutomaticBoosts.sys.mjs";
import { GENERIC_FONTS } from "moz-src:///browser/components/hilal/boosts/HilalBoostLook.sys.mjs";
import { HilalBoostPages } from "moz-src:///browser/components/hilal/boosts/HilalBoostPages.sys.mjs";
import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  askToDelete: "moz-src:///browser/components/hilal/HilalPrompts.sys.mjs",
  BrowserUtils: "resource://gre/modules/BrowserUtils.sys.mjs",
  DevToolsShim: "chrome://devtools-startup/content/DevToolsShim.sys.mjs",
  HilalBoostFiles:
    "moz-src:///browser/components/hilal/boosts/HilalBoostFiles.sys.mjs",
  HilalBoostShare:
    "moz-src:///browser/components/hilal/boosts/HilalBoostShare.sys.mjs",
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  require: "resource://devtools/shared/loader/Loader.sys.mjs",
});

const { prefs } = Services;

const AUTHOR_PREF = "hilal.share.display-name";

const EVENTS = [
  "change",
  "click",
  "command",
  "focusin",
  "focusout",
  "input",
  "keydown",
  "mousedown",
  "mouseout",
  "mouseover",
  "pointerdown",
  "toggle",
];

// The editors, by the browsers whose pages they lie on
const editors = new WeakMap();

const percent = new Intl.NumberFormat(undefined, { style: "percent" });

// Some sliders show the opposite of their value: a tint without saturation is
// not vivid.
const isOpposite = field => field.classList.contains("opposite");

function showValue(field, value) {
  if (field.localName == "moz-toggle") {
    field.pressed = value;
  } else if (field.type == "radio") {
    field.checked = field.value == value;
  } else {
    field.value = isOpposite(field) ? 1 - value : value;
  }
}

function readValue(field) {
  if (field.localName == "moz-toggle") {
    return field.pressed;
  }
  if (field.type != "range") {
    return field.value;
  }
  return isOpposite(field) ? 1 - field.valueAsNumber : field.valueAsNumber;
}

// Calls back for every move of a pointer until it goes up.
function follow({ pointerId }, element, callback) {
  element.setPointerCapture(pointerId);
  element.addEventListener("pointermove", callback);
  element.addEventListener(
    "lostpointercapture",
    () => element.removeEventListener("pointermove", callback),
    { once: true }
  );
}

/**
 * A card on a page, in which the user changes a Boost of its site. What they
 * change is stored at once, and the page shows it. The markup is in
 * popups.inc.xhtml.
 */
class BoostEditor {
  QueryInterface = ChromeUtils.generateQI([
    "nsIObserver",
    "nsISupportsWeakReference",
  ]);

  #browser;
  #win;
  #domain;
  #card;
  // The Boost, or the values of a new one that is not stored yet
  #id;
  #draft = null;
  #code = null;

  constructor(browser, id) {
    this.#browser = browser;
    this.#win = browser.documentGlobal;
    this.#domain = this.#page.domain;
    this.#id = id;
  }

  async open() {
    const { document } = this.#win;
    const template = document.getElementById("hilal-boost-editor");
    this.#card = document.importNode(template.content, true).firstElementChild;
    this.#get(".site").textContent = this.#domain.replace(/^www\./, "");
    if (!this.#id) {
      const values =
        HilalAutomaticBoosts.get(this.#domain, this.#win) ??
        HilalBoosts.DEFAULTS;
      const number = HilalBoosts.list(this.#domain).length + 1;
      const boostName = await document.l10n.formatValue(
        "hilal-boost-new-name",
        { number }
      );
      this.#draft = { ...values, boostName };
    } else if (HilalBoosts.active(this.#domain)?.id != this.#id) {
      HilalBoosts.activate(this.#domain, this.#id);
    }
    await Promise.all([
      document.l10n.translateFragment(this.#card),
      this.#addFonts(),
    ]);
    this.update();
    if (editors.get(this.#browser) != this) {
      return;
    }

    for (const type of EVENTS) {
      this.#card.addEventListener(type, this);
    }
    Services.obs.addObserver(this, HilalBoosts.TOPIC, true);
    this.#browser.closest(".browserStack").append(this.#card);
    this.#show();
    this.#card.focus();
  }

  async close() {
    if (editors.get(this.#browser) != this) {
      return;
    }
    editors.delete(this.#browser);
    const card = this.#card;
    if (!card.isConnected) {
      // open() is not done yet, and stops.
      return;
    }
    Services.obs.removeObserver(this, HilalBoosts.TOPIC);
    this.#page?.stopPicking();
    this.#page?.preview();
    if (card.contains(this.#win.document.activeElement)) {
      this.#browser.focus();
    }
    card.toggleAttribute("closing", true);
    await Promise.allSettled(
      card.getAnimations().map(({ finished }) => finished)
    );
    this.#code?.destroy();
    card.remove();
  }

  /** Closes the card when the tab has left the site. */
  update() {
    if (!HilalBoosts.enabled || this.#page?.domain != this.#domain) {
      this.close();
    }
  }

  observe(_subject, _topic, domain) {
    if (!domain) {
      this.update();
    } else if (domain == this.#domain) {
      if (this.#boost) {
        this.#show();
      } else {
        this.close();
      }
    }
  }

  get #page() {
    return HilalBoostPages.actorOf(this.#browser);
  }

  get #boost() {
    return this.#id ? HilalBoosts.get(this.#domain, this.#id) : this.#draft;
  }

  #get(selector) {
    return this.#card.querySelector(selector);
  }

  #change(values) {
    if (this.#id) {
      HilalBoosts.change(this.#domain, this.#id, values);
    } else {
      Object.assign(this.#draft, values);
      this.#id = HilalBoosts.add(this.#domain, this.#draft);
      this.#show();
    }
  }

  #show() {
    const boost = this.#boost;
    this.#showFont(boost.fontFamily);
    for (const field of this.#card.querySelectorAll("[name]")) {
      showValue(field, boost[field.getAttribute("name")]);
    }
    this.#get("output").value = percent.format(boost.sizeOverride);
    this.#showPicked("zapSelectors", boost.zapSelectors);
    this.#showPicked("focusSelectors", boost.focusSelectors);
    if (this.#code && this.#code.getText() != boost.customCSS) {
      this.#code.setText(boost.customCSS);
    }

    const { style } = this.#get(".wheel");
    style.setProperty("--hue", boost.dotAngleDeg);
    style.setProperty(
      "--light-hue",
      boost.dotAngleDeg + boost.secondaryDotAngleDegDelta
    );
    style.setProperty("--vividness", 1 - boost.saturation);
    this.#get(".wheel").inert = boost.autoTheme;
    this.#get("[name=tintBrowser]").disabled = boost.autoTheme;
    this.#get("[value=share]").disabled = !this.#id;
  }

  // Fonts

  async #addFonts() {
    const enumerator = Cc["@mozilla.org/gfx/fontenumerator;1"].getService(
      Ci.nsIFontEnumerator
    );
    const names = await enumerator.EnumerateAllFontsAsync();
    const installed = names.filter(name => !GENERIC_FONTS.includes(name));
    this.#get("select").append(
      ...installed.map(name => new this.#win.Option(name))
    );
  }

  #showFont(name) {
    const select = this.#get("select");
    if (![...select.options].some(({ value }) => value == name)) {
      // The Boost comes from another computer.
      select.append(new this.#win.Option(name));
    }
    select.style.fontFamily = name;
  }

  // The wheel shows the tint: its hue as an angle, and how vivid it is as the
  // distance from the center.
  #turnWheel(event) {
    const wheel = this.#get(".wheel");
    const isLight = event.target.className == "light";
    const turn = ({ clientX, clientY }) => {
      const { left, top, width } = wheel.getBoundingClientRect();
      const x = clientX - left - width / 2;
      const y = clientY - top - width / 2;
      const angle = Math.round((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
      const { dotAngleDeg } = this.#boost;
      const values = isLight
        ? { secondaryDotAngleDegDelta: (angle - dotAngleDeg + 360) % 360 }
        : {
            dotAngleDeg: angle,
            saturation: 1 - Math.min(Math.hypot(x, y) / (width * 0.4), 1),
          };
      this.#change({ ...values, enableColorBoost: true });
    };
    turn(event);
    follow(event, wheel, turn);
    const field = isLight ? "secondaryDotAngleDegDelta" : "dotAngleDeg";
    this.#get(`[name=${field}]`).focus({ focusVisible: false });
  }

  #move(event) {
    const { offsetLeft, offsetTop, style } = this.#card;
    follow(event, this.#get("header"), ({ clientX, clientY }) => {
      style.setProperty("--x", `${offsetLeft + clientX - event.clientX}px`);
      style.setProperty("--y", `${offsetTop + clientY - event.clientY}px`);
    });
  }

  #shuffle() {
    const { random } = Math;
    const fonts = [...this.#get("select").options];
    this.#change({
      enableColorBoost: true,
      autoTheme: false,
      dotAngleDeg: Math.floor(random() * 360),
      secondaryDotAngleDegDelta: Math.floor(random() * 360),
      saturation: random(),
      brightness: random(),
      contrast: random(),
      smartInvert: random() < 0.5,
      fontFamily: fonts[Math.floor(random() * fonts.length)].value,
    });
  }

  // Elements of the page

  #showPicked(name, selectors) {
    const { document } = this.#win;
    const list = this.#get(`[data-name=${name}] > .picked`);
    const shown = Array.from(list.children, button => button.textContent);
    if (JSON.stringify(shown) == JSON.stringify(selectors)) {
      return;
    }
    const buttons = selectors.map(selector => {
      const button = document.createElement("button");
      button.type = "button";
      button.value = "unpick";
      button.className = "tonal";
      button.textContent = selector;
      document.l10n.setAttributes(button, "hilal-boost-unpick");
      return button;
    });
    list.replaceChildren(...buttons);
  }

  // Shows on the page what a button in one of these lists stands for.
  #previewPicked(button) {
    const selector = button.textContent;
    const { zapSelectors } = this.#boost;
    this.#page?.preview(
      { zapSelectors: zapSelectors.filter(other => other != selector) },
      selector
    );
  }

  #unpick(button) {
    const { name } = button.closest("fieldset").dataset;
    const selector = button.textContent;
    this.#change({
      [name]: this.#boost[name].filter(other => other != selector),
    });
    this.#page?.preview();
  }

  // While the button is pressed, the user can point at elements of the page.
  async #pick(button) {
    if (button.ariaPressed == "true") {
      this.#page?.stopPicking();
      return;
    }
    const { name } = button.closest("fieldset")?.dataset ?? {};
    const isZap = name == "zapSelectors";
    const isFocus = name == "focusSelectors";
    const others = [...this.#card.querySelectorAll("[value=pick]")].filter(
      it => it != button
    );
    button.ariaPressed = true;
    others.forEach(other => (other.disabled = true));

    if (isFocus) {
      // What the page does not show cannot be picked.
      this.#page?.preview({ focusSelectors: [] });
    }
    this.#browser.focus();
    let selector;
    do {
      selector = await this.#page?.pick({ canBeMany: !isFocus, vanish: isZap });
      if (selector && name) {
        this.#change({ [name]: [...this.#boost[name], selector] });
      } else if (selector) {
        this.#code.codeMirror.replaceSelection(selector);
        this.#code.focus();
      }
      // Zapping goes on until the user has enough.
    } while (selector && isZap);
    this.#page?.preview();

    button.ariaPressed = false;
    others.forEach(other => (other.disabled = false));
    if (this.#win.document.activeElement == this.#browser) {
      button.focus({ focusVisible: false });
    }
  }

  // The style sheet

  async #showCode() {
    this.#card.dataset.view = "code";
    if (this.#get(".code iframe")) {
      return;
    }
    const Editor = lazy.require(
      "resource://devtools/client/shared/sourceeditor/editor.js"
    );
    const code = new Editor({
      mode: Editor.modes.css,
      lineNumbers: true,
      lineWrapping: true,
      value: this.#boost.customCSS,
    });
    await code.appendTo(this.#get(".code > div"));
    this.#code = code;
    code.on("change", () => this.#change({ customCSS: code.getText() }));

    const win = code.container.contentWindow;
    const darkScheme = win.matchMedia("(prefers-color-scheme: dark)");
    const paint = () => {
      win.document.documentElement.className = darkScheme.matches
        ? "theme-dark"
        : "theme-light";
    };
    darkScheme.addEventListener("change", paint);
    paint();
    code.focus();
  }

  // Sharing

  #showShare() {
    this.#card.dataset.view = "share";
    this.#get(".share input").value = prefs.getStringPref(AUTHOR_PREF);
    // Links from private windows should not say more than the user wants.
    this.#get(".share moz-toggle").pressed =
      !lazy.PrivateBrowsingUtils.isWindowPrivate(this.#win);
    lazy.HilalBoostShare.draw(this.#page.manager, this.#get("canvas"));
  }

  async #copyLink(button) {
    const { gBrowser } = this.#win;
    const boost = this.#boost;
    const author = this.#get(".share input").value.trim();
    const preview =
      this.#get(".share moz-toggle").pressed &&
      this.#get("canvas").toDataURL("image/jpeg", 0.85);
    const icon = gBrowser.getIcon(gBrowser.getTabForBrowser(this.#browser));
    button.disabled = true;
    try {
      const link = await lazy.HilalBoostShare.upload(this.#domain, boost, {
        author,
        icon,
        preview,
      });
      lazy.BrowserUtils.copyLink(link, boost.boostName);
      prefs.setStringPref(AUTHOR_PREF, author);
      this.#hint(button, "hilal-boost-link-copied");
    } catch (error) {
      this.#hint(button, "hilal-boost-share-failed", error);
    }
    button.disabled = false;
  }

  // The menu

  #openMenu(button) {
    const menu = this.#get("menupopup");
    for (const action of ["reset", "export", "delete"]) {
      menu.querySelector(`[value=${action}]`).disabled = !this.#id;
    }
    menu.openPopup(button, "bottomright topright");
  }

  async #import() {
    try {
      const values = await lazy.HilalBoostFiles.load(this.#win);
      if (values) {
        this.#id = HilalBoosts.add(this.#domain, values);
        this.#show();
      }
    } catch (error) {
      this.#hint(this.#get("[value=menu]"), "hilal-boost-import-failed", error);
    }
  }

  async #delete() {
    const isSure = await lazy.askToDelete(
      this.#win,
      { id: "hilal-boost-delete-title" },
      {
        id: "hilal-boost-delete-question",
        args: { name: this.#boost.boostName },
      },
      { id: "hilal-boost-delete-button" }
    );
    if (isSure) {
      HilalBoosts.remove(this.#domain, this.#id);
    }
  }

  #hint(button, message, error = null) {
    if (error) {
      console.error(error);
    }
    this.#win.ConfirmationHint.show(button, message, {
      hideCheckmark: !!error,
    });
  }

  // Input

  // Ends what the user does right now.
  #leave() {
    if (this.#get("[aria-pressed=true]")) {
      this.#page?.stopPicking();
    } else {
      this.#act(this.#card.dataset.view ? "back" : "close");
    }
  }

  handleEvent(event) {
    if (editors.get(this.#browser) != this) {
      // The card is fading out.
      return;
    }
    const { type, target } = event;
    const isPicked = target.localName == "button" && target.value == "unpick";
    switch (type) {
      case "input":
      case "toggle":
        this.#input(target);
        break;
      case "change":
        // The name can have been left empty.
        this.#show();
        break;
      case "click":
        if (target.localName == "button") {
          this.#act(target.value, target);
        }
        break;
      case "command":
        this.#act(target.value);
        break;
      case "focusin":
      case "mouseover":
        if (isPicked) {
          this.#previewPicked(target);
        }
        break;
      case "focusout":
      case "mouseout":
        if (isPicked) {
          this.#page?.preview();
        }
        break;
      case "keydown":
        if (event.key == "Escape") {
          this.#leave();
        }
        break;
      case "mousedown":
        if (target.closest(".wheel")) {
          // Else the card takes the focus from the field.
          event.preventDefault();
        }
        break;
      case "pointerdown":
        if (target.closest(".wheel")) {
          this.#turnWheel(event);
        } else if (
          target.closest("header") &&
          !target.closest("button, input, menupopup")
        ) {
          this.#move(event);
        }
        break;
    }
  }

  #input(field) {
    const name = field.getAttribute("name");
    const value = readValue(field);
    if (!name || (name == "boostName" && !value.trim())) {
      return;
    }
    const values = { [name]: value };
    // Whoever plays with the colors wants to see them.
    if (field.closest(".colors") && name != "enableColorBoost") {
      values.enableColorBoost = true;
    }
    this.#change(values);
  }

  #act(action, button) {
    const { gBrowser } = this.#win;
    switch (action) {
      case "back":
        delete this.#card.dataset.view;
        break;
      case "close":
        this.close();
        break;
      case "shuffle":
        this.#shuffle();
        break;
      case "menu":
        this.#openMenu(button);
        break;
      case "reset":
        this.#change({
          ...HilalBoosts.DEFAULTS,
          boostName: this.#boost.boostName,
        });
        break;
      case "import":
        this.#import();
        break;
      case "export":
        lazy.HilalBoostFiles.save(this.#win, this.#boost);
        break;
      case "delete":
        this.#delete();
        break;
      case "pick":
        this.#pick(button);
        break;
      case "unpick":
        this.#unpick(button);
        break;
      case "code":
        this.#showCode();
        break;
      case "inspect":
        lazy.DevToolsShim.showToolboxForTab(
          gBrowser.getTabForBrowser(this.#browser),
          {
            toolId: "inspector",
          }
        );
        break;
      case "share":
        this.#showShare();
        break;
      case "copy":
        this.#copyLink(button);
        break;
    }
  }
}

export const HilalBoostEditor = {
  /**
   * @param {Window} win The browser window whose page the card lies on.
   * @param {?string} id The Boost to change, null for a new one.
   */
  async open({ gBrowser }, id = null) {
    const browser = gBrowser.selectedBrowser;
    editors.get(browser)?.close();
    const editor = new BoostEditor(browser, id);
    editors.set(browser, editor);
    await editor.open();
  },

  // Another page or another tab is showing.
  update({ gBrowser }) {
    editors.get(gBrowser.selectedBrowser)?.update();
  },
};
