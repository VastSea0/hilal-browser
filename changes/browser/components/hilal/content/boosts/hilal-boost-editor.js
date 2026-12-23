/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const { nsHilalBoostEditor } = ChromeUtils.importESModule(
  "chrome://browser/content/hilal/boosts/HilalBoostsEditor.mjs"
);

window.boostEditor = new nsHilalBoostEditor(
  document,
  window.domain,
  window,
  window.openerWindow
);
