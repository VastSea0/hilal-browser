import { parseHex, toOklab } from "./color";

// The site's colors come from one accent color, as in the browser: tokens.css,
// a copy of the browser's, builds all of them from the accent's hue and chroma.

export type ThemeMode = "light" | "dark";

// The named colors of HilalColors.sys.mjs.
export const ACCENTS = {
  blue: "#37adff",
  turquoise: "#00c79a",
  green: "#51cd00",
  yellow: "#ffcb00",
  orange: "#ff9f00",
  red: "#ff613d",
  pink: "#ff4bda",
  purple: "#af51f5",
} as const;

export type AccentName = keyof typeof ACCENTS;

export const DEFAULT_ACCENT: AccentName = "blue";

const STORAGE_THEME = "hilal-theme";
const STORAGE_ACCENT = "hilal-accent";
// Read by the inline script in index.html, so the first paint already has
// the visitor's colors.
const STORAGE_ACCENT_HC = "hilal-accent-hc";

export function isAccentName(value: unknown): value is AccentName {
  return typeof value === "string" && value in ACCENTS;
}

// Hue and chroma the tokens are built from. Chroma never drops below 0.14, so
// grayish accents still give a tinted theme.
export function accentHueChroma(hex: string): { h: number; c: number } {
  const [, a, b] = toOklab(parseHex(hex));
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { h: h < 0 ? h + 360 : h, c: Math.max(Math.hypot(a, b), 0.14) };
}

export function storedTheme(): ThemeMode | null {
  try {
    const value = localStorage.getItem(STORAGE_THEME);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function systemTheme(): ThemeMode {
  return typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function saveTheme(mode: ThemeMode) {
  try {
    localStorage.setItem(STORAGE_THEME, mode);
  } catch {}
}

export function applyTheme(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode;
}

// The browser's own toolbar color on mobile: the surface token, final value.
export function syncThemeColor(mode: ThemeMode, hex: string) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const { h } = accentHueChroma(hex);
  meta.setAttribute(
    "content",
    mode === "dark" ? `oklch(0.235 0.022 ${h.toFixed(1)})` : `oklch(0.99 0.006 ${h.toFixed(1)})`
  );
}

export function storedAccent(): AccentName {
  try {
    const value = localStorage.getItem(STORAGE_ACCENT);
    return isAccentName(value) ? value : DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

export function saveAccent(name: AccentName) {
  try {
    localStorage.setItem(STORAGE_ACCENT, name);
    const { h, c } = accentHueChroma(ACCENTS[name]);
    localStorage.setItem(STORAGE_ACCENT_HC, `${h.toFixed(1)} ${c.toFixed(3)}`);
  } catch {}
}

// Sets the accent. index.css animates the hue, so it is moved to the
// equivalent angle nearest the current one: the colors then glide the short
// way round the wheel instead of through every hue in between.
export function applyAccent(hex: string) {
  const root = document.documentElement;
  const { h, c } = accentHueChroma(hex);
  const current = parseFloat(getComputedStyle(root).getPropertyValue("--hilal-hue"));
  let next = h;
  if (Number.isFinite(current)) {
    next = h + 360 * Math.round((current - h) / 360);
  }
  root.style.setProperty("--hilal-hue", next.toFixed(2));
  root.style.setProperty("--hilal-chroma", c.toFixed(3));
}
