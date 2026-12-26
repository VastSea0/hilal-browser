/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Adapted from Zen Browser's Boosts (src/zen/boosts in
// https://github.com/zen-browser/desktop), also under the MPL 2.0.

#ifndef hilal_BoostColors_h
#define hilal_BoostColors_h

#include <cstdint>

#include "mozilla/Attributes.h"
#include "mozilla/gfx/Types.h"

namespace mozilla::dom {
class Document;
}

namespace hilal {

/**
 * Gives a web page the colors of its Boost while the page is painted.
 *
 * Every color of a page goes through gfx::ToDeviceColor() once, right before
 * it is painted; pictures and videos do not. While an AutoBoost is alive,
 * ToDeviceColor() changes the colors that this thread passes to it. Nothing
 * else in the page notices: its styles keep their values.
 *
 * What to do is one number, WindowContext.hilalBoost of the top-level page:
 *
 *   bits 0-23   the color to tint with, 0xRRGGBB
 *   bits 24-31  the strength of the tint, 0 for none
 *   bits 32-40  how many degrees away on the color wheel the page's light
 *               colors are tinted
 *   bit 41      whether light and dark change places
 *   bit 42      whether the page may use every font, see MayUseEveryFont()
 */
class MOZ_RAII AutoBoost final {
 public:
  // Without a number, colors stay as they are.
  explicit AutoBoost(uint64_t aBoost = 0);

  // The Boost of the page that a document is part of. SVG images are documents
  // outside of any page; they look like the page that is painted right now.
  explicit AutoBoost(const mozilla::dom::Document* aDocument);

  ~AutoBoost();

  uint64_t Value() const { return mValue; }
  mozilla::gfx::sRGBColor Apply(const mozilla::gfx::sRGBColor& aColor) const;

 private:
  mozilla::gfx::sRGBColor Tint(const mozilla::gfx::sRGBColor& aColor) const;

  const AutoBoost* const mOuter;
  const uint64_t mValue;
  const float mStrength;
  // The tint in Oklab. Dark colors move toward the first a and b, light ones
  // toward the second.
  float mLightness;
  float mA[2];
  float mB[2];
};

uint64_t CurrentBoost();

mozilla::gfx::sRGBColor BoostColor(const mozilla::gfx::sRGBColor& aColor);

// Firefox lets pages use only the fonts that come with the system, so that
// nobody is recognized by the others. Those have to work in a Boost.
bool MayUseEveryFont(const mozilla::dom::Document* aPage);

}  // namespace hilal

#endif  // hilal_BoostColors_h
