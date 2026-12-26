/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The shapes that a workspace's emoji sits on: the files in content/shapes, or
 * an outline that the user drew. That one is stored as "path:" and the data of
 * an SVG path on the same grid as the files, 100 by 100.
 */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";

const DRAWN = "path:";

// These have a top and a bottom. The others are turned a little.
const UPRIGHT = new Set([
  "heart",
  "triangle",
  "semicircle",
  "star",
  "crescent",
  "cloud",
  "drop",
  "shield",
]);

export const HilalShapes = {
  /** What new workspaces get, in this order. */
  DEFAULTS: [
    "cookie9",
    "clover4",
    "sunny",
    "cookie6",
    "puffy",
    "clover8",
    "soft-burst",
    "gem",
  ],

  ALL: [
    "cookie9",
    "cookie12",
    "cookie6",
    "cookie4",
    "clover4",
    "clover8",
    "flower",
    "sunny",
    "soft-burst",
    "very-sunny",
    "puffy",
    "gem",
    "pentagon",
    "arch",
    "heart",
    "circle",
    "cookie7",
    "burst",
    "hexagon",
    "square",
    "slanted",
    "leaf",
    "diamond",
    "triangle",
    "oval",
    "pill",
    "semicircle",
    "star",
    "crescent",
    "cloud",
    "drop",
    "shield",
  ],

  /**
   * Puts an emoji on its workspace's shape, in the workspace's color.
   *
   * @param {Element} element One with the class hilal-workspace-emoji.
   * @param {{color: string, shape: string}} workspace
   */
  draw(element, { color, shape }) {
    const isUpright = UPRIGHT.has(shape) || shape.startsWith(DRAWN);
    element.style.setProperty(
      "--hilal-workspace-color",
      HilalColors.toHex(color)
    );
    element.style.setProperty("--hilal-workspace-shape", this.toImage(shape));
    element.style.setProperty(
      "--hilal-workspace-tilt",
      isUpright ? "0deg" : "20deg"
    );
  },

  /**
   * @param {string} shape
   * @returns {string} A CSS image to use as a mask.
   */
  toImage(shape) {
    if (shape.startsWith(DRAWN)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${shape.slice(DRAWN.length)}"/></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
    return `url("chrome://browser/content/hilal/shapes/${shape}.svg")`;
  },

  /**
   * Makes a shape of a line drawn by hand: closed, smoothed and centered.
   *
   * @param {{x: number, y: number}[]} points
   * @returns {?string} The shape, or null if the line is not an outline.
   */
  fromStroke(points) {
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - top;
    const area = Math.abs(
      points.reduce((sum, { x, y }, i) => {
        const next = points[(i + 1) % points.length];
        return sum + x * next.y - next.x * y;
      }, 0) / 2
    );
    if (Math.min(width, height) < 12 || area < 0.15 * width * height) {
      return null;
    }

    // 48 points say enough about any outline.
    let outline;
    for (
      let step = Math.max(width, height) / 40;
      !outline || outline.length > 48;
      step *= 1.25
    ) {
      outline = points.slice(0, 1);
      for (const point of points) {
        if (
          Math.hypot(point.x - outline.at(-1).x, point.y - outline.at(-1).y) >=
          step
        ) {
          outline.push(point);
        }
      }
    }

    const scale = 96 / Math.max(width, height);
    outline = outline.map(({ x, y }) => ({
      x: 50 + (x - left - width / 2) * scale,
      y: 50 + (y - top - height / 2) * scale,
    }));
    const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const format = ({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const curves = outline.map(
      (point, i) =>
        `Q${format(point)} ${format(middle(point, outline[(i + 1) % outline.length]))}`
    );
    return `${DRAWN}M${format(middle(outline.at(-1), outline[0]))}${curves.join("")}Z`;
  },
};
