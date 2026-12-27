import { fromHsl, fromOklab, parseHex, toHex, toOklab, type Channels } from "../lib/color";

export type TextCase = "none" | "capitalize" | "uppercase" | "lowercase";

// A Boost as the editor of the demo changes it. Hue is in degrees; the other
// numbers go from 0 to 1, and 1 is the normal size.
export interface Boost {
  colors: boolean;
  hue: number;
  vividness: number;
  strength: number;
  brightness: number;
  colorBrowser: boolean;
  invert: boolean;
  font: string;
  size: number;
  textCase: TextCase;
  zapped: string[];
}

// Light colors take a hue this many degrees further on the wheel, as in a new
// Boost of the browser.
export const LIGHT_HUE = 55;

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function rotate([l, a, b]: Channels, radians: number): Channels {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return [l, a * cos - b * sin, a * sin + b * cos];
}

function tint(rgb: Channels, { hue, vividness, strength, brightness }: Boost): Channels {
  const [lightness, a, b] = toOklab(rgb);
  const dark = toOklab(fromHsl(hue, vividness, mix(0.1, 1, brightness)));
  const light = rotate(dark, (LIGHT_HUE * Math.PI) / 180);

  const half = clamp(0.5 - strength * 0.45, 0.05, 0.5);
  const step = clamp((lightness - 0.5 + half) / (2 * half), 0, 1);
  const t = step * step * (3 - 2 * step);
  const amount = strength * strength;
  const difference = dark[0] - lightness;
  const color: Channels = [
    lightness + difference * amount * 0.5,
    mix(a, mix(dark[1], light[1], t), strength),
    mix(b, mix(dark[2], light[2], t), strength),
  ];
  return fromOklab(rotate(color, (difference > 0 ? -0.25 : 0.25) * amount));
}

function invert(rgb: Channels): Channels {
  const [lightness, a, b] = toOklab(rgb);
  const opposite = (1.05 * (0.0048 + 0.05)) / (lightness ** 3 + 0.05) - 0.05;
  return fromOklab([Math.cbrt(clamp(opposite, 0, 1)), a, b]);
}

// What becomes of a color on a page with a Boost. The same calculation as in
// changes/browser/components/hilal/boosts/BoostColors.cpp, which explains it.
export function recolor(hex: string, boost: Boost): string {
  let rgb = parseHex(hex);
  if (boost.colors) rgb = tint(rgb, boost);
  if (boost.invert) rgb = invert(rgb);
  return toHex(rgb);
}
