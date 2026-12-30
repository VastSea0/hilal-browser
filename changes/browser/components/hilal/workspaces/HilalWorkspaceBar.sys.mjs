/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The workspaces in a browser window: their row in the sidebar, their name
 * above the tabs, their menus and their commands. The markup is in the folder
 * window.
 */

import { HilalShapes } from "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs";
import { HilalWorkspaceDialog } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaceDialog.sys.mjs";
import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  CustomizableUI:
    "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
});

const TAB_TYPE = "application/x-moz-tabbrowser-tab";
const WORKSPACE_TYPE = "application/x-hilal-workspace";

// How far two fingers have to swipe across the sidebar, in pixels, and after
// how many milliseconds without an event the swipe is over.
const SWIPE_DISTANCE = 90;
const SWIPE_PAUSE = 200;

/** All of this for one browser window. */
class WorkspaceBar {
  #win;
  #row;
  #contextMenu;
  #menuButton;
  #buttons = [];
  #shown;
  #swipe = { time: 0, distance: 0, isDone: false };

  constructor(win) {
    const { document } = win;
    this.#win = win;
    this.#row = document.getElementById("hilal-workspaces");
    this.#contextMenu = document.getElementById("hilal-workspace-context-menu");
    // The user may have taken it out of the toolbar.
    this.#menuButton = lazy.CustomizableUI.getWidget(
      "hilal-workspaces-button"
    ).forWindow(win).node;

    for (const type of [
      "contextmenu",
      "dragleave",
      "dragover",
      "dragstart",
      "drop",
    ]) {
      this.#row.addEventListener(type, this);
    }
    document
      .getElementById("hilal-tabs-heading")
      .addEventListener("contextmenu", this);
    const menu = document.getElementById("hilal-workspaces-menu");
    for (const element of [
      document.getElementById("hilalWorkspaceCommandSet"),
      document.getElementById("hilalWorkspaceKeyset"),
      this.#row,
      menu,
      this.#contextMenu,
      this.#menuButton,
    ]) {
      element.addEventListener("command", this);
    }
    menu.addEventListener("popupshowing", this);
    this.#menuButton.addEventListener("popupshowing", this);
    document
      .getElementById("sidebar-container")
      .addEventListener("wheel", this);
    Services.obs.addObserver(this, HilalWorkspaces.TOPIC);
    this.#update();
  }

  destroy() {
    Services.obs.removeObserver(this, HilalWorkspaces.TOPIC);
  }

  observe(subject) {
    if (!subject || subject == this.#win) {
      this.#update();
    }
  }

  get #workspaces() {
    return this.#win.gHilalWorkspaces;
  }

  #update() {
    const { document } = this.#win;
    const { list } = HilalWorkspaces;
    const { active } = this.#workspaces;

    const ids = list.map(({ id }) => id);
    if (ids.join() != this.#buttons.map(button => button.value).join()) {
      this.#buttons = ids.map(
        id =>
          this.#buttons.find(button => button.value == id) ??
          this.#createButton(id)
      );
      this.#row.replaceChildren(...this.#buttons, this.#row.lastElementChild);
    }
    this.#buttons.forEach((button, i) => {
      const { emoji, name } = list[i];
      button.style.cssText = HilalShapes.toStyle(list[i]);
      button.setAttribute("label", emoji);
      button.setAttribute("tooltiptext", name);
      button.ariaLabel = name;
      button.ariaCurrent = list[i] == active;
    });

    const label = document.getElementById("hilal-tabs-label");
    if (HilalWorkspaces.enabled) {
      label.removeAttribute("data-l10n-id");
      label.textContent = active.name;
    } else {
      document.l10n.setAttributes(label, "urlbar-search-mode-tabs");
    }
    this.#menuButton.setAttribute("label", `${active.emoji} ${active.name}`);
    for (const command of document.querySelectorAll(
      "#hilalWorkspaceCommandSet > command, #hilalWorkspaceKeyset"
    )) {
      command.toggleAttribute("disabled", !HilalWorkspaces.enabled);
    }

    if (this.#shown && this.#shown != active.id) {
      this.#slide(ids.indexOf(active.id) - ids.indexOf(this.#shown));
    }
    this.#shown = active.id;
  }

  #createButton(id) {
    const button = this.#win.document.createXULElement("toolbarbutton");
    button.className = "hilal-workspace-emoji";
    button.value = id;
    return button;
  }

  // The other workspace's tabs come in from its side.
  #slide(direction) {
    const { document, gBrowser, gReduceMotion } = this.#win;
    if (gReduceMotion) {
      return;
    }
    const start = Math.sign(direction) * (document.dir == "rtl" ? -28 : 28);
    for (const element of [
      gBrowser.tabContainer,
      document.getElementById("hilal-tabs-label"),
    ]) {
      element.animate([{ translate: `${start}px`, opacity: 0 }, {}], {
        duration: 360,
        easing: "cubic-bezier(0.38, 1.21, 0.22, 1)",
      });
    }
  }

  handleEvent(event) {
    switch (event.type) {
      case "command":
        this.#command(event.target);
        break;
      case "contextmenu":
        this.#openContextMenu(event);
        break;
      case "popupshowing":
        this.#fillMenu(event.target);
        break;
      case "wheel":
        this.#swipeOver(event);
        break;
      default:
        this.#drag(event);
    }
  }

  #command({ id, value }) {
    const { list } = HilalWorkspaces;
    const workspace = this.#contextMenu.value;
    const index = list.findIndex(w => w.id == workspace);
    switch (id) {
      case "Hilal:NewWorkspace":
        HilalWorkspaceDialog.show(this.#win);
        break;
      case "Hilal:EditWorkspace":
        HilalWorkspaceDialog.show(this.#win, {
          id: this.#workspaces.active.id,
        });
        break;
      case "Hilal:PreviousWorkspace":
        this.#workspaces.step(-1);
        break;
      case "Hilal:NextWorkspace":
        this.#workspaces.step(1);
        break;
      case "hilal-context-move-tab":
      case "hilal-context-copy-tab":
        this.#workspaces.moveTab(this.#win.gBrowser.selectedTab, workspace, {
          copy: id == "hilal-context-copy-tab",
        });
        break;
      case "hilal-context-move-up":
        HilalWorkspaces.move(workspace, index - 1);
        break;
      case "hilal-context-move-down":
        HilalWorkspaces.move(workspace, index + 1);
        break;
      case "hilal-context-edit":
        HilalWorkspaceDialog.show(this.#win, { id: workspace });
        break;
      case "hilal-context-delete":
        HilalWorkspaceDialog.confirmDelete(this.#win, workspace);
        break;
      default: {
        // A button, an item of the menu, or a key such as key_hilalWorkspace1.
        const { id: chosen } =
          list.find(w => w.id == value) ?? list[id.at(-1) - 1] ?? {};
        if (chosen) {
          this.#workspaces.switchTo(chosen);
        }
      }
    }
  }

  #openContextMenu(event) {
    // The sidebar would show its own menu.
    event.preventDefault();
    event.stopPropagation();
    const id =
      event.target.id == "hilal-tabs-label"
        ? this.#workspaces.active.id
        : event.target.closest(".hilal-workspace-emoji")?.value;
    if (!id || !HilalWorkspaces.enabled) {
      return;
    }
    const { document, gBrowser } = this.#win;
    const { list } = HilalWorkspaces;
    const disable = (item, disabled) =>
      document
        .getElementById(`hilal-context-${item}`)
        .toggleAttribute("disabled", disabled);
    disable("move-tab", this.#workspaces.of(gBrowser.selectedTab).id == id);
    disable("move-up", id == list[0].id);
    disable("move-down", id == list.at(-1).id);
    disable("delete", list.length == 1);
    this.#contextMenu.value = id;
    this.#contextMenu.openPopupAtScreen(
      event.screenX,
      event.screenY,
      true,
      event
    );
  }

  #fillMenu(popup) {
    popup.querySelectorAll("[type=radio]").forEach(item => item.remove());
    for (const workspace of HilalWorkspaces.enabled
      ? HilalWorkspaces.list
      : []) {
      const item = popup.ownerDocument.createXULElement("menuitem");
      item.setAttribute("type", "radio");
      item.setAttribute("label", `${workspace.emoji} ${workspace.name}`);
      item.value = workspace.id;
      item.toggleAttribute("checked", workspace == this.#workspaces.active);
      popup.append(item);
    }
  }

  // Tabs and tab groups can be dropped on a workspace, and the workspaces can
  // be put in another order.
  #drag(event) {
    const { dataTransfer, target, type } = event;
    const button = target.closest(".hilal-workspace-emoji");
    if (type == "dragstart" && button) {
      dataTransfer.setData(WORKSPACE_TYPE, button.value);
      dataTransfer.effectAllowed = "move";
      return;
    }
    this.#buttons.forEach(b =>
      b.toggleAttribute("dragover", b == button && type == "dragover")
    );
    const dragged = [TAB_TYPE, WORKSPACE_TYPE].find(t =>
      dataTransfer.types.includes(t)
    );
    if (!button || !dragged || type == "dragleave") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (type == "dragover") {
      dataTransfer.dropEffect = "move";
    } else if (dragged == WORKSPACE_TYPE) {
      const index = this.#buttons.indexOf(button);
      HilalWorkspaces.move(dataTransfer.getData(WORKSPACE_TYPE), index);
    } else {
      const elements = Array.from(
        { length: dataTransfer.mozItemCount },
        (_, i) => dataTransfer.mozGetDataAt(TAB_TYPE, i)
      );
      // They may come from another window. Its tab strip has to see the end of
      // the drag before the tabs go away.
      const win = elements[0].documentGlobal;
      const { value } = button;
      win.addEventListener(
        "dragend",
        () => this.#moveDropped(elements, win, value),
        {
          once: true,
        }
      );
    }
  }

  async #moveDropped(elements, { gBrowser, gHilalWorkspaces }, id) {
    for (const element of elements) {
      if (gBrowser.isTabGroupLabel(element)) {
        await gHilalWorkspaces.moveGroup(element.group, id);
      } else {
        for (const tab of element.tabs ?? [element]) {
          await gHilalWorkspaces.moveTab(tab, id);
        }
      }
    }
  }

  // After a swipe, the trackpad goes on sending events for a while. They must
  // not switch once more.
  // Many wheel events make one swipe, and one swipe switches once.
  #swipeOver(event) {
    if (
      Math.abs(event.deltaX) <= Math.abs(event.deltaY) ||
      !HilalWorkspaces.enabled
    ) {
      return;
    }
    event.preventDefault();
    if (event.timeStamp - this.#swipe.time > SWIPE_PAUSE) {
      this.#swipe = { distance: 0, isDone: false };
    }
    const swipe = this.#swipe;
    swipe.time = event.timeStamp;
    swipe.distance += event.deltaX;
    if (Math.abs(swipe.distance) > SWIPE_DISTANCE && !swipe.isDone) {
      swipe.isDone = true;
      const isRTL = this.#win.document.dir == "rtl";
      this.#workspaces.step(swipe.distance > 0 == isRTL ? -1 : 1);
    }
  }
}

const bars = new Map();

export const HilalWorkspaceBar = {
  initWindow(win) {
    if (win.gHilalWorkspaces) {
      bars.set(win, new WorkspaceBar(win));
    }
  },

  uninitWindow(win) {
    bars.get(win)?.destroy();
    bars.delete(win);
  },
};
