/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * "Customize Toolbar". Firefox's CustomizeMode drags the buttons and
 * CustomizableUI stores where they are. On top of that, this lets the user add,
 * move and remove them with clicks and keys, pick a ready-made toolbar, arrange
 * the sidebar and the window, and cancel all of it. The markup is in
 * window/toolbar-editor.inc.xhtml.
 */

import { HilalPrefFields } from "moz-src:///browser/components/hilal/HilalPrefFields.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  CustomizableUI:
    "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
});

const { prefs } = Services;

const NAV_BAR = "nav-bar";
const IN_SIDEBAR_PREF = "hilal.toolbar.inSidebar";
const VERTICAL_TABS_PREF = "sidebar.verticalTabs";
const SIDE_PREF = "sidebar.position_start";
const TITLE_BAR_PREF = "browser.tabs.inTitlebar";
/** The prefs of the fields that have a name of their own */
const OTHER_PREFS = [
  VERTICAL_TABS_PREF,
  IN_SIDEBAR_PREF,
  SIDE_PREF,
  TITLE_BAR_PREF,
  "sidebar.main.tools",
];

/** The address bar and what stays next to it */
const ADDRESS_BAR = [
  "vertical-spacer",
  "hilal-workspaces-button",
  "urlbar-container",
];
/** Buttons that show up when they have something to say */
const OCCASIONAL = [
  "downloads-button",
  "fxa-toolbar-menu-button",
  "reset-pbm-toolbar-button",
];
const PRESETS = {
  default: [
    "sidebar-button",
    "back-button",
    "forward-button",
    "stop-reload-button",
    "spring",
    ...ADDRESS_BAR,
    "spring",
    "hilal-colors-button",
    ...OCCASIONAL,
  ],
  minimal: [
    "back-button",
    "forward-button",
    "stop-reload-button",
    "spring",
    ...ADDRESS_BAR,
    "spring",
    ...OCCASIONAL,
  ],
  classic: [
    "back-button",
    "forward-button",
    "stop-reload-button",
    "home-button",
    ...ADDRESS_BAR,
    "bookmarks-menu-button",
    "history-panelmenu",
    ...OCCASIONAL,
  ],
  full: [
    "sidebar-button",
    "back-button",
    "forward-button",
    "stop-reload-button",
    "home-button",
    "spring",
    ...ADDRESS_BAR,
    "spring",
    "zoom-controls",
    "screenshot-button",
    "find-button",
    "print-button",
    "bookmarks-menu-button",
    "history-panelmenu",
    "hilal-colors-button",
    ...OCCASIONAL,
  ],
};

/** Those that do not count as a choice: they are always there, or never seen. */
const FIXED = ["unified-extensions-button", "vertical-spacer"];

const isSpring = id => id.includes("spring");
const isExtension = id => lazy.CustomizableUI.isWebExtensionWidget(id);

// Adds springs around the address bar, or takes all of them away.
function placeSprings(ids, isCentered) {
  const others = ids.filter(id => !isSpring(id));
  if (isCentered) {
    const start = others.findIndex(id => ADDRESS_BAR.includes(id));
    others.splice(start, 0, "spring");
    others.splice(others.indexOf("urlbar-container") + 1, 0, "spring");
  }
  return others;
}

/** The editor of one browser window */
export class HilalToolbarEditor {
  #win;
  #box;
  /** What Cancel and Undo go back to */
  #atStart;
  #beforeReset;
  /** The button in a toolbar that is under the pointer */
  #hovered;

  constructor(win) {
    this.#win = win;
    this.#box = win.document.getElementById("customization-container");
    this.#addPresets();
    const { gNavToolbox } = win;
    for (const type of [
      "customizationready",
      "customizationchange",
      "customizationending",
    ]) {
      gNavToolbox.addEventListener(type, this);
    }
    for (const type of ["click", "input", "toggle"]) {
      this.#box.addEventListener(type, this);
    }
    for (const part of [this.#box, gNavToolbox]) {
      for (const type of ["keydown", "mouseover", "mousedown", "dragstart"]) {
        part.addEventListener(type, this);
      }
    }
  }

  handleEvent(event) {
    if (event.type == "customizationready") {
      this.#beforeReset = null;
      this.#atStart = this.#save();
      this.#listTools();
      this.#show();
      this.#showItems();
      return;
    }
    if (!this.#atStart) {
      return;
    }
    switch (event.type) {
      case "customizationchange":
        this.#show();
        break;
      case "customizationending":
        this.#atStart = null;
        this.#hover(null);
        break;
      case "click":
        this.#click(event);
        break;
      case "input":
      case "toggle":
        this.#change(event.target);
        break;
      case "keydown":
        this.#press(event);
        break;
      case "mouseover":
        this.#hover(event.target);
        break;
      case "mousedown":
        if (event.target != this.#get("remove")) {
          this.#hover(null);
        }
        break;
      case "dragstart":
        // It can be dropped among the buttons that are not in use.
        this.#showItems();
        break;
    }
  }

  #get(name) {
    return this.#win.document.getElementById(`hilal-editor-${name}`);
  }

  // Everything that can be changed here

  get #prefs() {
    const names = [...HilalPrefFields.in(this.#box)].map(({ name }) => name);
    return new Set([...names, ...OTHER_PREFS]);
  }

  get #hasMenuBar() {
    const menuBar = this.#win.document.getElementById("toolbar-menubar");
    return !menuBar.hasAttribute("autohide");
  }

  #save() {
    const { CustomizableUI } = lazy;
    return {
      hasMenuBar: this.#hasMenuBar,
      prefs: [...this.#prefs].map(name => [
        name,
        prefs.prefHasUserValue(name) ? HilalPrefFields.read(name) : null,
      ]),
      placements: CustomizableUI.areas.map(area => [
        area,
        CustomizableUI.getWidgetIdsInArea(area),
      ]),
    };
  }

  #restore({ hasMenuBar, prefs: values, placements }) {
    for (const [name, value] of values) {
      if (value === null) {
        prefs.clearUserPref(name);
      } else {
        HilalPrefFields.write(name, value);
      }
    }
    this.#setMenuBar(hasMenuBar);
    for (const [area, ids] of placements) {
      this.#place(area, ids);
    }
    this.#show();
  }

  // Gives an area these buttons, in this order.
  #place(area, ids) {
    const { CustomizableUI } = lazy;
    CustomizableUI.beginBatchUpdate();
    try {
      for (const id of CustomizableUI.getWidgetIdsInArea(area)) {
        if (ids.includes(id) || !CustomizableUI.isWidgetRemovable(id)) {
          continue;
        }
        if (isExtension(id)) {
          CustomizableUI.addWidgetToArea(id, CustomizableUI.AREA_ADDONS);
        } else {
          CustomizableUI.removeWidgetFromArea(id);
        }
      }
      ids.forEach((id, position) =>
        CustomizableUI.addWidgetToArea(id, area, position)
      );
    } finally {
      CustomizableUI.endBatchUpdate();
    }
  }

  #setMenuBar(isShown) {
    if (this.#hasMenuBar != isShown) {
      this.#win.CustomizableUI.setToolbarVisibility("toolbar-menubar", isShown);
    }
  }

  async #reset() {
    this.#beforeReset = this.#save();
    for (const name of this.#prefs) {
      prefs.clearUserPref(name);
    }
    this.#setMenuBar(false);
    await this.#win.gCustomizeMode.reset();
    this.#show();
  }

  // The fields

  get #toolbar() {
    return lazy.CustomizableUI.getWidgetIdsInArea(NAV_BAR);
  }

  get #preset() {
    const format = ids =>
      ids
        .filter(id => !FIXED.includes(id) && !isExtension(id))
        .map(id => (isSpring(id) ? "spring" : id))
        .join();
    const current = format(this.#toolbar);
    return Object.keys(PRESETS).find(name => format(PRESETS[name]) == current);
  }

  #addPresets() {
    const { document } = this.#win;
    for (const [name, ids] of Object.entries(PRESETS)) {
      const card = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "hilal-editor-preset";
      input.value = name;
      // A drawing of the toolbar: dots, and a line for the address bar
      const sketch = document.createElement("span");
      sketch.className = "hilal-editor-sketch";
      for (const id of ids) {
        if (
          ![...FIXED, ...OCCASIONAL, "hilal-workspaces-button"].includes(id)
        ) {
          const part = document.createElement("span");
          part.className =
            (id == "urlbar-container" && "address") ||
            (isSpring(id) && "spring") ||
            "button";
          sketch.append(part);
        }
      }
      const label = document.createElement("span");
      document.l10n.setAttributes(label, `hilal-editor-preset-${name}`);
      card.append(input, sketch, label);
      this.#get("presets").append(card);
    }
  }

  #addToggle(parent, value, icon) {
    const toggle = this.#win.document.createElement("moz-toggle");
    toggle.setAttribute("value", value);
    toggle.inputLayout = "inline-end";
    toggle.iconSrc = icon;
    parent.append(toggle);
    return toggle;
  }

  #listTools() {
    const { document, gUnifiedExtensions, SidebarController } = this.#win;
    const tools = this.#get("tools");
    const extensions = this.#get("extensions");
    for (const toggle of this.#box.querySelectorAll("moz-toggle[value]")) {
      toggle.remove();
    }
    for (const tool of SidebarController.getTools()) {
      if (!tool.hidden) {
        const toggle = this.#addToggle(tools, tool.commandID, tool.iconUrl);
        toggle.pressed = !tool.disabled;
        toggle.dataset.l10nAttrs = "label";
        document.l10n.setAttributes(toggle, tool.l10nId);
      }
    }
    for (const policy of gUnifiedExtensions.getActivePolicies()) {
      const widget = gUnifiedExtensions.browserActionFor(policy)?.widget;
      if (widget) {
        const icon = policy.extension.getPreferredIcon(32);
        this.#addToggle(extensions, widget.id, icon).label = policy.name;
      }
    }
    extensions.hidden = !extensions.querySelector("moz-toggle");
  }

  #show() {
    const { document } = this.#win;
    const check = (name, value) => {
      for (const field of this.#box.querySelectorAll(`[name="${name}"]`)) {
        field.checked = field.value == value;
      }
    };
    HilalPrefFields.show(this.#box);

    const ids = this.#toolbar;
    const { inTitlebar } = Services.appinfo;
    const hasVerticalTabs = prefs.getBoolPref(VERTICAL_TABS_PREF);
    check(
      "hilal-editor-window",
      (!hasVerticalTabs && "horizontal") ||
        (prefs.getBoolPref(IN_SIDEBAR_PREF) ? "sidebar" : "vertical")
    );
    check("hilal-editor-preset", this.#preset);
    check("hilal-editor-address", ids.some(isSpring) ? "centered" : "wide");
    check(
      "hilal-editor-side",
      prefs.getBoolPref(SIDE_PREF) != this.#win.RTL_UI ? "left" : "right"
    );
    for (const toggle of this.#get("extensions").querySelectorAll(
      "moz-toggle"
    )) {
      toggle.pressed = ids.includes(toggle.value);
    }
    const menuBar = this.#get("menu-bar");
    menuBar.pressed = this.#hasMenuBar;
    menuBar.hidden = !document.getElementById("toolbar-menubar").isConnected;
    const titleBar = this.#get("title-bar");
    titleBar.pressed = !inTitlebar;

    this.#get("undo").hidden = !this.#beforeReset;
  }

  #showItems() {
    this.#box.querySelector("[value=items]").checked = true;
  }

  #change(field) {
    const { SidebarController, RTL_UI } = this.#win;
    const { id, name, value, pressed } = field;
    if (name?.includes(".")) {
      HilalPrefFields.save(field);
    } else if (name == "hilal-editor-window") {
      prefs.setBoolPref(IN_SIDEBAR_PREF, value == "sidebar");
      prefs.setBoolPref(VERTICAL_TABS_PREF, value != "horizontal");
    } else if (name == "hilal-editor-preset") {
      this.#place(NAV_BAR, [
        ...PRESETS[value],
        ...this.#toolbar.filter(isExtension),
      ]);
    } else if (name == "hilal-editor-address") {
      const isCentered = value == "centered";
      this.#place(NAV_BAR, placeSprings(this.#toolbar, isCentered));
    } else if (name == "hilal-editor-side") {
      prefs.setBoolPref(SIDE_PREF, (value == "left") != RTL_UI);
    } else if (field.closest("#hilal-editor-tools")) {
      SidebarController.toggleTool(value);
    } else if (field.closest("#hilal-editor-extensions")) {
      this.#win.gUnifiedExtensions.pinToToolbar(value, pressed);
    } else if (id == "hilal-editor-menu-bar") {
      this.#setMenuBar(pressed);
    } else if (id == "hilal-editor-title-bar") {
      prefs.setIntPref(TITLE_BAR_PREF, pressed ? 0 : 1);
    }
    this.#show();
  }

  // Clicks and keys

  #click({ target }) {
    const { gCustomizeMode } = this.#win;
    switch (target.id) {
      case "hilal-editor-undo":
        this.#restore(this.#beforeReset);
        this.#beforeReset = null;
        this.#show();
        break;
      case "hilal-editor-reset":
        this.#reset();
        break;
      case "hilal-editor-cancel":
        this.#restore(this.#atStart);
        gCustomizeMode.exit();
        break;
      case "hilal-editor-done":
        gCustomizeMode.exit();
        break;
      case "hilal-editor-remove":
        this.#remove(this.#hovered);
        this.#hover(null);
        break;
      default: {
        const item = target.closest("#customization-palette > *");
        if (item) {
          this.#add(item);
        }
      }
    }
  }

  #press(event) {
    const item = event.target;
    if (item.localName != "toolbarpaletteitem") {
      return;
    }
    const isInPalette = item.getAttribute("place") == "palette";
    switch (event.key) {
      case "Enter":
      case " ":
        if (isInPalette) {
          this.#add(item);
        }
        break;
      case "Delete":
      case "Backspace":
        this.#remove(item);
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "ArrowRight":
      case "ArrowDown": {
        const isBack =
          event.key == "ArrowUp" ||
          event.key == (this.#win.RTL_UI ? "ArrowRight" : "ArrowLeft");
        const next = this.#neighbor(item, isBack);
        if (event.altKey && !isInPalette) {
          this.#move(item, next, isBack);
        } else {
          next?.focus();
        }
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  #neighbor(item, isBack) {
    let next = item;
    do {
      next = isBack ? next.previousElementSibling : next.nextElementSibling;
    } while (next && !next.checkVisibility());
    return next;
  }

  #wrapperOf(id) {
    return this.#win.document.getElementById(`wrapper-${id}`);
  }

  #say(l10nId, item) {
    this.#win.A11yUtils.announce({ id: l10nId, args: { item: item.title } });
  }

  // The keyboard stays where it was when a button leaves its place.
  #focusAfter(item) {
    if (this.#win.document.activeElement != item) {
      return () => {};
    }
    const next = this.#neighbor(item, false) ?? this.#neighbor(item, true);
    return () => next?.focus();
  }

  async #add(item) {
    const { gCustomizeMode, gReduceMotion } = this.#win;
    const { id } = item.firstElementChild;
    const focusNext = this.#focusAfter(item);
    this.#say("hilal-editor-added", item);
    await gCustomizeMode.addToToolbar(item);
    focusNext();
    if (!gReduceMotion) {
      this.#wrapperOf(id)?.animate(
        { opacity: [0, 1], scale: [0.6, 1] },
        { duration: 250, easing: "cubic-bezier(0.2, 0, 0, 1)" }
      );
    }
  }

  async #remove(item) {
    if (item.getAttribute("removable") != "true") {
      return;
    }
    const { id } = item.firstElementChild;
    const focusNext = this.#focusAfter(item);
    this.#say("hilal-editor-removed", item);
    if (isExtension(id)) {
      this.#win.gUnifiedExtensions.pinToToolbar(id, false);
    } else if (item.getAttribute("place") != "palette") {
      await this.#win.gCustomizeMode.removeFromArea(item, "hilal-editor");
    }
    focusNext();
  }

  #move(item, next, isBack) {
    const { id } = item.firstElementChild;
    const place = lazy.CustomizableUI.getPlacementOfWidget(
      next?.firstElementChild.id
    );
    if (place && item.getAttribute("removable") == "true") {
      const position = isBack ? place.position : place.position + 1;
      lazy.CustomizableUI.moveWidgetWithinArea(id, position);
      this.#say("hilal-editor-moved", item);
      this.#wrapperOf(id).focus();
    }
  }

  // Shows the button that removes what is under the pointer.
  #hover(target) {
    const button = this.#get("remove");
    if (target == button) {
      return;
    }
    const item = target?.closest(
      "toolbarpaletteitem[removable=true]:not([place=palette])"
    );
    if (item != this.#hovered) {
      this.#hovered?.style.removeProperty("anchor-name");
      item?.style.setProperty("anchor-name", "--hilal-editor-hovered");
      this.#hovered = item;
      button.togglePopover(!!item);
    }
  }
}
