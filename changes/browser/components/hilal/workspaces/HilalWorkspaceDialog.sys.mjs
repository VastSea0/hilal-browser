/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The dialog that makes and changes workspaces. Its markup is in
 * popups.inc.xhtml. The emoji, the color and the shape are radio buttons, so
 * the form's data is the workspace's look.
 */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { askToDelete } from "moz-src:///browser/components/hilal/HilalPrompts.sys.mjs";
import { HilalSwatches } from "moz-src:///browser/components/hilal/HilalSwatches.sys.mjs";
import { HilalShapes } from "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs";
import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";
import { HilalWorkspaceTabs } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaceTabs.sys.mjs";

const EMOJIS = [
  "\u{1F5C2}\u{FE0F} \u{1F3E0} \u{1F4BC} \u{1F3A8} \u{1F4DA} \u{1F6E0}\u{FE0F} \u{1F3B5} \u{1F310}",
  "\u{1F4A1} \u{1F52C} \u{1F3AE} \u{1F4DD} \u{1F3AF} \u{1F680} \u{1F319} \u{2615} \u{1F34E} \u{1F30D}",
  "\u{1F512} \u{26A1} \u{1F525} \u{2744}\u{FE0F} \u{1F33F} \u{1F431} \u{1F436} \u{1F98A} \u{1F981}",
  "\u{1F427} \u{1F984} \u{1F308} \u{2B50} \u{1F31F} \u{1F48E} \u{1F381} \u{1F380} \u{1F3C6} \u{1F947}",
  "\u{1F396}\u{FE0F} \u{1F3C5} \u{1F6A9} \u{1F4CC} \u{1F4CE} \u{1F4D0} \u{1F527} \u{1F528} \u{2699}\u{FE0F}",
  "\u{1F48A} \u{1F9EA} \u{1F9EC} \u{1F9EE} \u{1F600} \u{1F60E} \u{1F973} \u{1F916} \u{1F47B} \u{1F47E}",
  "\u{1F4AA} \u{1F9E0} \u{2764}\u{FE0F} \u{1F9E1} \u{1F49A} \u{1F499} \u{1F49C} \u{1F5A4} \u{1F91D} \u{1F44B}",
  "\u{1F468}\u{200D}\u{1F4BB} \u{1F469}\u{200D}\u{1F4BB} \u{1F469}\u{200D}\u{1F3A8}",
  "\u{1F9D1}\u{200D}\u{1F52C} \u{1F9D1}\u{200D}\u{1F373} \u{1F3E2} \u{1F3EB} \u{1F3E5} \u{1F3E6}",
  "\u{1F3DD}\u{FE0F} \u{1F3D4}\u{FE0F} \u{1F5FC} \u{2708}\u{FE0F} \u{1F697} \u{1F6B2} \u{1F686} \u{26F5}",
  "\u{1F5FA}\u{FE0F} \u{1F9F3} \u{1F4B0} \u{1F4B3} \u{1F4C8} \u{1F6D2} \u{1F9FE} \u{1F4C5} \u{2705}",
  "\u{2709}\u{FE0F} \u{1F4AC} \u{1F4DE} \u{1F4F7} \u{1F3AC} \u{1F3A7} \u{1F3B8} \u{1F3B9} \u{1F3A4}",
  "\u{1F4FA} \u{1F4F0} \u{1F4D6} \u{270F}\u{FE0F} \u{1F58C}\u{FE0F} \u{1F9F5} \u{1F4BB} \u{1F5A5}\u{FE0F}",
  "\u{1F4F1} \u{1F50B} \u{1F41B} \u{1F9E9} \u{1F3B2} \u{265F}\u{FE0F} \u{26BD} \u{1F3C0} \u{1F3BE}",
  "\u{1F3CB}\u{FE0F} \u{1F9D8} \u{1F355} \u{1F354} \u{1F363} \u{1F370} \u{1F9C1} \u{1F375} \u{1F377}",
  "\u{1F951} \u{1F353} \u{1F34B} \u{1F43C} \u{1F438} \u{1F419} \u{1F98B} \u{1F41D} \u{1F422} \u{1F433}",
  "\u{1F989} \u{1F332} \u{1F335} \u{1F33B} \u{1F338} \u{1F340} \u{1F344} \u{2600}\u{FE0F} \u{1F30A}",
  "\u{1FA90} \u{1F388} \u{1F389} \u{1F56F}\u{FE0F} \u{1F511}",
].flatMap(line => line.split(" "));

const EMOJI =
  /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|^[0-9#*]\uFE0F?\u20E3$/u;

const dialogs = new WeakMap();

/** The dialog while it is open in one browser window. */
class WorkspaceDialog {
  #win;
  #id;
  #stay;
  #dialog;
  #form;
  #color;
  #stroke = null;

  constructor(win) {
    this.#win = win;
    this.#dialog = this.#get("dialog");
    this.#form = this.#dialog.querySelector("form");

    EMOJIS.forEach(emoji => this.#addChoice("emoji", emoji));
    this.#color = new HilalSwatches(this.#get("color"), "color");
    HilalShapes.ALL.forEach(shape => this.#addChoice("shape", shape));

    this.#form.addEventListener("input", this);
    this.#form.addEventListener("submit", this);
    this.#get("draw").addEventListener("click", this);
    this.#get("delete").addEventListener("click", this);
    for (const type of [
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
    ]) {
      this.#get("pad").addEventListener(type, this);
    }
  }

  show({ id, stay }) {
    if (this.#dialog.open) {
      return;
    }
    this.#id = id;
    this.#stay = stay;
    const { l10n } = this.#win.document;
    const { name, emoji, color, shape } = id
      ? HilalWorkspaces.get(id)
      : HilalWorkspaces.nextLook;
    this.#form.reset();
    this.#get("name").value = name;
    this.#choose("emoji", emoji);
    this.#color.value = color;
    this.#choose("shape", shape);
    this.#showPad(false);
    this.#preview();
    l10n.setAttributes(
      this.#get("title"),
      `hilal-ws-dialog-${id ? "edit" : "new"}-title`
    );
    l10n.setAttributes(
      this.#get("save"),
      `hilal-ws-dialog-${id ? "save" : "create"}`
    );
    this.#get("delete").hidden = !id || HilalWorkspaces.list.length == 1;

    this.#dialog.showModal();
    this.#get("name").select();
    for (const choice of this.#form.querySelectorAll(":checked")) {
      choice.scrollIntoView({ block: "center" });
    }
    this.#form.querySelector(":scope > div").scrollTop = 0;
  }

  handleEvent(event) {
    switch (event.type) {
      case "submit":
        this.#save();
        break;
      case "input":
        this.#input(event.target);
        break;
      case "click":
        if (event.target == this.#get("draw")) {
          this.#showPad(this.#get("pad").hidden);
        } else {
          confirmDelete(this.#win, this.#id);
        }
        break;
      default:
        this.#draw(event);
    }
  }

  #get(name) {
    return this.#win.document.getElementById(`hilal-workspace-${name}`);
  }

  get #look() {
    const look = Object.fromEntries(new this.#win.FormData(this.#form));
    return { ...look, name: look.name.trim() };
  }

  #save() {
    if (this.#id) {
      HilalWorkspaces.change(this.#id, this.#look);
      return;
    }
    const id = HilalWorkspaces.add(this.#look);
    if (!this.#stay) {
      // First it returns the keyboard to the page from which it came.
      this.#dialog.close();
      this.#win.gHilalWorkspaces.switchTo(id);
    }
  }

  // The field for any other emoji adds it to the list.
  #input(field) {
    if (field == this.#get("any-emoji")) {
      const typed = [...new Intl.Segmenter().segment(field.value)].map(
        ({ segment }) => segment
      );
      const emoji = typed.findLast(segment => EMOJI.test(segment));
      if (emoji) {
        this.#choose("emoji", emoji);
      }
    }
    this.#preview();
  }

  #choose(name, value) {
    const choices = [...this.#form.elements[name]];
    const choice =
      choices.find(c => c.value == value) ?? this.#addChoice(name, value);
    choice.checked = true;
    choice.scrollIntoView({ block: "nearest" });
  }

  #addChoice(name, value) {
    const { document } = this.#win;
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    label.append(input);
    if (name == "emoji") {
      label.append(value);
    } else {
      label.style.setProperty(
        "--hilal-workspace-shape",
        HilalShapes.toImage(value)
      );
      const number = HilalShapes.ALL.indexOf(value) + 1;
      document.l10n.setAttributes(
        input,
        number ? "hilal-ws-dialog-shape-choice" : "hilal-ws-dialog-shape-own",
        { number }
      );
    }
    this.#form.querySelector(`[data-name="${name}"]`).append(label);
    return input;
  }

  #preview() {
    const look = this.#look;
    this.#get("preview").textContent = look.emoji;
    this.#get("preview").style.cssText = HilalShapes.toStyle(look);
    // The dialog wears the workspace's color.
    const { chroma, hue } = HilalColors.toOklch(HilalColors.toHex(look.color));
    this.#dialog.style.setProperty("--hilal-hue", hue);
    this.#dialog.style.setProperty("--hilal-chroma", chroma);
    // Firefox checks required fields only in pages.
    this.#get("save").disabled = !this.#form.checkValidity();
  }

  // The square for drawing a shape, with one stroke

  #showPad(show) {
    const pad = this.#get("pad");
    pad.hidden = !show;
    this.#get("draw").ariaExpanded = show;
    this.#showStroke("", "hint");
    if (show) {
      pad.scrollIntoView({ block: "nearest" });
    }
  }

  #showStroke(path, message) {
    const pad = this.#get("pad");
    pad.querySelector("path").setAttribute("d", path);
    pad.toggleAttribute("drawn", message == "done");
    this.#win.document.l10n.setAttributes(
      pad.querySelector("span"),
      `hilal-ws-dialog-draw-${message}`
    );
  }

  #draw({ type, target, button, pointerId, clientX, clientY }) {
    const canvas = this.#get("pad").querySelector("svg");
    if (type == "pointerdown" && button == 0 && canvas.contains(target)) {
      canvas.setPointerCapture(pointerId);
      this.#stroke = [];
    }
    if (!this.#stroke) {
      return;
    }
    if (type == "pointercancel") {
      this.#stroke = null;
      this.#showStroke("", "hint");
      return;
    }
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const toGrid = position => 100 * Math.max(0, Math.min(1, position));
    this.#stroke.push({
      x: toGrid((clientX - left) / width),
      y: toGrid((clientY - top) / height),
    });
    if (type != "pointerup") {
      this.#showStroke(
        `M${this.#stroke.map(({ x, y }) => `${x} ${y}`).join("L")}`,
        "hint"
      );
      return;
    }
    const shape = HilalShapes.fromStroke(this.#stroke);
    this.#stroke = null;
    this.#showStroke(shape?.split(":")[1] ?? "", shape ? "done" : "retry");
    if (shape) {
      this.#choose("shape", shape);
      this.#preview();
    }
  }
}

async function confirmDelete(win, id) {
  const isSure = await askToDelete(
    win,
    { id: "hilal-ws-delete-title" },
    {
      id: "hilal-ws-delete-message",
      args: { name: HilalWorkspaces.get(id).name },
    },
    { id: "hilal-ws-dialog-delete" }
  );
  if (isSure) {
    await HilalWorkspaceTabs.removeWorkspace(id);
  }
}

export const HilalWorkspaceDialog = {
  /**
   * @param {Window} win The browser window to show the dialog in.
   * @param {object} [options]
   * @param {string} [options.id] The workspace to change, none for a new one.
   * @param {boolean} [options.stay] Not to switch to the new workspace.
   */
  show(win, options = {}) {
    if (!dialogs.has(win)) {
      dialogs.set(win, new WorkspaceDialog(win));
    }
    dialogs.get(win).show(options);
  },

  confirmDelete,
};
