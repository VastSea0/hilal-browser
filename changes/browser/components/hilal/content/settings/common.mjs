/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/** @returns {Window} The browser window, which changes if the tab is dragged out. */
export const getWindow = () => window.browsingContext.topChromeWindow;

/**
 * A few short choices next to each other, at the end of the row.
 *
 * @param {string} id The setting.
 * @param {string} l10nId Its label.
 * @param {string[][]} choices The values, each with its text.
 * @returns {object} The setting's entry in the items of a group.
 */
export const segments = (id, l10nId, choices) => ({
  id,
  l10nId,
  control: "moz-visual-picker",
  controlAttrs: { class: "hilal-segments" },
  options: choices.map(([value, text]) => ({
    value,
    options: [{ control: "span", l10nId: text }],
  })),
});
