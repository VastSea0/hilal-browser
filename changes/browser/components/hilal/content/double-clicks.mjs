/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The second click of a double click hits what the first one has brought up:
// the next step, or the page behind a dialog. It does not count.
document.addEventListener(
  "click",
  event => {
    if (event.detail > 1) {
      event.preventDefault();
      event.stopPropagation();
    }
  },
  true
);
