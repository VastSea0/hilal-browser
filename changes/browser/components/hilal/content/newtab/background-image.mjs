/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The new tab page's own background image: a copy in the profile, so that the
 * original can move or go away.
 */

const { HilalColors } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalColors.sys.mjs"
);

const { prefs } = Services;

const IMAGE_PREF = "hilal.newtab.background.image";
const COLORS_PREF = "hilal.newtab.background.seeds";
const FOLDER = PathUtils.join(PathUtils.profileDir, "hilal-newtab");

// The longest side of the copy
const MAX_SIZE = 2560;

// Draws a picture with a longest side of this many pixels at the most.
function draw(picture, size) {
  const scale = Math.min(1, size / Math.max(picture.width, picture.height));
  const canvas = new OffscreenCanvas(
    Math.max(1, Math.round(picture.width * scale)),
    Math.max(1, Math.round(picture.height * scale))
  );
  const context = canvas.getContext("2d");
  // What a picture shows through is gray, because a JPEG cannot.
  context.fillStyle = "gray";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// The most striking colors of a picture, four at the most: averages of pixels
// with a similar hue. Pale, dark and gray pixels do not count.
function findColors(picture) {
  const canvas = draw(picture, 64);
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);

  const HUES = 24;
  const groups = Array.from({ length: HUES }, (_, hue) => ({
    hue,
    pixels: 0,
    weight: 0,
    sum: [0, 0, 0],
  }));
  for (let i = 0; i < data.length; i += 4) {
    const rgb = [...data.slice(i, i + 3)];
    const { lightness, chroma, hue } = HilalColors.toOklch(`rgb(${rgb})`);
    if (chroma > 0.04 && lightness > 0.25 && lightness < 0.92) {
      const group = groups[Math.floor((hue / 360) * HUES) % HUES];
      const weight = Math.min(chroma, 0.25) * (1 - Math.abs(lightness - 0.62));
      group.pixels++;
      group.weight += weight;
      group.sum = group.sum.map(
        (value, channel) => value + weight * rgb[channel]
      );
    }
  }

  const found = [];
  for (const group of groups.toSorted((a, b) => b.weight - a.weight)) {
    const isNew = found.every(
      ({ hue }) => ![1, HUES - 1].includes(Math.abs(hue - group.hue))
    );
    if (isNew && group.pixels > 0.01 * width * height && found.length < 4) {
      found.push(group);
    }
  }
  const toHex = value => Math.round(value).toString(16).padStart(2, "0");
  return found.map(
    ({ sum, weight }) => "#" + sum.map(value => toHex(value / weight)).join("")
  );
}

export const backgroundImage = {
  /** @returns {?string} The address of the picture. */
  get url() {
    const file = prefs.getStringPref(IMAGE_PREF);
    return file && PathUtils.toFileURI(PathUtils.join(FOLDER, file));
  },

  /** @returns {string[]} The picture's own colors. */
  get colors() {
    return prefs.getStringPref(COLORS_PREF).split(",").filter(Boolean);
  },

  /** @param {File} file The picture to use from now on. */
  async use(file) {
    const picture = await createImageBitmap(file);
    const jpeg = await draw(picture, MAX_SIZE).convertToBlob({
      type: "image/jpeg",
      quality: 0.9,
    });
    // Another name, or open pages would go on to show the old picture.
    const fileName = `background-${Date.now()}.jpg`;
    await IOUtils.write(PathUtils.join(FOLDER, fileName), await jpeg.bytes());

    const old = prefs.getStringPref(IMAGE_PREF);
    prefs.setStringPref(COLORS_PREF, findColors(picture).join());
    prefs.setStringPref(IMAGE_PREF, fileName);
    if (old) {
      await IOUtils.remove(PathUtils.join(FOLDER, old));
    }
  },

  async remove() {
    prefs.clearUserPref(IMAGE_PREF);
    prefs.clearUserPref(COLORS_PREF);
    await IOUtils.remove(FOLDER, { recursive: true });
  },
};
