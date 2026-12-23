// The site's colors come from one accent color, the same way Hilal's chrome
// gets them: index.css builds every Material token from the accent's OKLCH
// hue and chroma with the tones of MaterialYouTheme.applyTheme in
// changes/browser/components/hilal/content/HilalShell.js. Keep the two in step.

export type ThemeMode = "light" | "dark";

// The workspace colors of HilalWorkspaces.js, in the order the browser offers
// them.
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

export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const r = lin((n >> 16) & 255);
  const g = lin((n >> 8) & 255);
  const b = lin(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: Math.sqrt(A * A + B * B), h };
}

// Hue and chroma the tokens are built from. Like the browser, chroma never
// drops below 0.14, so grayish accents still give a tinted theme.
export function accentHueChroma(hex: string): { h: number; c: number } {
  const { c, h } = hexToOklch(hex);
  return { h, c: Math.max(c, 0.14) };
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
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
}

// The browser's own toolbar color on mobile: the surface token, final value.
export function syncThemeColor(mode: ThemeMode, hex: string) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const { h } = accentHueChroma(hex);
  meta.setAttribute(
    "content",
    mode === "dark" ? `oklch(0.12 0.015 ${h.toFixed(1)})` : `oklch(0.98 0.008 ${h.toFixed(1)})`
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

// Sets the accent. index.css animates --accent-h, so the hue is moved to the
// equivalent angle nearest the current one: the colors then glide the short
// way round the wheel instead of through every hue in between.
export function applyAccent(hex: string) {
  const root = document.documentElement;
  const { h, c } = accentHueChroma(hex);
  const current = parseFloat(getComputedStyle(root).getPropertyValue("--accent-h"));
  let next = h;
  if (Number.isFinite(current)) {
    next = h + 360 * Math.round((current - h) / 360);
  }
  root.style.setProperty("--accent-h", next.toFixed(2));
  root.style.setProperty("--accent-c", c.toFixed(3));
}
