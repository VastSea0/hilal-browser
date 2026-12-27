/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

// Registers the content scripts that the app sends. Every message has all of them, each as
// browser.contentScripts.register() takes it.

let registered = [];
let last = Promise.resolve();

async function register(scripts) {
  await Promise.all(registered.map(script => script.unregister()));
  registered = [];
  for (const script of scripts) {
    try {
      registered.push(await browser.contentScripts.register(script));
    } catch (error) {
      console.error(error);
    }
  }
}

browser.runtime.connectNative("hilal").onMessage.addListener(({ scripts }) => {
  last = last.then(() => register(scripts));
});
