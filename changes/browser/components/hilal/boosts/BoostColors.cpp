/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Adapted from Zen Browser's Boosts (src/zen/boosts in
// https://github.com/zen-browser/desktop), also under the MPL 2.0.

#include "BoostColors.h"

#include <algorithm>
#include <cmath>
#include <numbers>

#include "gfxUtils.h"
#include "mozilla/PresShell.h"
#include "mozilla/ServoStyleConstsInlines.h"
#include "mozilla/dom/BrowsingContext.h"
#include "mozilla/dom/Document.h"
#include "mozilla/dom/WindowContext.h"
#include "nsIDocShell.h"
#include "nsIFrame.h"
#include "nsPresContext.h"

using namespace mozilla;
using gfx::sRGBColor;

namespace hilal {

static constinit thread_local const AutoBoost* sCurrent = nullptr;

static uint64_t BoostOf(const dom::Document* aDocument) {
  const dom::WindowContext* page = aDocument->GetTopLevelWindowContext();
  return page ? page->HilalBoost() : CurrentBoost();
}

static StyleAbsoluteColor ToOklab(const sRGBColor& aColor) {
  return StyleAbsoluteColor::SrgbLegacy(aColor.r, aColor.g, aColor.b, aColor.a)
      .ToColorSpace(StyleColorSpace::Oklab);
}

static void Rotate(float& aA, float& aB, float aRadians) {
  const float cos = std::cos(aRadians);
  const float sin = std::sin(aRadians);
  const float a = aA * cos - aB * sin;
  aB = aA * sin + aB * cos;
  aA = a;
}

AutoBoost::AutoBoost(uint64_t aBoost)
    : mOuter(sCurrent),
      mValue(aBoost),
      mStrength(float((aBoost >> 24) & 0xff) / 255.0f) {
  const auto tint =
      ToOklab(sRGBColor::UnusualFromARGB(uint32_t(aBoost))).components;
  const float degrees = float((aBoost >> 32) & 0x1ff);
  mLightness = tint._0;
  mA[0] = mA[1] = tint._1;
  mB[0] = mB[1] = tint._2;
  Rotate(mA[1], mB[1], degrees * std::numbers::pi_v<float> / 180.0f);
  sCurrent = this;
}

AutoBoost::AutoBoost(const dom::Document* aDocument)
    : AutoBoost(BoostOf(aDocument)) {}

AutoBoost::~AutoBoost() { sCurrent = mOuter; }

sRGBColor AutoBoost::Tint(const sRGBColor& aColor) const {
  StyleAbsoluteColor color = ToOklab(aColor);
  float& lightness = color.components._0;
  float& a = color.components._1;
  float& b = color.components._2;

  // The stronger the tint, the harder the line between dark and light.
  const float half = std::clamp(0.5f - mStrength * 0.45f, 0.05f, 0.5f);
  float t = std::clamp((lightness - 0.5f + half) / (2.0f * half), 0.0f, 1.0f);
  t = t * t * (3.0f - 2.0f * t);
  a = std::lerp(a, std::lerp(mA[0], mA[1], t), mStrength);
  b = std::lerp(b, std::lerp(mB[0], mB[1], t), mStrength);

  // Lightness follows only halfway at most, so what was readable stays so.
  // Colors that get darker turn a little one way on the color wheel, and those
  // that get lighter the other way.
  const float amount = mStrength * mStrength;
  const float difference = mLightness - lightness;
  lightness += difference * amount * 0.5f;
  Rotate(a, b, (difference > 0.0f ? -0.25f : 0.25f) * amount);

  return gfx::ToSRGBColor(color);
}

static sRGBColor Invert(const sRGBColor& aColor) {
  // White becomes a dark gray, as pure black is hard on the eyes. Every other
  // color becomes as light as it has to be for the contrast to that gray that
  // it had to white, so what was readable stays so.
  constexpr float kDarkGray = 0.0048f;
  constexpr float kFlare = 0.05f;
  StyleAbsoluteColor color = ToOklab(aColor);
  float& lightness = color.components._0;
  const float luminance = lightness * lightness * lightness;
  const float opposite =
      (1.0f + kFlare) * (kDarkGray + kFlare) / (luminance + kFlare) - kFlare;
  lightness = std::cbrt(std::clamp(opposite, 0.0f, 1.0f));
  return gfx::ToSRGBColor(color);
}

sRGBColor AutoBoost::Apply(const sRGBColor& aColor) const {
  if (!mValue || aColor.a == 0.0f) {
    return aColor;
  }
  const sRGBColor color = mStrength > 0.0f ? Tint(aColor) : aColor;
  return (mValue >> 41) & 1 ? Invert(color) : color;
}

uint64_t CurrentBoost() { return sCurrent ? sCurrent->Value() : 0; }

sRGBColor BoostColor(const sRGBColor& aColor) {
  return sCurrent ? sCurrent->Apply(aColor) : aColor;
}

static bool MayUseEveryFont(uint64_t aBoost) { return (aBoost >> 42) & 1; }

bool MayUseEveryFont(const dom::Document* aPage) {
  // The copy that is printed has the page's style sheets, but not its number.
  const dom::Document* original = aPage->GetOriginalDocument();
  const dom::WindowContext* page =
      (original ? original : aPage)->GetWindowContext();
  return page && MayUseEveryFont(page->HilalBoost());
}

}  // namespace hilal

void dom::WindowContext::DidSet(FieldIndex<IDX_HilalBoost>,
                                uint64_t aOldValue) {
  if (GetHilalBoost() == aOldValue) {
    return;
  }
  const bool newFonts = hilal::MayUseEveryFont(GetHilalBoost()) !=
                        hilal::MayUseEveryFont(aOldValue);
  // Paint the page again, with the frames in it that belong to this process.
  GetBrowsingContext()->PreOrderWalk([newFonts](BrowsingContext* aContext) {
    nsIDocShell* docShell = aContext->GetDocShell();
    PresShell* presShell = docShell ? docShell->GetPresShell() : nullptr;
    if (!presShell) {
      return;
    }
    if (newFonts) {
      presShell->GetPresContext()->ForceReflowForFontInfoUpdate(false);
    }
    if (nsIFrame* root = presShell->GetRootFrame()) {
      root->InvalidateFrameSubtree();
    }
  });
}
