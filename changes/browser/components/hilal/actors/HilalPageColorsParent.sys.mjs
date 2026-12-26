/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalAutomaticBoosts } from "moz-src:///browser/components/hilal/boosts/HilalAutomaticBoosts.sys.mjs";
import { HilalBoostPages } from "moz-src:///browser/components/hilal/boosts/HilalBoostPages.sys.mjs";
import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

/** Uses what HilalPageColorsChild tells about a page. */
export class HilalPageColorsParent extends JSWindowActorParent {
  receiveMessage({ data: { accent, isDark } }) {
    const hasAccent = InspectorUtils.isValidCSSColor(accent);
    HilalTheme.setPageAccent(
      this.manager,
      "site",
      hasAccent ? HilalColors.toHex(accent) : null
    );
    const { host } = this.manager.documentURI;
    if (HilalAutomaticBoosts.learn(host, !!isDark)) {
      HilalBoostPages.update(host);
    }
  }
}
