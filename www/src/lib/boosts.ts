// Shared Boosts, read from /api/boosts. The service checks what it stores,
// but names and pictures come from strangers, so the page checks them again
// before showing them.

export const BOOST_ID_RE = /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/;

// Same limits as www/api/boosts.ts.
const MAX_TEXT_LENGTH = 200;
const MAX_PREVIEW_LENGTH = 768 * 1024;
const MAX_ICON_LENGTH = 128 * 1024;

// Only pictures stored inline, so showing one never contacts another server.
const IMAGE_RE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

// Control and bidirectional formatting characters can make a name look like
// something else or reorder the text around it.
const UNSAFE_CHARS = /[\u0000-\u001f\u007f-\u009f؜‎‏‪-‮⁦-⁩]/g;

export type TextCase = "capitalize" | "uppercase" | "lowercase";

export interface BoostChanges {
  colors: boolean;
  invert: boolean;
  font: string | null;
  // Text size in percent, when it is not 100.
  size: number | null;
  textCase: TextCase | null;
  zapped: number;
  focus: boolean;
  css: boolean;
  nightOnly: boolean;
}

export interface SharedBoost {
  id: string;
  name: string;
  domain: string;
  author: string | null;
  icon: string | null;
  preview: string | null;
  changes: BoostChanges;
}

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value.replace(UNSAFE_CHARS, "").trim().slice(0, MAX_TEXT_LENGTH) || null;
}

function image(value: unknown, maxLength: number): string | null {
  return typeof value === "string" && value.length <= maxLength && IMAGE_RE.test(value) ? value : null;
}

function count(value: unknown) {
  return Array.isArray(value) ? value.length : 0;
}

function changesOf(data: Json): BoostChanges {
  const size = typeof data.sizeOverride === "number" && Number.isFinite(data.sizeOverride) ? Math.round(data.sizeOverride * 100) : 100;
  const textCase = data.textCaseOverride;
  // The first family of a CSS list such as "Inter, sans-serif".
  const font = text(data.fontFamily)?.split(",")[0].replace(/["']/g, "").trim() || null;
  return {
    colors: data.enableColorBoost === true,
    invert: data.smartInvert === true,
    font,
    size: size !== 100 && size > 0 ? size : null,
    textCase: textCase === "capitalize" || textCase === "uppercase" || textCase === "lowercase" ? textCase : null,
    zapped: count(data.zapSelectors),
    focus: count(data.focusSelectors) > 0,
    css: typeof data.customCSS === "string" && data.customCSS.trim() !== "",
    nightOnly: data.nightOnly === true,
  };
}

// Turns what /api/boosts/{id} returns into what the site shows, or null if it
// is not a Boost share.
export function readSharedBoost(id: string, stored: unknown): SharedBoost | null {
  if (!isObject(stored) || !isObject(stored.data) || !isObject(stored.data.shared)) return null;
  const shared = stored.data.shared;
  const name = text(shared.name);
  const domain = typeof shared.domain === "string" ? shared.domain.toLowerCase() : "";
  if (shared.type !== "boost" || !name || !/^[a-z0-9.-]{1,253}$/.test(domain) || !domain.includes(".")) {
    return null;
  }
  return {
    id,
    name,
    domain,
    author: text(shared.author) ?? text(stored.name),
    icon: image(shared.icon, MAX_ICON_LENGTH),
    preview: image(shared.preview, MAX_PREVIEW_LENGTH),
    changes: changesOf(isObject(shared.boostData) ? shared.boostData : {}),
  };
}

export async function fetchSharedBoost(id: string, signal?: AbortSignal): Promise<SharedBoost> {
  const upper = id.toUpperCase();
  if (!BOOST_ID_RE.test(upper)) throw new Error("not a Boost id");
  const response = await fetch(`/api/boosts/${upper}`, { signal, credentials: "omit" });
  if (!response.ok) throw new Error(`Boost ${upper}: ${response.status}`);
  const boost = readSharedBoost(upper, await response.json());
  if (!boost) throw new Error(`Boost ${upper} is not a Boost share`);
  return boost;
}
