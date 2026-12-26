/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";

/**
 * A fieldset for choosing a color: a row of swatches, which are radio buttons,
 * and a field for any other color.
 */
export class HilalSwatches {
  #name;
  #row;
  #field;
  #own;

  constructor(fieldset, name) {
    this.#name = name;
    this.#row = fieldset.querySelector(".hilal-swatches");
    this.#field = fieldset.querySelector("[type=color]");
    for (const { id } of HilalColors.choices) {
      this.#paint(this.#add(), id);
    }
    fieldset.addEventListener("input", ({ target: { value } }) => {
      this.value = HilalColors.normalize(value);
    });
  }

  /** The color as HilalColors stores it */
  get value() {
    return this.#row.querySelector(":checked").value;
  }

  set value(color) {
    let swatch = [...this.#row.children].find(({ value }) => value == color);
    if (!swatch) {
      swatch = this.#own ??= this.#add();
      this.#paint(swatch, color);
    }
    swatch.checked = true;
    this.#field.value = HilalColors.toHex(color);
  }

  #add() {
    const swatch = this.#row.ownerDocument.createElement("input");
    swatch.type = "radio";
    swatch.name = this.#name;
    this.#row.append(swatch);
    return swatch;
  }

  #paint(swatch, color) {
    swatch.value = color;
    swatch.style.setProperty("--hilal-swatch", HilalColors.toHex(color));
    const { l10n } = swatch.ownerDocument;
    l10n.setAttributes(
      swatch,
      "hilal-color-choice",
      HilalColors.l10nArgs(color)
    );
  }
}
