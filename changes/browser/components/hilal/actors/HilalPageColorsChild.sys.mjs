/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";

/** Tells the browser the accent color of a page and whether the page is dark. */
export class HilalPageColorsChild extends JSWindowActorChild {
  handleEvent() {
    if (
      this.document.documentElement &&
      (Services.prefs.getBoolPref("hilal.theme.followSite") ||
        Services.prefs.getStringPref("hilal.boosts.auto.mode") != "off")
    ) {
      this.sendAsyncMessage("Colors", {
        accent: this.#accent,
        isDark: this.#isDark,
      });
    }
  }

  // The color that the page names, else the first one of its header and links
  get #accent() {
    const { document, contentWindow } = this;
    const names = [...document.querySelectorAll('meta[name="theme-color"]')];
    const name = names.find(
      ({ media }) => !media || contentWindow.matchMedia(media).matches
    );
    const header = document.querySelector("header, nav, [role=banner]");
    const link = document.querySelector("a[href]");
    const colors = [
      name?.content,
      this.#style(header)?.backgroundColor,
      this.#style(link)?.color,
    ];
    return colors.find(
      color =>
        InspectorUtils.isValidCSSColor(color) &&
        HilalColors.toOklch(color).chroma > 0.05
    );
  }

  get #isDark() {
    const { body, documentElement } = this.document;
    for (const element of [body, documentElement]) {
      const color = this.#style(element)?.backgroundColor;
      if (color && InspectorUtils.colorToRGBA(color).a > 0.5) {
        return HilalColors.toOklch(color).lightness < 0.5;
      }
    }
    return InspectorUtils.isUsedColorSchemeDark(documentElement);
  }

  #style(element) {
    return element && this.contentWindow.getComputedStyle(element);
  }
}
