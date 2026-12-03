import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useI18n } from "../i18n";
import { useAppearance } from "../lib/appearance";
import { useReleases } from "../lib/releases";
import { ACCENTS, accentHueChroma } from "../lib/theme";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape } from "../ui/Shape";
import { useActiveWorkspace } from "./BrowserReplica";
import { WORKSPACES } from "./workspaces";

// Interactive model of Hilal's window, Boosts menu and Material 3 Expressive
// Boost editor (hilal-boost-editor.inc.xhtml, hilal-boosts.css, HilalShell.js),
// running live on a Wikipedia article with NASA public-domain photographs.

type Font = "original" | "serif" | "georgia" | "rounded" | "mono";
type TextCase = "none" | "capitalize" | "uppercase" | "lowercase";
type ZapId = "header" | "toolbar" | "langs" | "hatnote" | "infobox";
type PresetId = "calm" | "night" | "type" | "custom";
type SnippetId = "refs" | "edits" | "spacing" | "cards";

interface BoostState {
  colors: boolean;
  hue: number;
  strength: number;
  invert: boolean;
  tintBrowser: boolean;
  contrast: number;
  brightness: number;
  saturation: number;
  font: Font;
  size: number;
  textCase: TextCase;
  nightOnly?: boolean;
}

const UNBOOSTED: BoostState = {
  colors: false,
  hue: 210,
  strength: 0.65,
  invert: false,
  tintBrowser: false,
  contrast: 0.72,
  brightness: 0.5,
  saturation: 0.5,
  font: "original",
  size: 100,
  textCase: "none",
};

const INITIAL_PRESETS: Record<PresetId, { state: BoostState; zapped: ZapId[]; focus: boolean }> = {
  calm: {
    state: {
      colors: true,
      hue: 168,
      strength: 0.68,
      invert: false,
      tintBrowser: true,
      contrast: 0.72,
      brightness: 0.5,
      saturation: 0.5,
      font: "original",
      size: 100,
      textCase: "none",
    },
    zapped: [],
    focus: false,
  },
  night: {
    state: {
      colors: true,
      hue: 282,
      strength: 0.66,
      invert: true,
      tintBrowser: true,
      contrast: 0.76,
      brightness: 0.48,
      saturation: 0.5,
      font: "original",
      size: 100,
      textCase: "none",
      nightOnly: true,
    },
    zapped: [],
    focus: false,
  },
  type: {
    state: {
      colors: false,
      hue: 72,
      strength: 0.45,
      invert: false,
      tintBrowser: false,
      contrast: 0.72,
      brightness: 0.5,
      saturation: 0.5,
      font: "serif",
      size: 115,
      textCase: "none",
    },
    zapped: ["header", "hatnote"],
    focus: false,
  },
  custom: {
    state: { ...UNBOOSTED, colors: true, hue: 235, strength: 0.62, tintBrowser: true },
    zapped: [],
    focus: false,
  },
};

const SNIPPET_RULES: Record<SnippetId, string> = {
  refs: ".wiki-ref { display: none; }",
  edits: ".wiki-edit { display: none; }",
  spacing: ".wiki-prose p { line-height: 1.88; }",
  cards: ".wiki-infobox { border-radius: 14px; overflow: hidden; }",
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function palette(s: BoostState): CSSProperties {
  const h = s.hue.toFixed(0);
  const hLink = ((s.hue + 18) % 360).toFixed(0);
  const k = s.strength;
  const bShift = (s.brightness - 0.5) * 0.08;
  const cDelta = (s.contrast - 0.72) * 0.16;

  let vars: Record<string, string>;
  if (s.colors && !s.invert) {
    const bgL = clamp(0.972 + bShift, 0.93, 0.99);
    const boxL = clamp(bgL - 0.042, 0.88, 0.95);
    const textL = clamp(0.25 - cDelta, 0.15, 0.32);
    const mutedL = clamp(0.41 - cDelta * 0.5, 0.32, 0.45);
    vars = {
      "--site-bg": `oklch(${bgL.toFixed(3)} ${(0.028 * k).toFixed(3)} ${h})`,
      "--site-text": `oklch(${textL.toFixed(3)} ${(0.045 * k).toFixed(3)} ${h})`,
      "--site-muted": `oklch(${mutedL.toFixed(3)} ${(0.05 * k).toFixed(3)} ${h})`,
      "--site-heading": `oklch(${clamp(textL - 0.05, 0.12, 0.28).toFixed(3)} ${(0.075 * k).toFixed(3)} ${h})`,
      "--site-link": `oklch(0.41 ${(0.05 + 0.12 * k).toFixed(3)} ${hLink})`,
      "--site-box": `oklch(${boxL.toFixed(3)} ${(0.044 * k).toFixed(3)} ${h})`,
      "--site-line": `oklch(${clamp(bgL - 0.12, 0.78, 0.88).toFixed(3)} ${(0.048 * k).toFixed(3)} ${h})`,
    };
  } else if (s.colors && s.invert) {
    const bgL = clamp(0.19 + bShift, 0.14, 0.24);
    const boxL = clamp(bgL + 0.048, 0.19, 0.29);
    const textL = clamp(0.91 + cDelta * 0.5, 0.86, 0.96);
    const mutedL = clamp(0.75 + cDelta * 0.35, 0.7, 0.82);
    vars = {
      "--site-bg": `oklch(${bgL.toFixed(3)} ${(0.032 * k).toFixed(3)} ${h})`,
      "--site-text": `oklch(${textL.toFixed(3)} ${(0.022 * k).toFixed(3)} ${h})`,
      "--site-muted": `oklch(${mutedL.toFixed(3)} ${(0.035 * k).toFixed(3)} ${h})`,
      "--site-heading": `oklch(0.965 ${(0.025 * k).toFixed(3)} ${h})`,
      "--site-link": `oklch(0.81 ${(0.045 + 0.1 * k).toFixed(3)} ${hLink})`,
      "--site-box": `oklch(${boxL.toFixed(3)} ${(0.042 * k).toFixed(3)} ${h})`,
      "--site-line": `oklch(${clamp(bgL + 0.145, 0.29, 0.4).toFixed(3)} ${(0.042 * k).toFixed(3)} ${h})`,
    };
  } else if (s.invert) {
    vars = {
      "--site-bg": "#14161a",
      "--site-text": "#eaecf0",
      "--site-muted": "#a9b1bc",
      "--site-heading": "#ffffff",
      "--site-link": "#8cb4ff",
      "--site-box": "#1e2127",
      "--site-line": "#323741",
    };
  } else {
    vars = {
      "--site-bg": "#ffffff",
      "--site-text": "#202122",
      "--site-muted": "#54595d",
      "--site-heading": "#101418",
      "--site-link": "#3366cc",
      "--site-box": "#f8f9fa",
      "--site-line": "#dadde3",
    };
  }
  return vars as CSSProperties;
}

function frameOverrides(s: BoostState, dark: boolean): CSSProperties {
  if (!s.colors || !s.tintBrowser) {
    return {
      "--demo-frame": "var(--frame)",
      "--demo-frame-end": "var(--frame-end)",
      "--demo-on-frame": "var(--on-frame)",
      "--demo-on-frame-variant": "var(--on-frame-variant)",
      "--demo-field": "var(--field)",
      "--demo-tonal": "var(--md-sys-color-secondary-container)",
      "--demo-on-tonal": "var(--md-sys-color-on-secondary-container)",
    } as CSSProperties;
  }
  const h = s.hue.toFixed(0);
  const hEnd = ((s.hue + 20) % 360).toFixed(0);
  const k = clamp(s.strength, 0.35, 1);
  if (dark) {
    return {
      "--demo-frame": `oklch(0.215 ${(0.032 * k).toFixed(3)} ${h})`,
      "--demo-frame-end": `oklch(0.18 ${(0.044 * k).toFixed(3)} ${hEnd})`,
      "--demo-on-frame": `oklch(0.95 0.012 ${h})`,
      "--demo-on-frame-variant": `oklch(0.8 0.022 ${h})`,
      "--demo-field": "oklch(1 0 0 / 0.08)",
      "--demo-tonal": `oklch(0.32 ${(0.06 * k).toFixed(3)} ${h})`,
      "--demo-on-tonal": `oklch(0.92 0.03 ${h})`,
    } as CSSProperties;
  }
  return {
    "--demo-frame": `oklch(0.935 ${(0.036 * k).toFixed(3)} ${h})`,
    "--demo-frame-end": `oklch(0.908 ${(0.05 * k).toFixed(3)} ${hEnd})`,
    "--demo-on-frame": `oklch(0.22 0.024 ${h})`,
    "--demo-on-frame-variant": `oklch(0.4 0.032 ${h})`,
    "--demo-field": "oklch(1 0 0 / 0.56)",
    "--demo-tonal": `oklch(0.87 ${(0.055 * k).toFixed(3)} ${h})`,
    "--demo-on-tonal": `oklch(0.18 ${(0.07 * k).toFixed(3)} ${h})`,
  } as CSSProperties;
}

const FONT_STACKS: Record<Font, { body: string; heading: string; rond?: boolean }> = {
  original: {
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    heading: '"Linux Libertine", Georgia, "Times New Roman", serif',
  },
  serif: {
    body: 'Charter, "Iowan Old Style", Georgia, serif',
    heading: 'Charter, "Iowan Old Style", Georgia, serif',
  },
  georgia: {
    body: 'Georgia, "Times New Roman", serif',
    heading: 'Georgia, "Times New Roman", serif',
  },
  rounded: {
    body: "var(--font-sans)",
    heading: "var(--font-sans)",
    rond: true,
  },
  mono: {
    body: "var(--font-mono)",
    heading: "var(--font-mono)",
  },
};

function scopeCustomCss(raw: string, scopeAttr: string): string {
  const cleaned = raw
    .replace(/<\/?style[^>]*>/gi, "")
    .replace(/@import[^;]*;?/gi, "")
    .replace(/url\s*\([^)]*\)/gi, "none");
  const out: string[] = [];
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = ruleRe.exec(cleaned)) !== null) {
    const selectors = match[1]
      .split(",")
      .map(sel => sel.trim())
      .filter(sel => sel && !sel.startsWith("@"))
      .map(sel => `[data-boost-wiki="${scopeAttr}"] ${sel}`)
      .join(", ");
    if (selectors) out.push(`${selectors} { ${match[2]} }`);
  }
  return out.join("\n");
}

function WindowDots({ os }: { os: string }) {
  if (os !== "macos") return null;
  return (
    <div className="flex shrink-0 items-center gap-2 ps-1" aria-hidden="true">
      <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
      <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
      <span className="h-3 w-3 rounded-full bg-[#28c840]" />
    </div>
  );
}

function CaptionButtons({ os }: { os: string }) {
  if (os === "macos") return null;
  return (
    <div className="ms-1 flex items-center gap-2.5 text-[var(--demo-on-frame-variant)]" aria-hidden="true">
      <span className="h-px w-2.5 bg-current" />
      <span className="h-2.5 w-2.5 rounded-[2px] border border-current" />
      <Icon name="close" size={16} />
    </div>
  );
}

const PINNED_TILES = [
  { label: "W", bg: "#f8f9fa", fg: "#101418", serif: true },
  { label: "GH", bg: "#24292f", fg: "#ffffff" },
  { label: "M", bg: "#1b1b1b", fg: "#8cb4ff" },
  { label: "Y", bg: "#ff6600", fg: "#ffffff" },
];

function Zappable({
  id,
  zapMode,
  zapped,
  hiddenByFocus,
  onZap,
  label,
  zapWord,
  className = "",
  children,
}: {
  id: ZapId;
  zapWord: string;
  zapMode: boolean;
  zapped: Set<ZapId>;
  hiddenByFocus?: boolean;
  onZap: (id: ZapId) => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  if (zapped.has(id) || hiddenByFocus) return null;
  const interactive = zapMode
    ? {
        role: "button" as const,
        tabIndex: 0,
        "aria-label": `${zapWord}: ${label}`,
        onClick: () => onZap(id),
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onZap(id);
          }
        },
      }
    : {};
  return (
    <div
      {...interactive}
      className={`${className} ${
        zapMode
          ? "cursor-crosshair rounded-[6px] outline-2 outline-offset-2 outline-dashed outline-[#e5484d]/55 transition-[outline-color,background-color] hover:bg-[#e5484d]/10 hover:outline-[#e5484d] focus-visible:outline-[#e5484d]"
          : ""
      }`}
    >
      {children}
    </div>
  );
}

function WikiLink({ children }: { children: ReactNode }) {
  return (
    <span className="decoration-1 underline-offset-2 hover:underline" style={{ color: "var(--site-link)" }}>
      {children}
    </span>
  );
}

function WikiRef({ n }: { n: number }) {
  return (
    <sup className="wiki-ref ms-0.5 text-[0.72em] font-normal select-none" style={{ color: "var(--site-link)" }}>
      [{n}]
    </sup>
  );
}

function BoostsMenuPopover({
  anchor,
  domain,
  activePreset,
  presets,
  onTogglePreset,
  onEditPreset,
  onNewBoost,
  onClose,
}: {
  anchor: "bar" | "editor";
  domain: string;
  activePreset: PresetId | null;
  presets: Record<PresetId, { state: BoostState; zapped: ZapId[]; focus: boolean }>;
  onTogglePreset: (id: PresetId) => void;
  onEditPreset: (id: PresetId) => void;
  onNewBoost: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const e = t.boosts.editor;
  const items: PresetId[] = ["calm", "night", "type"];
  const posClass =
    anchor === "editor"
      ? "end-3 top-16 lg:end-4 lg:top-16"
      : "start-2 top-14 xl:top-[5.5rem]";

  return (
    <>
      <div className="fixed inset-0 z-20" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-label={e.menuTitle}
        className={`absolute ${posClass} z-30 flex w-[min(18.75rem,calc(100%-1rem))] flex-col gap-2 rounded-[24px] bg-surface-container p-2 text-on-surface shadow-[0_24px_48px_-12px_rgb(0_0_0/0.42)] ring-1 ring-outline-variant/60`}
      >
        <div className="flex items-center gap-3 px-2 pt-1.5 pb-0.5">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center text-on-primary-container">
            <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary-container" />
            <Icon name="bolt-fill" size={21} className="relative" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-title-md leading-tight font-semibold">{e.menuTitle}</p>
            <p className="truncate text-body-sm text-on-surface-variant">{domain}</p>
          </div>
          <button type="button" className="icon-btn icon-btn-s state" aria-label={t.nav.closeMenu} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="seglist">
          {items.map(id => {
            const entry = presets[id];
            const isOn = activePreset === id;
            const dotColor = entry.state.colors
              ? `oklch(0.65 0.16 ${entry.state.hue.toFixed(0)})`
              : "var(--md-sys-color-outline)";
            return (
              <div key={id} className="flex items-center gap-1 pe-1.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  onClick={() => onTogglePreset(id)}
                  className="state flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[inherit] ps-3.5 pe-2 text-start text-[13.5px] font-medium"
                >
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
                    style={{ background: dotColor }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{e.presets[id]}</span>
                  {entry.state.nightOnly && (
                    <span title={e.nightOnly} className="text-on-surface-variant">
                      <Icon name="dark_mode" size={16} />
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-200 ${
                      isOn ? "bg-primary" : "bg-surface-highest shadow-[inset_0_0_0_2px_var(--md-sys-color-outline)]"
                    }`}
                  >
                    <span
                      className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ease-spring-fast ${
                        isOn
                          ? "start-[21px] h-[18px] w-[18px] bg-on-primary"
                          : "start-[5px] h-[14px] w-[14px] bg-outline"
                      }`}
                    />
                  </span>
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-s state"
                  aria-label={`${e.editBoost}: ${e.presets[id]}`}
                  title={e.editBoost}
                  onClick={() => onEditPreset(id)}
                >
                  <Icon name="edit" size={18} />
                </button>
              </div>
            );
          })}
        </div>

        <button type="button" className="btn btn-tonal state w-full !h-11" onClick={onNewBoost}>
          <Icon name="add" size={19} />
          {e.newBoost}
        </button>
      </div>
    </>
  );
}

function WikipediaArticle({
  scopeId,
  state,
  zapMode,
  focusMode,
  zapped,
  onZap,
  onExitFocus,
}: {
  scopeId: string;
  state: BoostState;
  zapMode: boolean;
  focusMode: boolean;
  zapped: Set<ZapId>;
  onZap: (id: ZapId) => void;
  onExitFocus: () => void;
}) {
  const { t } = useI18n();
  const a = t.boosts.article;
  const e = t.boosts.editor;
  const fonts = FONT_STACKS[state.font];
  const style: CSSProperties = {
    ...palette(state),
    fontFamily: fonts.body,
    fontSize: `${(14.5 * state.size) / 100}px`,
    textTransform: state.textCase,
    fontVariationSettings: fonts.rond ? '"ROND" 100' : undefined,
  };
  const headingStyle: CSSProperties = {
    fontFamily: fonts.heading,
    fontVariationSettings: fonts.rond ? '"ROND" 100' : "normal",
  };
  const mediaFilter =
    Math.abs(state.saturation - 0.5) > 0.02 ? `saturate(${(0.2 + state.saturation * 1.6).toFixed(2)})` : undefined;
  const zapProps = { zapMode, zapped, onZap, zapWord: e.zap };

  return (
    <div
      data-boost-wiki={scopeId}
      className="min-w-0 flex-1 overflow-hidden rounded-[14px] transition-[background-color,color] duration-300 lg:h-[744px] lg:overflow-y-auto lg:[scrollbar-width:thin]"
      style={{
        ...style,
        background: "var(--site-bg)",
        color: "var(--site-text)",
        boxShadow: "var(--page-shadow)",
      }}
    >
      <Zappable id="header" label={a.wordmark} hiddenByFocus={focusMode} {...zapProps}>
        <header
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6"
          style={{ borderColor: "var(--site-line)" }}
        >
          <div className="flex items-center gap-2.5" style={{ textTransform: "none" }}>
            <Icon name="menu" size={18} className="opacity-70" />
            <div className="leading-none">
              <span
                className="block text-[1.06em] tracking-[0.06em]"
                style={{ fontFamily: '"Linux Libertine", Georgia, "Times New Roman", serif', color: "var(--site-heading)" }}
              >
                {a.wordmark}
              </span>
              <span className="mt-0.5 block text-[0.68em]" style={{ color: "var(--site-muted)" }}>
                {a.tagline}
              </span>
            </div>
          </div>

          <div
            className="hidden h-7 min-w-[9.5rem] flex-1 max-w-[14rem] items-center gap-1.5 rounded-[3px] border px-2 text-[0.78em] sm:flex"
            style={{ borderColor: "var(--site-line)", background: "var(--site-box)", color: "var(--site-muted)" }}
            aria-hidden="true"
          >
            <Icon name="search" size={14} />
            <span className="truncate">{a.searchPlaceholder}</span>
          </div>

          <div className="flex items-center gap-3 text-[0.78em]">
            {a.userLinks.map(item => (
              <WikiLink key={item}>{item}</WikiLink>
            ))}
          </div>
        </header>
      </Zappable>

      {focusMode && (
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-2 text-[0.8em] sm:px-6"
          style={{ borderColor: "var(--site-line)", background: "var(--site-box)", color: "var(--site-muted)" }}
        >
          <span className="flex items-center gap-1.5">
            <Icon name="center_focus_strong" size={15} />
            {e.focusHint}
          </span>
          <button
            type="button"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--site-link)" }}
            onClick={onExitFocus}
          >
            {e.exitFocus}
          </button>
        </div>
      )}

      <div className={`px-4 py-4 sm:px-6 sm:py-5 ${focusMode ? "mx-auto max-w-[58ch]" : ""}`}>
        <div className="flex items-baseline justify-between gap-3 border-b pb-1.5" style={{ borderColor: "var(--site-line)" }}>
          <h3 className="text-[1.85em] leading-tight font-normal" style={{ ...headingStyle, color: "var(--site-heading)" }}>
            {a.title}
          </h3>
          <Zappable id="langs" label={a.languages} hiddenByFocus={focusMode} {...zapProps}>
            <span className="inline-flex items-center gap-1 text-[0.82em] font-medium" style={{ color: "var(--site-link)" }}>
              <Icon name="translate" size={15} />
              {a.languages}
            </span>
          </Zappable>
        </div>

        <Zappable id="toolbar" label={a.pageTabs[0]} hiddenByFocus={focusMode} {...zapProps}>
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b py-1.5 text-[0.8em]"
            style={{ borderColor: "var(--site-line)" }}
          >
            <div className="flex items-center gap-3.5">
              <span
                className="-mb-[7px] border-b-2 pb-1.5 font-medium"
                style={{ borderColor: "var(--site-heading)", color: "var(--site-heading)" }}
              >
                {a.pageTabs[0]}
              </span>
              <WikiLink>{a.pageTabs[1]}</WikiLink>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="font-medium" style={{ color: "var(--site-heading)" }}>
                {a.viewTabs[0]}
              </span>
              <WikiLink>{a.viewTabs[1]}</WikiLink>
              <span className="hidden min-[440px]:inline">
                <WikiLink>{a.viewTabs[2]}</WikiLink>
              </span>
            </div>
          </div>
        </Zappable>

        <p className="mt-2 text-[0.78em]" style={{ color: "var(--site-muted)" }}>
          {a.siteSub}
        </p>

        <Zappable id="hatnote" label={a.hatnoteLink} hiddenByFocus={focusMode} className="mt-2.5" {...zapProps}>
          <p className="ps-4 text-[0.88em] italic" style={{ color: "var(--site-muted)" }}>
            {a.hatnotePrefix}
            <WikiLink>{a.hatnoteLink}</WikiLink>
            {a.hatnoteSuffix}
          </p>
        </Zappable>

        <div className="wiki-prose mt-3.5 leading-[1.65] after:clear-both after:block after:content-['']">
          <Zappable
            id="infobox"
            label={a.infoboxTitle}
            hiddenByFocus={focusMode}
            className="mb-4 sm:float-end sm:ms-5 sm:mb-3 sm:w-[13.75rem]"
            {...zapProps}
          >
            <aside
              className="wiki-infobox border p-2.5 text-[0.8em] leading-snug"
              style={{ borderColor: "var(--site-line)", background: "var(--site-box)" }}
            >
              <p className="pb-2 text-center text-[1.08em] font-bold" style={{ color: "var(--site-heading)" }}>
                {a.infoboxTitle}
              </p>
              <figure className="space-y-1.5" style={{ textTransform: "none" }}>
                <img
                  src="/media/crescent-horizon.webp"
                  width={480}
                  height={360}
                  alt={a.horizonCaption}
                  style={{ filter: mediaFilter }}
                  className="block aspect-[4/3] w-full rounded-[2px] bg-black object-cover"
                />
                <figcaption className="text-[0.92em]" style={{ color: "var(--site-muted)", textTransform: state.textCase }}>
                  {a.horizonCaption}
                </figcaption>
              </figure>

              <div
                className="mt-2.5 grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2.5 border-t pt-2.5"
                style={{ borderColor: "var(--site-line)", textTransform: "none" }}
              >
                <img
                  src="/media/crescent-lro.webp"
                  width={420}
                  height={420}
                  alt={a.lroCaption}
                  style={{ filter: mediaFilter }}
                  className="block aspect-square w-full rounded-[2px] bg-black object-cover"
                />
                <p className="text-[0.92em]" style={{ color: "var(--site-muted)", textTransform: state.textCase }}>
                  {a.lroCaption}
                </p>
              </div>

              <dl className="mt-2.5 space-y-1.5 border-t pt-2" style={{ borderColor: "var(--site-line)" }}>
                {a.facts.map(([term, val]) => (
                  <div key={term} className="grid grid-cols-[5.2rem_minmax(0,1fr)] gap-1.5">
                    <dt className="font-semibold" style={{ color: "var(--site-heading)" }}>
                      {term}
                    </dt>
                    <dd style={{ color: "var(--site-text)" }}>{val}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </Zappable>

          <p>
            {a.leadStart}
            <strong className="font-bold" style={{ color: "var(--site-heading)" }}>
              {a.leadTerm}
            </strong>
            <span style={{ color: "var(--site-muted)", textTransform: "none" }}>{a.leadIpa}</span>
            {a.leadMid}
            <WikiLink>{a.leadLink1}</WikiLink>
            {a.leadMid2}
            <WikiLink>{a.leadLink2}</WikiLink>
            {a.leadEnd}
            <WikiRef n={1} />
          </p>

          <p className="mt-3">
            {a.p2Start}
            <WikiLink>{a.p2Link1}</WikiLink>
            {a.p2Mid}
            <WikiLink>{a.p2Link2}</WikiLink>
            {a.p2End}
            <WikiRef n={2} />
          </p>

          <h4
            className="mt-5 flex items-baseline gap-2 border-b pb-1 text-[1.3em] leading-snug font-normal"
            style={{ ...headingStyle, borderColor: "var(--site-line)", color: "var(--site-heading)" }}
          >
            <span>{a.subhead1}</span>
            <span className="wiki-edit font-sans text-[0.62em] font-normal" style={{ color: "var(--site-muted)" }}>
              [<WikiLink>{a.editWord}</WikiLink>]
            </span>
          </h4>

          <p className="mt-2.5">
            {a.p3Start}
            <WikiLink>{a.p3Link1}</WikiLink>
            {a.p3Mid}
            <WikiLink>{a.p3Link2}</WikiLink>
            {a.p3End}
            <WikiRef n={3} />
          </p>

          <h4
            className="mt-5 flex items-baseline gap-2 border-b pb-1 text-[1.3em] leading-snug font-normal"
            style={{ ...headingStyle, borderColor: "var(--site-line)", color: "var(--site-heading)" }}
          >
            <span>{a.subhead2}</span>
            <span className="wiki-edit font-sans text-[0.62em] font-normal" style={{ color: "var(--site-muted)" }}>
              [<WikiLink>{a.editWord}</WikiLink>]
            </span>
          </h4>

          <p className="mt-2.5">
            {a.p4Start}
            <WikiLink>{a.p4Link1}</WikiLink>
            {a.p4Mid}
            <WikiLink>{a.p4Link2}</WikiLink>
            {a.p4End}
            <WikiRef n={4} />
          </p>
        </div>
      </div>
    </div>
  );
}

function ColorWheel({
  hue,
  strength,
  animated,
  onChange,
  label,
}: {
  hue: number;
  strength: number;
  animated: boolean;
  onChange: (hue: number, strength: number) => void;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pick = (event: PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI;
    const innerRadius = rect.width * 0.41;
    const distance = Math.min(1, Math.hypot(x, y) / innerRadius);
    onChange((angle + 360) % 360, Math.max(0.18, distance));
  };
  const onKey = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 30 : 10;
    if (event.key === "ArrowRight") onChange((hue + step) % 360, strength);
    else if (event.key === "ArrowLeft") onChange((hue - step + 360) % 360, strength);
    else if (event.key === "ArrowUp") onChange(hue, Math.min(1, strength + 0.1));
    else if (event.key === "ArrowDown") onChange(hue, Math.max(0.18, strength - 0.1));
    else return;
    event.preventDefault();
  };

  const rad = (hue * Math.PI) / 180;
  const rPct = strength * 39;
  const x = 50 + Math.sin(rad) * rPct;
  const y = 50 - Math.cos(rad) * rPct;

  const secHue = (hue + 26) % 360;
  const secRad = (secHue * Math.PI) / 180;
  const secR = Math.max(0.22, strength * 0.68) * 39;
  const secX = 50 + Math.sin(secRad) * secR;
  const secY = 50 - Math.cos(secRad) * secR;

  const conic = [
    "hsl(0 85% 58%)",
    "hsl(36 90% 55%)",
    "hsl(72 85% 50%)",
    "hsl(108 70% 48%)",
    "hsl(144 70% 45%)",
    "hsl(180 75% 45%)",
    "hsl(216 85% 58%)",
    "hsl(252 80% 62%)",
    "hsl(288 75% 58%)",
    "hsl(324 80% 58%)",
    "hsl(360 85% 58%)",
  ].join(", ");

  const dotMotion = animated ? "transition-[left,top,background-color] duration-350 ease-spring-fast" : "";

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={Math.round(hue)}
      aria-valuetext={`${Math.round(hue)}°`}
      onKeyDown={onKey}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
      className="group relative mx-auto aspect-square w-36 touch-none rounded-full"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full shadow-[0_0_0_5px_var(--md-sys-color-surface-container-high)]"
        style={{
          background: `radial-gradient(closest-side, var(--md-sys-color-surface-container-low) 0%, transparent 100%), conic-gradient(from 10deg, ${conic})`,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-on-surface/40 opacity-0 transition-opacity duration-200 group-hover:opacity-75 group-focus-visible:opacity-75"
        style={{ width: `${rPct * 2}%`, height: `${rPct * 2}%` }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-surface shadow-[0_1px_4px_rgb(0_0_0/0.32)] ${dotMotion}`}
        style={{
          left: `${secX}%`,
          top: `${secY}%`,
          background: `oklch(0.68 ${(0.14 * strength).toFixed(3)} ${secHue.toFixed(0)})`,
        }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-[4px] border-surface shadow-[0_2px_8px_rgb(0_0_0/0.36)] ${dotMotion}`}
        style={{
          left: `${x}%`,
          top: `${y}%`,
          background: `oklch(0.7 ${(0.17 * strength).toFixed(3)} ${hue.toFixed(0)})`,
        }}
      />
    </div>
  );
}

function ExpressiveSlider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-label-md font-medium text-on-surface-variant">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{Math.round(pct)}%</span>
      </span>
      <span className="relative flex h-7 items-center">
        <span className="pointer-events-none relative h-3.5 w-full overflow-hidden rounded-full bg-secondary-container" aria-hidden="true">
          <span className="block h-full rounded-e-[2px] bg-primary" style={{ width: `${pct}%` }} />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-7 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_0_3px_var(--md-sys-color-surface-container-low)]"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={0.01}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}

export function BoostsDemo() {
  const { t } = useI18n();
  const { theme, accent } = useAppearance();
  const { os } = useReleases();
  const [activeWs, selectWs] = useActiveWorkspace();
  const e = t.boosts.editor;
  const a = t.boosts.article;
  const scopeId = useId().replace(/:/g, "");

  const [presets, setPresets] = useState(INITIAL_PRESETS);
  const [activePreset, setActivePreset] = useState<PresetId | null>("calm");
  const [editingPreset, setEditingPreset] = useState<PresetId>("calm");
  const [menuAnchor, setMenuAnchor] = useState<"bar" | "editor" | null>(null);
  const [view, setView] = useState<"boost" | "code">("boost");
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [zapMode, setZapMode] = useState(false);
  const [animateWheel, setAnimateWheel] = useState(false);
  const [customCss, setCustomCss] = useState("");
  const [note, setNote] = useState(false);

  const currentEntry = presets[editingPreset];
  const editorState = currentEntry.state;
  const appliedState = activePreset ? presets[activePreset].state : UNBOOSTED;
  const zapped = useMemo(
    () => new Set<ZapId>(activePreset ? presets[activePreset].zapped : []),
    [activePreset, presets]
  );
  const focusMode = activePreset ? presets[activePreset].focus : false;

  const workspaceHue = useMemo(() => accentHueChroma(ACCENTS[accent]).h, [accent]);
  const isWorkspaceTheme =
    editorState.colors && Math.abs(((editorState.hue - workspaceHue + 540) % 360) - 180) <= 6;

  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => setNote(false), 5000);
    return () => window.clearTimeout(timer);
  }, [note]);

  const updateCurrent = (
    patch: Partial<BoostState>,
    opts?: { animate?: boolean; zapped?: ZapId[]; focus?: boolean }
  ) => {
    setAnimateWheel(Boolean(opts?.animate));
    const target = activePreset ?? editingPreset;
    if (!activePreset) setActivePreset(target);
    setEditingPreset(target);
    setPresets(prev => ({
      ...prev,
      [target]: {
        state: { ...prev[target].state, ...patch },
        zapped: opts?.zapped ?? prev[target].zapped,
        focus: opts?.focus ?? prev[target].focus,
      },
    }));
  };

  const toggleZapItem = (id: ZapId) => {
    const target = activePreset ?? editingPreset;
    if (!activePreset) setActivePreset(target);
    setPresets(prev => {
      const next = new Set(prev[target].zapped);
      next.add(id);
      return { ...prev, [target]: { ...prev[target], zapped: Array.from(next) } };
    });
  };

  const clearZapped = () => {
    const target = activePreset ?? editingPreset;
    setPresets(prev => ({ ...prev, [target]: { ...prev[target], zapped: [] } }));
  };

  const toggleFocus = () => {
    const target = activePreset ?? editingPreset;
    if (!activePreset) setActivePreset(target);
    setZapMode(false);
    setPresets(prev => ({
      ...prev,
      [target]: { ...prev[target], focus: !prev[target].focus },
    }));
  };

  const resetAll = () => {
    setPresets(INITIAL_PRESETS);
    setActivePreset("calm");
    setEditingPreset("calm");
    setZapMode(false);
    setAdjustOpen(false);
    setCustomCss("");
    setAnimateWheel(true);
  };

  const toggleSnippet = (id: SnippetId) => {
    const rule = SNIPPET_RULES[id];
    setCustomCss(current => {
      if (current.includes(rule)) {
        return current
          .split("\n")
          .filter(line => line.trim() !== rule)
          .join("\n");
      }
      return `${current.trim()}\n${rule}\n`.trimStart();
    });
  };

  const scopedCss = useMemo(
    () => (activePreset ? scopeCustomCss(customCss, scopeId) : ""),
    [activePreset, customCss, scopeId]
  );
  const hasCustomCss = customCss.trim().length > 0;

  const fonts: Font[] = ["original", "serif", "georgia", "rounded", "mono"];
  const cases: { id: TextCase; label: string; text: string }[] = [
    { id: "none", label: e.caseNone, text: "" },
    { id: "capitalize", label: e.caseCapitalize, text: "Aa" },
    { id: "uppercase", label: e.caseUpper, text: "AA" },
    { id: "lowercase", label: e.caseLower, text: "aa" },
  ];
  const snippetIds: SnippetId[] = ["refs", "edits", "spacing", "cards"];

  const frameVars = frameOverrides(appliedState, theme === "dark");

  return (
    <div
      style={{
        ...frameVars,
        background: "linear-gradient(160deg, var(--demo-frame), var(--demo-frame-end))",
      }}
      className="relative overflow-hidden rounded-[24px] shadow-[0_36px_76px_-30px_rgb(0_0_0/0.42)] ring-1 ring-outline-variant/70 transition-[background] duration-300 sm:rounded-[28px]"
    >
      {scopedCss && <style>{scopedCss}</style>}

      {menuAnchor && (
        <BoostsMenuPopover
          anchor={menuAnchor}
          domain={a.domain}
          activePreset={activePreset}
          presets={presets}
          onTogglePreset={id => {
            setAnimateWheel(true);
            if (activePreset === id) {
              setActivePreset(null);
            } else {
              setActivePreset(id);
              setEditingPreset(id);
            }
          }}
          onEditPreset={id => {
            setAnimateWheel(true);
            setActivePreset(id);
            setEditingPreset(id);
            setView("boost");
            setMenuAnchor(null);
          }}
          onNewBoost={() => {
            setAnimateWheel(true);
            setPresets(prev => ({
              ...prev,
              custom: {
                state: { ...UNBOOSTED, colors: false },
                zapped: [],
                focus: false,
              },
            }));
            setActivePreset("custom");
            setEditingPreset("custom");
            setView("boost");
            setMenuAnchor(null);
          }}
          onClose={() => setMenuAnchor(null)}
        />
      )}

      {/* Compact browser chrome bar below xl */}
      <div className="flex h-12 items-center gap-2.5 px-3 text-[var(--demo-on-frame)] xl:hidden">
        <WindowDots os={os} />
        <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-[var(--demo-field)] ps-3 pe-1.5 text-[13px]">
          <Icon name="lock" size={15} className="shrink-0 text-[var(--demo-on-frame-variant)]" />
          <span className="truncate font-medium">
            {a.domain}
            <span className="text-[var(--demo-on-frame-variant)]">{a.path}</span>
          </span>
          <button
            type="button"
            aria-label={e.menuButton}
            aria-expanded={menuAnchor === "bar"}
            aria-haspopup="dialog"
            title={e.menuButton}
            onClick={() => setMenuAnchor(curr => (curr === "bar" ? null : "bar"))}
            className={`state ms-auto inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold transition-colors ${
              activePreset
                ? "bg-primary text-on-primary"
                : "text-[var(--demo-on-frame-variant)]"
            }`}
          >
            <Icon name={activePreset ? "bolt-fill" : "bolt"} size={15} />
            <span className="hidden min-[440px]:inline">{activePreset ? e.presets[activePreset] : e.menuTitle}</span>
          </button>
        </div>
        <CaptionButtons os={os} />
      </div>

      <div className="flex flex-col gap-2.5 px-2.5 pb-2.5 xl:flex-row xl:pt-2.5">
        {/* New Hilal sidebar layout on xl */}
        <div className="hidden w-[212px] shrink-0 flex-col pe-0.5 text-[var(--demo-on-frame)] xl:flex">
          <div className="flex h-9 items-center" aria-hidden="true">
            <WindowDots os={os} />
            <div className="ms-auto flex items-center text-[var(--demo-on-frame-variant)]">
              <span className="grid h-7 w-7 place-items-center rounded-full">
                <Icon name="arrow_back" size={17} />
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full">
                <Icon name="arrow_forward" size={17} />
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full">
                <Icon name="refresh" size={17} />
              </span>
            </div>
            <CaptionButtons os={os} />
          </div>

          <div className="mt-1 flex h-9 items-center gap-1.5 rounded-full bg-[var(--demo-field)] ps-3 pe-1 text-[13px]">
            <Icon name="lock" size={15} className="shrink-0 text-[var(--demo-on-frame-variant)]" />
            <span className="min-w-0 flex-1 truncate font-medium">{a.domain}</span>
            <button
              type="button"
              aria-label={e.menuButton}
              aria-expanded={menuAnchor === "bar"}
              aria-haspopup="dialog"
              title={e.menuButton}
              onClick={() => setMenuAnchor(curr => (curr === "bar" ? null : "bar"))}
              className={`state grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors ${
                activePreset
                  ? "bg-primary text-on-primary"
                  : "text-[var(--demo-on-frame-variant)]"
              }`}
            >
              <Icon name={activePreset ? "bolt-fill" : "bolt"} size={16} />
            </button>
          </div>

          <div
            className="mt-2.5 flex h-7 items-center ps-2 pe-1 text-[11.5px] font-semibold text-[var(--demo-on-frame-variant)]"
            aria-hidden="true"
          >
            <span className="flex-1 truncate">{t.workspaces[activeWs]}</span>
            <span className="grid h-6 w-6 place-items-center">
              <Icon name="create_new_folder" size={16} />
            </span>
            <span className="grid h-6 w-6 place-items-center">
              <Icon name="add" size={16} />
            </span>
          </div>

          <div className="mt-0.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
            {PINNED_TILES.map(tile => (
              <span key={tile.label} className="grid h-10 place-items-center rounded-[13px] bg-[var(--demo-field)]">
                <span
                  className="grid h-5 w-5 place-items-center rounded-[5px] text-[10px] font-bold shadow-xs"
                  style={{
                    background: tile.bg,
                    color: tile.fg,
                    fontFamily: tile.serif ? 'Georgia, "Times New Roman", serif' : undefined,
                  }}
                >
                  {tile.label}
                </span>
              </span>
            ))}
          </div>

          <div className="mt-2.5 flex flex-col gap-0.5 text-[13px]" aria-hidden="true">
            <div className="flex h-8 items-center gap-2 rounded-full ps-2 pe-2 font-medium">
              <Icon name="folder_open-fill" size={18} style={{ color: "#4a8cf7" }} />
              <span className="flex-1 truncate">{a.folderOpen}</span>
            </div>
            <div className="relative ms-[17px] flex flex-col gap-0.5 ps-2">
              <span className="absolute inset-y-1 start-0 w-0.5 rounded-full bg-[#4a8cf7]" />
              <div
                className="flex h-8 items-center gap-2 rounded-full ps-2.5 pe-2 font-medium"
                style={{ background: "var(--demo-tonal)", color: "var(--demo-on-tonal)" }}
              >
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-[4px] bg-white font-serif text-[10px] font-bold text-[#101418]">
                  W
                </span>
                <span className="flex-1 truncate">{a.tabTitle}</span>
              </div>
              <div className="flex h-8 items-center gap-2 rounded-full ps-2.5 pe-2 text-[var(--demo-on-frame-variant)]">
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-[4px] bg-white/80 font-serif text-[10px] font-bold text-[#101418]">
                  W
                </span>
                <span className="flex-1 truncate">{a.secondaryTab}</span>
              </div>
            </div>

            <div className="mt-0.5 flex h-8 items-center gap-2 rounded-full ps-2 pe-2 font-medium text-[var(--demo-on-frame-variant)]">
              <Icon name="folder-fill" size={18} style={{ color: "#a35ad8" }} />
              <span className="flex-1 truncate">{a.folderClosed}</span>
              <span
                className="grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[10.5px] font-semibold"
                style={{ background: "color-mix(in oklab, #a35ad8 22%, transparent)" }}
              >
                2
              </span>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-center gap-1 pb-1.5">
            {WORKSPACES.map(ws => {
              const isCurrent = ws.id === activeWs;
              return (
                <button
                  key={ws.id}
                  type="button"
                  aria-pressed={isCurrent}
                  aria-label={t.workspaces[ws.id]}
                  title={t.workspaces[ws.id]}
                  onClick={() => selectWs(ws.id)}
                  className="relative grid h-7 w-7 place-items-center"
                >
                  <Shape
                    name={isCurrent ? ws.shape : "circle"}
                    stiffness={800}
                    dampingRatio={0.6}
                    className={`absolute inset-0 h-full w-full transition-colors duration-300 ${
                      isCurrent ? "text-primary-container" : "text-transparent"
                    }`}
                  />
                  <Icon
                    name={isCurrent ? ws.activeIcon : ws.icon}
                    size={15}
                    className={`relative transition-colors duration-300 ${
                      isCurrent ? "text-on-primary-container" : "text-[var(--demo-on-frame-variant)]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[var(--demo-on-frame-variant)]" aria-hidden="true">
            <div className="flex gap-0.5">
              {(["bookmarks", "history", "settings"] as IconName[]).map(icon => (
                <span key={icon} className="grid h-7 w-7 place-items-center">
                  <Icon name={icon} size={17} />
                </span>
              ))}
            </div>
            <div className="flex gap-0.5">
              {(["extension", "download", "menu"] as IconName[]).map(icon => (
                <span key={icon} className="grid h-7 w-7 place-items-center">
                  <Icon name={icon} size={17} />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Floating page + Boost editor side sheet */}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
          <WikipediaArticle
            scopeId={scopeId}
            state={appliedState}
            zapMode={zapMode}
            focusMode={focusMode}
            zapped={zapped}
            onZap={toggleZapItem}
            onExitFocus={toggleFocus}
          />

          <div className="relative flex flex-col overflow-hidden rounded-[22px] bg-surface text-on-surface shadow-[0_18px_44px_-16px_rgb(0_0_0/0.35)] ring-1 ring-outline-variant/55 lg:h-[744px]">
            {view === "boost" ? (
              <>
                {/* Top app bar (.hb-top-bar) */}
                <div className="flex h-12 shrink-0 items-center gap-1 px-2">
                  <button
                    type="button"
                    className="icon-btn state"
                    aria-label={e.reset}
                    title={e.reset}
                    onClick={resetAll}
                  >
                    <Icon name="restart_alt" size={20} />
                  </button>

                  <button
                    type="button"
                    aria-expanded={menuAnchor === "editor"}
                    aria-haspopup="dialog"
                    onClick={() => setMenuAnchor(curr => (curr === "editor" ? null : "editor"))}
                    className="state flex h-10 min-w-0 flex-1 items-center justify-center gap-1 rounded-full ps-3.5 pe-2 text-[15px] font-semibold"
                  >
                    <span className="truncate">{e.presets[editingPreset]}</span>
                    <Icon name="keyboard_arrow_down" size={20} className="shrink-0 text-on-surface-variant" />
                  </button>

                  <button
                    type="button"
                    className="icon-btn state"
                    aria-label={e.shuffle}
                    title={e.shuffle}
                    onClick={() =>
                      updateCurrent(
                        {
                          colors: true,
                          hue: Math.floor(Math.random() * 360),
                          strength: 0.48 + Math.random() * 0.44,
                        },
                        { animate: true }
                      )
                    }
                  >
                    <Icon name="casino" size={20} />
                  </button>
                </div>

                {/* Scrollable cards (.hb-content) */}
                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-0.5 [scrollbar-width:thin]">
                  {/* Colors card */}
                  <section className="space-y-2.5 rounded-[24px] bg-surface-low p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-[11px] bg-primary-container text-on-primary-container">
                        <Icon name="palette" size={18} />
                      </span>
                      <span className="flex-1 text-[15.5px] font-semibold">{e.colors}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={editorState.colors}
                        aria-label={e.colors}
                        className="switch"
                        onClick={() => updateCurrent({ colors: !editorState.colors })}
                      >
                        <span>
                          <Icon name={editorState.colors ? "check" : "close"} />
                        </span>
                      </button>
                    </div>

                    <div
                      className={`transition-[opacity,filter] duration-300 ${
                        editorState.colors ? "" : "pointer-events-none opacity-45 grayscale"
                      }`}
                      aria-disabled={!editorState.colors}
                    >
                      <ColorWheel
                        hue={editorState.hue}
                        strength={editorState.strength}
                        animated={animateWheel}
                        label={e.wheel}
                        onChange={(hue, strength) => updateCurrent({ hue, strength })}
                      />
                    </div>

                    <div className="cgroup w-full">
                      <button
                        type="button"
                        className="state !h-10 !gap-1.5 !px-2.5 !text-[13px]"
                        aria-pressed={editorState.invert}
                        onClick={() => updateCurrent({ invert: !editorState.invert })}
                      >
                        <Icon name="invert_colors" size={18} />
                        {e.invert}
                      </button>
                      <button
                        type="button"
                        className="state !h-10 !gap-1.5 !px-2.5 !text-[13px]"
                        aria-pressed={isWorkspaceTheme}
                        onClick={() =>
                          updateCurrent(
                            { colors: true, hue: workspaceHue, strength: 0.72 },
                            { animate: true }
                          )
                        }
                      >
                        <Icon name={isWorkspaceTheme ? "wand_stars-fill" : "wand_stars"} size={18} />
                        {e.theme}
                      </button>
                      <button
                        type="button"
                        className="state !h-10 !gap-1.5 !px-2.5 !text-[13px]"
                        aria-pressed={adjustOpen}
                        aria-expanded={adjustOpen}
                        onClick={() => setAdjustOpen(open => !open)}
                      >
                        <Icon name="tune" size={18} />
                        {e.adjust}
                      </button>
                    </div>

                    {adjustOpen && (
                      <div className="space-y-2.5 px-1 pt-0.5">
                        <ExpressiveSlider
                          label={e.contrast}
                          value={editorState.contrast}
                          min={0.25}
                          max={0.95}
                          onChange={contrast => updateCurrent({ contrast })}
                        />
                        <ExpressiveSlider
                          label={e.brightness}
                          value={editorState.brightness}
                          min={0.15}
                          max={0.85}
                          onChange={brightness => updateCurrent({ brightness })}
                        />
                        <ExpressiveSlider
                          label={e.saturation}
                          value={editorState.saturation}
                          min={0}
                          max={1}
                          onChange={saturation => updateCurrent({ saturation })}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2.5 rounded-[18px] bg-surface-container px-3 py-2.5">
                      <Icon name="format_paint" size={19} className="shrink-0 text-on-surface-variant" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-tight font-medium">{e.tintBrowser}</p>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-on-surface-variant">{e.tintBrowserDesc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={editorState.tintBrowser}
                        aria-label={e.tintBrowser}
                        className="switch"
                        onClick={() => updateCurrent({ tintBrowser: !editorState.tintBrowser, colors: true })}
                      >
                        <span>
                          <Icon name={editorState.tintBrowser ? "check" : "close"} />
                        </span>
                      </button>
                    </div>
                  </section>

                  {/* Text card */}
                  <section className="space-y-2.5 rounded-[24px] bg-surface-low p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-[11px] bg-primary-container text-on-primary-container">
                        <Icon name="text_fields" size={18} />
                      </span>
                      <span className="flex-1 text-[15.5px] font-semibold">{e.text}</span>
                    </div>

                    <div className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-0.5 [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)]">
                      {fonts.map(font => {
                        const active = editorState.font === font;
                        return (
                          <button
                            key={font}
                            type="button"
                            className={`chip state !h-9 !px-3.5 ${active ? "!rounded-full" : "!rounded-[10px]"}`}
                            aria-pressed={active}
                            onClick={() => updateCurrent({ font })}
                            style={{
                              fontFamily: font === "original" ? undefined : FONT_STACKS[font].body,
                              fontVariationSettings: font === "rounded" ? '"ROND" 100' : undefined,
                            }}
                          >
                            {e.fonts[font]}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div className="space-y-1">
                        <span className="block ps-1 text-label-md text-on-surface-variant">{e.size}</span>
                        <div className="cgroup cgroup-s">
                          <button
                            type="button"
                            className="state !h-9 !px-2.5"
                            aria-label={e.smaller}
                            disabled={editorState.size <= 80}
                            onClick={() => updateCurrent({ size: Math.max(80, editorState.size - 10) })}
                          >
                            <Icon name="remove" />
                          </button>
                          <span
                            className={`!h-9 !min-w-12 !px-2 font-mono font-semibold tabular-nums ${
                              editorState.size !== 100
                                ? "!bg-secondary-container !text-on-secondary-container"
                                : "!bg-surface-highest !text-on-surface"
                            }`}
                            aria-live="polite"
                          >
                            {editorState.size}%
                          </span>
                          <button
                            type="button"
                            className="state !h-9 !px-2.5"
                            aria-label={e.larger}
                            disabled={editorState.size >= 140}
                            onClick={() => updateCurrent({ size: Math.min(140, editorState.size + 10) })}
                          >
                            <Icon name="add" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="block ps-1 text-label-md text-on-surface-variant">{e.case}</span>
                        <div className="cgroup cgroup-s" role="radiogroup" aria-label={e.case}>
                          {cases.map(c => (
                            <button
                              key={c.id}
                              type="button"
                              role="radio"
                              aria-checked={editorState.textCase === c.id}
                              aria-label={c.label}
                              title={c.label}
                              className="state !h-9 !px-2.5"
                              onClick={() => updateCurrent({ textCase: c.id })}
                            >
                              {c.text || <Icon name="format_clear" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Three connected page-tool tiles (.hb-tiles) */}
                  <section className="space-y-2">
                    <div className="flex gap-0.5">
                      <button
                        type="button"
                        aria-pressed={zapMode}
                        onClick={() => {
                          if (focusMode) toggleFocus();
                          setZapMode(z => !z);
                        }}
                        className={`state relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[12.5px] font-semibold transition-all duration-300 ease-spring-fast ${
                          zapMode
                            ? "rounded-[24px] bg-secondary-container text-on-secondary-container"
                            : "rounded-s-[24px] rounded-e-[8px] bg-surface-low text-on-surface active:rounded-[24px]"
                        }`}
                      >
                        <Icon
                          name={zapMode ? "bolt-fill" : "bolt"}
                          size={22}
                          className={zapMode ? "" : "text-on-surface-variant"}
                        />
                        <span>{e.zap}</span>
                        {zapped.size > 0 && (
                          <span className="absolute end-2 top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-on-primary">
                            {zapped.size}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        aria-pressed={focusMode}
                        onClick={toggleFocus}
                        className={`state relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[12.5px] font-semibold transition-all duration-300 ease-spring-fast ${
                          focusMode
                            ? "rounded-[24px] bg-secondary-container text-on-secondary-container"
                            : "rounded-[8px] bg-surface-low text-on-surface active:rounded-[24px]"
                        }`}
                      >
                        <Icon
                          name={focusMode ? "center_focus_strong-fill" : "center_focus_strong"}
                          size={22}
                          className={focusMode ? "" : "text-on-surface-variant"}
                        />
                        <span>{e.focus}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setZapMode(false);
                          setView("code");
                        }}
                        className={`state relative flex h-16 flex-1 flex-col items-center justify-center gap-1 rounded-s-[8px] rounded-e-[24px] text-[12.5px] font-semibold transition-all duration-300 ease-spring-fast active:rounded-[24px] ${
                          hasCustomCss && activePreset
                            ? "bg-secondary-container text-on-secondary-container"
                            : "bg-surface-low text-on-surface"
                        }`}
                      >
                        <Icon
                          name="code"
                          size={22}
                          className={hasCustomCss && activePreset ? "" : "text-on-surface-variant"}
                        />
                        <span>{e.code}</span>
                      </button>
                    </div>

                    {(zapMode || zapped.size > 0) && (
                      <div className="flex items-center justify-between gap-2 rounded-[16px] bg-surface-low px-3 py-2 text-[12.5px] text-on-surface-variant">
                        <span aria-live="polite">{zapMode ? e.zapHint : e.zapped(zapped.size)}</span>
                        <div className="flex shrink-0 items-center gap-1">
                          {zapped.size > 0 && (
                            <button type="button" className="btn btn-text !h-7 !px-2 !text-[12px] state" onClick={clearZapped}>
                              {e.unzap}
                            </button>
                          )}
                          {zapMode && (
                            <button
                              type="button"
                              className="btn btn-tonal !h-7 !px-2.5 !text-[12px] state"
                              onClick={() => setZapMode(false)}
                            >
                              {e.zapDone}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                {/* Footer (.hb-footer) */}
                <div className="shrink-0 border-t border-outline-variant/45 px-3 pt-2 pb-3">
                  <button type="button" className="btn btn-filled state w-full !h-11 !text-[15px]" onClick={() => setNote(true)}>
                    <Icon name="ios_share" />
                    {e.share}
                  </button>
                </div>
              </>
            ) : (
              /* Custom CSS sub-view (#hilal-boost-code-editor-root) */
              <>
                <div className="flex h-13 shrink-0 items-center gap-1 px-2">
                  <button
                    type="button"
                    className="icon-btn state"
                    aria-label={e.back}
                    onClick={() => setView("boost")}
                  >
                    <Icon name="arrow_back" size={20} className="rtl:-scale-x-100" />
                  </button>
                  <span className="flex-1 px-2 text-[16px] font-semibold">{e.code}</span>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-3 px-3.5 pb-3">
                  <p className="text-[12.5px] text-on-surface-variant">{e.codeHint}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {snippetIds.map(id => {
                      const active = customCss.includes(SNIPPET_RULES[id]);
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleSnippet(id)}
                          className="chip state !h-8 !text-[12px]"
                        >
                          {e.snippets[id]}
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    value={customCss}
                    onChange={ev => setCustomCss(ev.target.value)}
                    spellCheck={false}
                    aria-label={e.code}
                    rows={8}
                    className="min-h-40 flex-1 resize-none rounded-[18px] bg-surface-low p-3.5 font-mono text-[12.5px] leading-relaxed text-on-surface ring-1 ring-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex shrink-0 gap-2 border-t border-outline-variant/45 px-3.5 pt-2.5 pb-3.5">
                  <button
                    type="button"
                    className="btn btn-tonal state flex-1 !h-11"
                    onClick={() => setCustomCss("")}
                  >
                    <Icon name="format_clear" />
                    {e.clearCss}
                  </button>
                  <button
                    type="button"
                    className="btn btn-filled state flex-1 !h-11"
                    onClick={() => setView("boost")}
                  >
                    <Icon name="check" />
                    {e.zapDone}
                  </button>
                </div>
              </>
            )}

            {note && (
              <div
                role="status"
                className="absolute inset-x-2.5 bottom-2.5 z-20 rounded-[14px] bg-inverse-surface px-4 py-3 text-body-md text-inverse-on-surface shadow-lg"
              >
                {e.shareNote}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
