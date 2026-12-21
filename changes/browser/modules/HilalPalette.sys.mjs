/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The colors the workspace dialog, the color panel and Settings offer. The
// first eight share their names with Firefox's containers and are stored by
// name; the others are stored by value, like any custom color.
const NAMED = {
  purple: "#af51f5",
  blue: "#37adff",
  turquoise: "#00c79a",
  green: "#51cd00",
  yellow: "#ffcb00",
  orange: "#ff9f00",
  red: "#ff613d",
  pink: "#ff4bda",
};

const MORE = {
  lavender: "#a99bf0",
  indigo: "#5c6bff",
  cyan: "#00bcd4",
  teal: "#00857a",
  olive: "#97a600",
  brown: "#a8714a",
  crimson: "#d81b50",
  slate: "#6b7f94",
};

export const HilalPalette = {
  named: NAMED,

  // { id: what is stored, name: for hilal-color-choice, hex }
  choices: [
    ...Object.entries(NAMED).map(([name, hex]) => ({ id: name, name, hex })),
    ...Object.entries(MORE).map(([name, hex]) => ({ id: hex, name, hex })),
  ],

  // The offered color a stored value stands for, if it is one of them.
  find(value) {
    const wanted = String(value || "").trim().toLowerCase();
    return this.choices.find(c => c.id == wanted || c.hex == wanted) || null;
  },

  hexOf(value) {
    return this.find(value)?.hex || value;
  },

  // The arguments of hilal-color-choice, which names the color.
  l10nArgs(value) {
    return { name: this.find(value)?.name || "custom" };
  },
};
