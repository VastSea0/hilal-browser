/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

// Runs in every page: shows its Boost and tells the app the colors of the page.

const port = browser.runtime.connectNative("hilal");
const prefersDark = matchMedia("(prefers-color-scheme: dark)");
const canvas = new OffscreenCanvas(1, 1).getContext("2d");
const boost = document.createElement("style");

/** The script that the app registers for a site with a Boost calls this before anything is drawn. */
function setBoost(css) {
  if (css == boost.textContent) {
    return;
  }
  boost.textContent = css;
  if (css) {
    document.documentElement.append(boost);
  } else {
    boost.remove();
  }
}

const styleOf = element => element && getComputedStyle(element);

/** @returns {?string} A color as "#rrggbb", or null if it is not opaque. */
function hex(color) {
  canvas.fillStyle = "transparent";
  canvas.fillStyle = color;
  return canvas.fillStyle.startsWith("#") ? canvas.fillStyle : null;
}

const partsOf = color => [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));

// The color that the page names, else the first one of its header and links
function accent() {
  const names = [...document.querySelectorAll('meta[name="theme-color"]')];
  const name = names.find(({ media }) => !media || matchMedia(media).matches);
  const header = document.querySelector("header, nav, [role=banner]");
  const link = document.querySelector("a[href]");
  const colors = [name?.content, styleOf(header)?.backgroundColor, styleOf(link)?.color];
  return colors.map(hex).find(color => {
    const parts = color && partsOf(color);
    return parts && Math.max(...parts) - Math.min(...parts) >= 24;
  });
}

function isDark() {
  for (const element of [document.body, document.documentElement]) {
    const color = element && hex(styleOf(element).backgroundColor);
    if (color) {
      const [red, green, blue] = partsOf(color);
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 92;
    }
  }
  const { colorScheme } = styleOf(document.documentElement);
  return colorScheme.includes("dark") && (prefersDark.matches || !colorScheme.includes("light"));
}

function tellColors() {
  // The page's own ones
  boost.disabled = true;
  port.postMessage({ accent: accent() ?? "", isDark: isDark() });
  boost.disabled = false;
}

port.onMessage.addListener(({ css, pick }) => {
  if (css !== undefined) {
    setBoost(css);
  }
  if (pick !== undefined) {
    picker.start(pick, selector => port.postMessage({ picked: selector }));
  }
});

document.addEventListener("DOMContentLoaded", () => requestIdleCallback(tellColors));
prefersDark.addEventListener("change", tellColors);

// Messages do not reach a page that waits for the user to come back to it, so the app sends the
// Boost again.
addEventListener("pageshow", ({ persisted }) => {
  if (persisted) {
    tellColors();
  }
});
