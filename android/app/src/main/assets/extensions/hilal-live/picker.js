/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

const ARTICLES = "#mw-content-text, article, [role=main], main, .post-content, .article-body, #content";

// There is one of these on most pages, and it means the same on all of a site.
const LANDMARKS = ["article", "aside", "footer", "header", "main", "nav"];

const FADE_MS = 200;

/** @returns {string} A selector for this element alone, much like the developer tools write it. */
function selectorOf(element) {
  const { id, classList, localName, parentElement } = element;
  if (element == document.body || !parentElement) {
    return localName;
  }
  const tag = CSS.escape(localName);
  const classes = [...classList].map(name => `.${CSS.escape(name)}`);
  const names = [
    ...(id ? [`#${CSS.escape(id)}`] : []),
    ...classes,
    ...classes.map(name => tag + name),
    ...(LANDMARKS.includes(localName) ? [tag] : []),
  ];
  const place = [...parentElement.children].indexOf(element) + 1;
  return (
    names.find(name => document.querySelectorAll(name).length == 1) ??
    `${selectorOf(parentElement)} > ${tag}:nth-child(${place})`
  );
}

/** Lets the user tap elements of the page. */
const picker = {
  // Lies over the page, so that the page does not react to the taps and they find its frames too.
  cover: document.createElement("div"),

  /**
   * @param {string} what "zap" for elements that are tapped, "focus" for the text around one,
   *   "article" for the page's main text without a tap, or "" to stop.
   * @param {Function} found Called with the selector of each.
   */
  start(what, found) {
    this.cover.remove();
    if (what == "article") {
      const article = document.querySelector(ARTICLES);
      if (article) {
        found(selectorOf(article));
      }
    } else if (what) {
      this.cover.style = "all: initial; position: fixed; inset: 0; z-index: 2147483647";
      this.cover.onclick = async event => {
        event.stopPropagation();
        const element = this.elementAt(event);
        if (element && what == "focus") {
          found(selectorOf(this.textAround(element)));
        } else if (element) {
          const selector = selectorOf(element);
          await this.fadeOut(element);
          found(selector);
        }
      };
      document.documentElement.append(this.cover);
    }
  },

  elementAt({ clientX, clientY }) {
    this.cover.style.pointerEvents = "none";
    const element = document.elementFromPoint(clientX, clientY);
    this.cover.style.pointerEvents = "auto";
    return element == document.body || element == document.documentElement ? null : element;
  },

  textAround(element) {
    const { parentElement, textContent } = element;
    const isEnough = textContent.trim().length >= 80 || !parentElement || parentElement == document.body;
    return isEnough ? element : this.textAround(parentElement);
  },

  async fadeOut(element) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // It stays invisible for a moment, until the Boost hides it.
      element.animate({ opacity: [1, 0, 0], offset: [0, 0.2, 1] }, FADE_MS * 5);
      await new Promise(resolve => setTimeout(resolve, FADE_MS));
    }
  },
};
