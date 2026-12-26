/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Adapted from Zen Browser's Boosts (src/zen/boosts in
// https://github.com/zen-browser/desktop), also under the MPL 2.0.

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

// Elements whose text a font turns into icons
const ICONS = `[class*="icon" i], [class*="symbol" i], [class*="fa-"], i[class], mat-icon`;

const TEXT_CASES = ["capitalize", "uppercase", "lowercase"];

// Kinds of fonts, which are not written in quotes
export const GENERIC_FONTS = [
  "system-ui",
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "math",
];

function fontRule({ fontFamily, textCaseOverride }) {
  const name = fontFamily.replace(/["\\\r\n\f]/g, "");
  const family = GENERIC_FONTS.includes(name) ? name : `"${name}", sans-serif`;
  const font = name && `font-family: ${family} !important;`;
  const textCase =
    TEXT_CASES.includes(textCaseOverride) &&
    `text-transform: ${textCaseOverride} !important;`;
  return font || textCase
    ? `body, body :not(${ICONS}) { ${font || ""} ${textCase || ""} }`
    : "";
}

const setsFont = ({ fontFamily, customCSS }) =>
  (fontFamily && !GENERIC_FONTS.includes(fontFamily)) ||
  /\bfont(-family)?\s*:/i.test(customCSS);

const zapRule = selector => `${selector} { display: none !important; }`;

// Shows only some elements of the page, one below the other. Pages of the site
// that have none of them stay as they are.
const focusRule = elements => `
html:has(${elements}) {
  height: auto !important;
  overflow: auto !important;

  body {
    display: flex !important;
    flex-direction: column !important;
    align-items: safe center !important;
    justify-content: safe center !important;
    box-sizing: border-box !important;
    height: auto !important;
    min-height: 100vh !important;
    margin: 0 !important;
    padding: 48px 0 !important;
    overflow: visible !important;

    :not(${elements}, :is(${elements}) *) {
      display: none !important;

      &:has(${elements}) {
        display: contents !important;
      }
    }
  }

  :is(${elements}) {
    width: 100% !important;
    max-width: 70vw !important;
  }
}`;

/** What a Boost changes on a page and in the browser. */
export const HilalBoostLook = {
  // The style sheet for the page.
  styleSheet(boost) {
    const { zapSelectors, focusSelectors, customCSS } = boost;
    return [
      ...zapSelectors.map(zapRule),
      focusSelectors.length ? focusRule(focusSelectors.join(", ")) : "",
      fontRule(boost),
      customCSS,
    ]
      .join("\n")
      .trim();
  },

  /**
   * What the engine does: it recolors the page and lets it use every font.
   *
   * @param {object} boost
   * @param {Window} win The browser window that shows the page.
   * @returns {number} For WindowContext.hilalBoost, as described in BoostColors.h.
   */
  engineValue(boost, win) {
    let value =
      (setsFont(boost) ? 2 ** 42 : 0) + (boost.smartInvert ? 2 ** 41 : 0);
    if (boost.enableColorBoost) {
      const { r, g, b } = InspectorUtils.colorToRGBA(this.tint(boost, win));
      const strength = Math.round(255 * (1 - boost.contrast));
      const rotation =
        ((Math.round(boost.secondaryDotAngleDegDelta) % 360) + 360) % 360;
      value +=
        rotation * 2 ** 32 + strength * 2 ** 24 + r * 2 ** 16 + g * 2 ** 8 + b;
    }
    return value;
  },

  // The color that those of the page move toward.
  tint({ autoTheme, dotAngleDeg, saturation, brightness }, win) {
    const hue = autoTheme
      ? HilalTheme.accentOf(win)
      : `hsl(${dotAngleDeg} 100 50)`;
    return `hsl(from ${hue} h min(s, ${100 * (1 - saturation)}) ${10 + 90 * brightness})`;
  },

  // The accent that the browser takes from the page as "#rrggbb", or null.
  accent({ enableColorBoost, tintBrowser, autoTheme, dotAngleDeg }) {
    return enableColorBoost && tintBrowser && !autoTheme
      ? HilalColors.toHex(`hsl(${dotAngleDeg} 75 55)`)
      : null;
  },
};
