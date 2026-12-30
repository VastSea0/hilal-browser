/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const SHARE_PATH = /^\/boost\/((?:[0-9A-Z]{4}-){3}[0-9A-Z]{4})\/?$/i;

const website = () => Services.prefs.getStringPref("hilal.share.base-url");
// Where Boosts were shared before
const OLD_WEBSITE = "https://hilal-browser.vercel.app";

async function request(path, options) {
  const response = await fetch(website() + path, {
    credentials: "omit",
    ...options,
  });
  if (!response.ok) {
    throw new Error(`${response.url} answered ${response.status}`);
  }
  return response.json();
}

async function download(id) {
  const { data } = await request(`/api/boosts/${id}`);
  const { type, name, domain, boostData } = data.shared;
  if (
    type != "boost" ||
    Services.io.newURI(`https://${domain}/`).host != domain
  ) {
    throw new Error(`Not a Boost: ${id}`);
  }
  return {
    domain,
    values: HilalBoosts.fromOutside({ ...boostData, boostName: name }),
  };
}

function addSharedBoost(browser, { domain, values }) {
  HilalBoosts.add(domain, values);
  browser.loadURI(Services.io.newURI(`https://${domain}/`), {
    triggeringPrincipal: Services.scriptSecurityManager.createNullPrincipal({}),
  });
}

// The website shows no other pictures.
const isPicture = url => /^data:image\/(jpeg|png|webp);base64,/.test(url);

// The id of the Boost that a browser shows on the website
function sharedIn({ currentURI: { prePath, filePath } }) {
  return [website(), OLD_WEBSITE].includes(prePath)
    ? filePath.match(SHARE_PATH)?.[1]
    : null;
}

// What pages have offered already. One page can show several Boosts.
const offered = new WeakMap();

/** Boosts that Hilal's website shares: /api/boosts stores them, /boost shows them. */
export const HilalBoostShare = {
  /**
   * Draws the upper part of a page, as it looks now.
   *
   * @param {WindowGlobalParent} page
   * @param {HTMLCanvasElement} canvas
   */
  async draw(page, canvas) {
    const { width, height } = canvas;
    const context = canvas.getContext("2d");
    const picture = await page.drawSnapshot(null, 1, "white");
    const scale = width / picture.width;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    context.drawImage(picture, 0, 0, width, picture.height * scale);
    picture.close();
  },

  /**
   * @param {string} domain
   * @param {object} boost
   * @param {object} details
   * @param {string} details.author May be empty.
   * @param {string} [details.icon] The site's icon, as a data URL.
   * @param {string} [details.preview] A picture of the page, too.
   * @returns {Promise<string>} The link to it.
   */
  async upload(domain, boost, { author, icon, preview }) {
    const shared = {
      type: "boost",
      name: boost.boostName,
      domain,
      boostData: boost,
      author,
    };
    for (const [name, url] of Object.entries({ icon, preview })) {
      if (isPicture(url)) {
        shared[name] = url;
      }
    }
    const { webUrl } = await request(
      `/api/boosts?${new URLSearchParams({ name: author })}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: "1", shared }),
      }
    );
    return website() + webUrl;
  },

  // Offers the Boost that a tab shows on Hilal's website.
  async offer(win) {
    const browser = win.gBrowser.selectedBrowser;
    const page = browser.browsingContext?.currentWindowGlobal;
    const id = sharedIn(browser);
    if (!id || !HilalBoosts.enabled || offered.get(page) == id) {
      return;
    }
    offered.set(page, id);

    const { ConfirmationHint, document, PopupNotifications } = win;
    let boost;
    try {
      boost = await download(id);
    } catch (error) {
      console.error(error);
      const anchor = document.getElementById("urlbar");
      ConfirmationHint.show(anchor, "hilal-shared-boost-failed", {
        hideCheckmark: true,
      });
      return;
    }
    if (sharedIn(browser) != id) {
      return;
    }
    const [question, hint, get, notNow] = await document.l10n.formatMessages([
      { id: "hilal-shared-boost", args: { name: "<>", site: boost.domain } },
      "hilal-shared-boost-hint",
      "hilal-shared-boost-get",
      "hilal-shared-boost-not-now",
    ]);
    const action = ({ attributes }, callback) => {
      const { label, accesskey } = Object.fromEntries(
        attributes.map(a => [a.name, a.value])
      );
      return { label, accessKey: accesskey, callback };
    };
    PopupNotifications.show(
      browser,
      "hilal-shared-boost",
      question.value,
      null,
      action(get, () => addSharedBoost(browser, boost)),
      [action(notNow, () => {})],
      {
        name: boost.values.boostName,
        hintText: hint.value,
        popupIconURL: "chrome://browser/content/hilal/icons/boost.svg",
        hideClose: true,
      }
    );
  },
};
