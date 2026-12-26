/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The colors offered for workspaces and for the whole browser. The first
// group has the names of Firefox's container colors and is stored by name;
// the others are stored by value, like any color of the user's own.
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

export const HilalColors = {
  DEFAULT: "purple",

  NAMES: Object.keys(NAMED),

  // id is what is stored; name goes into the string hilal-color-choice.
  choices: [
    ...Object.entries(NAMED).map(([name, hex]) => ({ id: name, name, hex })),
    ...Object.entries(MORE).map(([name, hex]) => ({ id: hex, name, hex })),
  ],

  /**
   * @param {*} value A stored color, or "#rrggbb" from a color field.
   * @returns {?string} The color as it is stored, null if it is none.
   */
  normalize(value) {
    const color = String(value).toLowerCase();
    return (
      this.choices.find(({ id, hex }) => id == color || hex == color)?.id ??
      (/^#[0-9a-f]{6}$/.test(color) ? color : null)
    );
  },

  /**
   * @param {string} color A stored color, or any CSS color.
   * @returns {string} "#rrggbb", the default color if it is none.
   */
  toHex(color) {
    const { r, g, b } =
      InspectorUtils.colorToRGBA(NAMED[color] ?? color) ??
      InspectorUtils.colorToRGBA(NAMED[this.DEFAULT]);
    return `#${[r, g, b].map(channel => channel.toString(16).padStart(2, "0")).join("")}`;
  },

  /**
   * @param {string} color A stored color.
   * @returns {{name: string}} What the string hilal-color-choice needs.
   */
  l10nArgs(color) {
    return {
      name: this.choices.find(({ id }) => id == color)?.name ?? "custom",
    };
  },

  /**
   * @param {string} color Any CSS color.
   * @returns {{lightness: number, chroma: number, hue: number}}
   */
  toOklch(color) {
    const [lightness, chroma, hue] = InspectorUtils.colorTo(
      color,
      "oklch"
    ).components;
    return { lightness, chroma, hue };
  },

  /**
   * Containers and the app icon only come in the named colors.
   *
   * @param {string} color A stored color.
   * @returns {?string} The name with the closest hue, null for a gray.
   */
  closestName(color) {
    if (NAMED[color]) {
      return color;
    }
    const { chroma, hue } = this.toOklch(this.toHex(color));
    if (chroma < 0.03) {
      return null;
    }
    const distance = name => {
      const difference = Math.abs(hue - this.toOklch(NAMED[name]).hue);
      return Math.min(difference, 360 - difference);
    };
    return this.NAMES.toSorted((a, b) => distance(a) - distance(b))[0];
  },
};
