/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * New tabs from a command bar, for those who chose it in Settings: the address
 * bar comes to the middle of the window, and what is chosen there opens in a
 * new tab. command-bar.css places it, and UrlbarInput looks for the attribute.
 */

const MODE_PREF = "hilal.newtab.mode";
const ATTRIBUTE = "hilal-command-bar";
const CLOSING_EVENTS = ["blur", "keydown", "mousedown"];

/** The command bar of one browser window. */
class CommandBar {
  #win;

  constructor(win) {
    this.#win = win;
    for (const id of ["cmd_newNavigatorTab", "cmd_newNavigatorTabNoEvent"]) {
      win.document.getElementById(id).addEventListener("command", this, true);
    }
  }

  handleEvent(event) {
    const { document, gURLBar } = this.#win;
    switch (event.type) {
      case "command":
        if (this.#isWanted) {
          event.stopPropagation();
          this.#open();
        }
        break;
      case "keydown":
        if (event.key == "Escape") {
          event.preventDefault();
          event.stopPropagation();
          this.#close();
        }
        break;
      case "mousedown":
        // Next to the bar, the mouse reaches its backdrop.
        if (event.target == gURLBar) {
          this.#close();
        }
        break;
      case "blur":
        // The field stays the active element while another window is in front.
        if (
          !gURLBar.contains(document.activeElement) &&
          !gURLBar.contains(event.relatedTarget)
        ) {
          this.#close();
        }
        break;
    }
  }

  get #isWanted() {
    const { document, toolbar } = this.#win;
    return (
      Services.prefs.getStringPref(MODE_PREF) == "commandbar" &&
      toolbar.visible &&
      !document.documentElement.matches("[customizing], [inDOMFullscreen]")
    );
  }

  #open() {
    const { gURLBar } = this.#win;
    gURLBar.setAttribute(ATTRIBUTE, "");
    gURLBar.search("");
    for (const type of CLOSING_EVENTS) {
      gURLBar.addEventListener(type, this, true);
    }
  }

  #close() {
    const { gBrowser, gURLBar } = this.#win;
    for (const type of CLOSING_EVENTS) {
      gURLBar.removeEventListener(type, this, true);
    }
    gURLBar.removeAttribute(ATTRIBUTE);
    gURLBar.handleRevert();
    if (gURLBar.focused) {
      gBrowser.selectedBrowser.focus();
    }
  }
}

export const HilalCommandBar = {
  initWindow(win) {
    new CommandBar(win);
  },
};
