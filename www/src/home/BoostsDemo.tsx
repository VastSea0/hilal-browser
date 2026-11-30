import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";

// A small Boosts editor, modeled on the real one (hilal-boosts.ftl and the
// editor in the browser), working on a made-up page. Like real Boosts it
// recolors text and backgrounds but leaves pictures alone, and Zap hides the
// parts you click.

type Font = "original" | "serif" | "rounded" | "mono";
type TextCase = "none" | "capitalize" | "uppercase" | "lowercase";
type ZapId = "nav" | "figure" | "newsletter" | "related" | "byline";

interface BoostState {
  colors: boolean;
  hue: number;
  strength: number;
  invert: boolean;
  font: Font;
  size: number;
  textCase: TextCase;
}

const INITIAL: BoostState = {
  colors: true,
  hue: 160,
  strength: 0.7,
  invert: false,
  font: "original",
  size: 100,
  textCase: "none",
};

function palette(s: BoostState): CSSProperties {
  const h = s.hue.toFixed(0);
  const k = s.strength;
  let vars: Record<string, string>;
  if (s.colors && !s.invert) {
    vars = {
      "--site-bg": `oklch(0.975 ${(0.03 * k).toFixed(3)} ${h})`,
      "--site-text": `oklch(0.3 ${(0.05 * k).toFixed(3)} ${h})`,
      "--site-muted": `oklch(0.48 ${(0.06 * k).toFixed(3)} ${h})`,
      "--site-heading": `oklch(0.24 ${(0.09 * k).toFixed(3)} ${h})`,
      "--site-link": `oklch(0.5 ${(0.04 + 0.13 * k).toFixed(3)} ${h})`,
      "--site-box": `oklch(0.935 ${(0.05 * k).toFixed(3)} ${h})`,
      "--site-line": `oklch(0.86 ${(0.05 * k).toFixed(3)} ${h})`,
      "--site-button": `oklch(0.5 ${(0.04 + 0.13 * k).toFixed(3)} ${h})`,
      "--site-on-button": "#fff",
    };
  } else if (s.colors && s.invert) {
    vars = {
      "--site-bg": `oklch(0.19 ${(0.03 * k).toFixed(3)} ${h})`,
      "--site-text": `oklch(0.9 ${(0.025 * k).toFixed(3)} ${h})`,
      "--site-muted": `oklch(0.72 ${(0.04 * k).toFixed(3)} ${h})`,
      "--site-heading": `oklch(0.96 ${(0.03 * k).toFixed(3)} ${h})`,
      "--site-link": `oklch(0.8 ${(0.04 + 0.1 * k).toFixed(3)} ${h})`,
      "--site-box": `oklch(0.24 ${(0.04 * k).toFixed(3)} ${h})`,
      "--site-line": `oklch(0.34 ${(0.04 * k).toFixed(3)} ${h})`,
      "--site-button": `oklch(0.8 ${(0.04 + 0.1 * k).toFixed(3)} ${h})`,
      "--site-on-button": `oklch(0.2 0.03 ${h})`,
    };
  } else if (s.invert) {
    vars = {
      "--site-bg": "#16181b",
      "--site-text": "#e3e5e8",
      "--site-muted": "#a2a9b1",
      "--site-heading": "#ffffff",
      "--site-link": "#88a3e8",
      "--site-box": "#202227",
      "--site-line": "#3a3d42",
      "--site-button": "#88a3e8",
      "--site-on-button": "#111",
    };
  } else {
    vars = {
      "--site-bg": "#ffffff",
      "--site-text": "#202122",
      "--site-muted": "#54595d",
      "--site-heading": "#000000",
      "--site-link": "#3366cc",
      "--site-box": "#f6f7f9",
      "--site-line": "#d6d9de",
      "--site-button": "#3366cc",
      "--site-on-button": "#fff",
    };
  }
  return vars as CSSProperties;
}

const FONT_STACKS: Record<Font, { body: string; heading: string; rond?: boolean }> = {
  original: { body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', heading: 'Georgia, "Times New Roman", serif' },
  serif: { body: 'Charter, "Iowan Old Style", Georgia, serif', heading: 'Charter, "Iowan Old Style", Georgia, serif' },
  rounded: { body: "var(--font-sans)", heading: "var(--font-sans)", rond: true },
  mono: { body: "var(--font-mono)", heading: "var(--font-mono)" },
};

// The sky over the article is a picture: Boosts never recolor it.
function SkyPicture() {
  return (
    <svg viewBox="0 0 640 260" className="block h-auto w-full" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1b3a" />
          <stop offset="0.62" stopColor="#3a4f86" />
          <stop offset="0.86" stopColor="#e9906b" />
          <stop offset="1" stopColor="#f6c27a" />
        </linearGradient>
        <mask id="crescent-cut">
          <rect width="640" height="260" fill="#fff" />
          <circle cx="458" cy="88" r="31" fill="#000" />
        </mask>
      </defs>
      <rect width="640" height="260" fill="url(#sky)" />
      {[
        [60, 40], [130, 90], [210, 30], [300, 70], [360, 24], [560, 40], [600, 110], [520, 140], [90, 130], [250, 120],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.4} fill="#fff" opacity={0.8} />
      ))}
      <circle cx="444" cy="96" r="34" fill="#fff4d6" mask="url(#crescent-cut)" />
      <path d="M0 230 C120 205 220 238 330 222 S540 200 640 226 V260 H0Z" fill="#1b2340" />
    </svg>
  );
}

function Zappable({
  id,
  zapMode,
  zapped,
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
  onZap: (id: ZapId) => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  if (zapped.has(id)) return null;
  const interactive = zapMode
    ? {
        role: "button",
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
      className={`${className} ${zapMode ? "cursor-crosshair rounded-md outline-2 outline-offset-4 outline-transparent transition-[outline-color] hover:outline-dashed hover:outline-[#e5484d] focus-visible:outline-dashed focus-visible:outline-[#e5484d]" : ""}`}
    >
      {children}
    </div>
  );
}

function SitePage({ state, zapMode, zapped, onZap }: { state: BoostState; zapMode: boolean; zapped: Set<ZapId>; onZap: (id: ZapId) => void }) {
  const { t } = useI18n();
  const a = t.boosts.article;
  const fonts = FONT_STACKS[state.font];
  const style: CSSProperties = {
    ...palette(state),
    fontFamily: fonts.body,
    fontSize: `${(15 * state.size) / 100}px`,
    textTransform: state.textCase,
    fontVariationSettings: fonts.rond ? '"ROND" 100' : undefined,
  };
  const heading: CSSProperties = {
    fontFamily: fonts.heading,
    fontVariationSettings: fonts.rond ? '"ROND" 100' : "normal",
  };
  const zap = { zapMode, zapped, onZap, zapWord: t.boosts.editor.zap };

  return (
    <div className="overflow-hidden rounded-[20px] ring-1 ring-outline-variant">
      <div className="flex h-11 items-center gap-2 bg-surface-high px-3 text-body-md text-on-surface-variant">
        <Icon name="lock" size={16} />
        <span className="truncate">
          <span className="text-on-surface">{a.site}</span>
          {a.path}
        </span>
        <span className="ms-auto grid h-7 w-7 place-items-center rounded-full bg-primary text-on-primary" title="Boost">
          <Icon name="bolt" size={16} />
        </span>
      </div>
      <div
        className="leading-relaxed transition-[background-color,color] duration-500"
        style={{ ...style, background: "var(--site-bg)", color: "var(--site-text)" }}
      >
        <Zappable id="nav" label={a.brand} {...zap}>
          <div className="flex items-center gap-5 border-b px-6 py-3" style={{ borderColor: "var(--site-line)" }}>
            <span className="font-bold" style={{ ...heading, color: "var(--site-heading)" }}>
              {a.brand}
            </span>
            {a.nav.map(item => (
              <span key={item} className="text-[0.9em]" style={{ color: "var(--site-link)" }}>
                {item}
              </span>
            ))}
          </div>
        </Zappable>
        <div className="grid grid-cols-1 gap-6 px-6 py-6 sm:grid-cols-[minmax(0,1fr)_11.5em]">
          <article className="min-w-0 space-y-4">
            <h3 className="text-[1.9em] leading-tight font-semibold" style={{ ...heading, color: "var(--site-heading)" }}>
              {a.title}
            </h3>
            <Zappable id="byline" label={a.byline} {...zap}>
              <p className="text-[0.85em]" style={{ color: "var(--site-muted)" }}>
                {a.byline}
              </p>
            </Zappable>
            <Zappable id="figure" label={a.figure} {...zap}>
              <figure className="space-y-1.5" style={{ textTransform: "none" }}>
                <div className="overflow-hidden rounded-lg">
                  <SkyPicture />
                </div>
                <figcaption className="text-[0.8em]" style={{ color: "var(--site-muted)", textTransform: state.textCase }}>
                  {a.figure}
                </figcaption>
              </figure>
            </Zappable>
            <p>{a.p1}</p>
            <p>{a.p2}</p>
            <h4 className="pt-1 text-[1.25em] font-semibold" style={{ ...heading, color: "var(--site-heading)" }}>
              {a.subhead}
            </h4>
            <p>{a.p3}</p>
          </article>
          <aside className="space-y-4">
            <Zappable id="newsletter" label={a.newsletterTitle} {...zap}>
              <div className="space-y-2 rounded-lg p-4" style={{ background: "var(--site-box)" }}>
                <p className="font-semibold leading-snug" style={{ color: "var(--site-heading)" }}>
                  {a.newsletterTitle}
                </p>
                <p className="text-[0.85em]" style={{ color: "var(--site-muted)" }}>
                  {a.newsletterBody}
                </p>
                <span
                  className="inline-block rounded px-3 py-1.5 text-[0.85em] font-semibold"
                  style={{ background: "var(--site-button)", color: "var(--site-on-button)" }}
                >
                  {a.newsletterButton}
                </span>
              </div>
            </Zappable>
            <Zappable id="related" label={a.related} {...zap}>
              <div className="space-y-2 border-t pt-3" style={{ borderColor: "var(--site-line)" }}>
                <p className="text-[0.8em] font-semibold" style={{ color: "var(--site-muted)" }}>
                  {a.related}
                </p>
                {a.relatedItems.map(item => (
                  <p key={item} className="text-[0.9em] leading-snug" style={{ color: "var(--site-link)" }}>
                    {item}
                  </p>
                ))}
              </div>
            </Zappable>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ColorWheel({ hue, strength, onChange, label }: { hue: number; strength: number; onChange: (hue: number, strength: number) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pick = (event: PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI;
    const distance = Math.min(1, Math.hypot(x, y) / (rect.width / 2));
    onChange((angle + 360) % 360, Math.max(0.15, distance));
  };
  const onKey = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 30 : 10;
    if (event.key === "ArrowRight") onChange((hue + step) % 360, strength);
    else if (event.key === "ArrowLeft") onChange((hue - step + 360) % 360, strength);
    else if (event.key === "ArrowUp") onChange(hue, Math.min(1, strength + 0.1));
    else if (event.key === "ArrowDown") onChange(hue, Math.max(0.15, strength - 0.1));
    else return;
    event.preventDefault();
  };
  const rad = (hue * Math.PI) / 180;
  const x = 50 + Math.sin(rad) * strength * 46;
  const y = 50 - Math.cos(rad) * strength * 46;
  const stops = Array.from({ length: 13 }, (_, i) => `oklch(0.72 0.17 ${i * 30})`).join(", ");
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
      className="relative mx-auto aspect-square w-40 touch-none rounded-full"
      style={{
        background: `radial-gradient(circle, oklch(0.72 0 0) 0%, oklch(0.72 0 0 / 0) 70%), conic-gradient(${stops})`,
      }}
    >
      <span
        className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_2px_8px_rgb(0_0_0/0.4)]"
        style={{ left: `${x}%`, top: `${y}%`, background: `oklch(0.72 ${(0.17 * strength).toFixed(3)} ${hue.toFixed(0)})` }}
      />
    </div>
  );
}

function EditorCard({ icon, title, action, children }: { icon: "palette" | "text_fields" | "ink_eraser"; title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className="space-y-4 rounded-[24px] bg-surface-container p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-primary-container text-on-primary-container">
          <Icon name={icon} size={20} />
        </span>
        <span className="flex-1 text-title-md font-medium text-on-surface">{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

export function BoostsDemo() {
  const { t } = useI18n();
  const e = t.boosts.editor;
  const [state, setState] = useState<BoostState>(INITIAL);
  const [zapMode, setZapMode] = useState(false);
  const [zapped, setZapped] = useState<Set<ZapId>>(() => new Set());
  const [note, setNote] = useState(false);
  const set = (patch: Partial<BoostState>) => setState(current => ({ ...current, ...patch }));

  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => setNote(false), 5000);
    return () => window.clearTimeout(timer);
  }, [note]);

  const fonts: Font[] = ["original", "serif", "rounded", "mono"];
  const cases: { id: TextCase; label: string; text: string }[] = [
    { id: "none", label: e.caseNone, text: "" },
    { id: "capitalize", label: e.caseCapitalize, text: "Aa" },
    { id: "uppercase", label: e.caseUpper, text: "AA" },
    { id: "lowercase", label: e.caseLower, text: "aa" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <SitePage
        state={state}
        zapMode={zapMode}
        zapped={zapped}
        onZap={id => setZapped(current => new Set(current).add(id))}
      />

      <div className="relative flex flex-col gap-2 rounded-[28px] bg-surface p-2 ring-1 ring-outline-variant/60">
        <div className="flex h-12 items-center gap-2 ps-4 pe-1">
          <span className="flex-1 text-title-md font-medium text-on-surface">{e.name}</span>
          <button
            type="button"
            className="btn btn-text btn-xs state"
            onClick={() => {
              setState(INITIAL);
              setZapped(new Set());
              setZapMode(false);
            }}
          >
            {e.reset}
          </button>
        </div>

        <EditorCard
          icon="palette"
          title={e.colors}
          action={
            <button
              type="button"
              role="switch"
              aria-checked={state.colors}
              aria-label={e.colors}
              className="switch"
              onClick={() => set({ colors: !state.colors })}
            >
              <span>
                <Icon name={state.colors ? "check" : "close"} />
              </span>
            </button>
          }
        >
          <div className={`transition-opacity duration-300 ${state.colors ? "" : "pointer-events-none opacity-40"}`} aria-disabled={!state.colors}>
            <ColorWheel hue={state.hue} strength={state.strength} label={e.wheel} onChange={(hue, strength) => set({ hue, strength })} />
          </div>
          <div className="cgroup w-full">
            <button type="button" className="state" aria-pressed={state.invert} onClick={() => set({ invert: !state.invert })}>
              <Icon name="invert_colors" />
              {e.invert}
            </button>
            <button
              type="button"
              className="state"
              onClick={() => set({ colors: true, hue: Math.floor(Math.random() * 360), strength: 0.5 + Math.random() * 0.5 })}
            >
              <Icon name="shuffle" />
              {e.shuffle}
            </button>
          </div>
        </EditorCard>

        <EditorCard icon="text_fields" title={e.text}>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {fonts.map(font => (
              <button
                key={font}
                type="button"
                className="chip state"
                aria-pressed={state.font === font}
                onClick={() => set({ font })}
                style={{
                  fontFamily: font === "original" ? undefined : FONT_STACKS[font].body,
                  fontVariationSettings: font === "rounded" ? '"ROND" 100' : undefined,
                }}
              >
                {e.fonts[font]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <div className="space-y-1.5">
              <span className="block ps-1 text-label-md text-on-surface-variant">{e.size}</span>
              <div className="cgroup cgroup-s">
                <button type="button" className="state" aria-label={e.smaller} onClick={() => set({ size: Math.max(80, state.size - 10) })}>
                  <Icon name="remove" />
                </button>
                <span className="!min-w-14 !bg-surface-highest font-mono tabular-nums text-on-surface" aria-live="polite">
                  {state.size}%
                </span>
                <button type="button" className="state" aria-label={e.larger} onClick={() => set({ size: Math.min(140, state.size + 10) })}>
                  <Icon name="add" />
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="block ps-1 text-label-md text-on-surface-variant">{e.case}</span>
              <div className="cgroup cgroup-s" role="radiogroup" aria-label={e.case}>
                {cases.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={state.textCase === c.id}
                    aria-label={c.label}
                    title={c.label}
                    className="state !px-2.5"
                    onClick={() => set({ textCase: c.id })}
                  >
                    {c.text || <Icon name="format_clear" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </EditorCard>

        <EditorCard
          icon="ink_eraser"
          title={e.zap}
          action={
            <button type="button" className={`btn btn-xs state ${zapMode ? "btn-filled" : "btn-tonal"}`} aria-pressed={zapMode} onClick={() => setZapMode(z => !z)}>
              <Icon name="ads_click" />
              {e.zap}
            </button>
          }
        >
          <div className="flex min-h-8 items-center justify-between gap-2 text-body-md text-on-surface-variant">
            <span aria-live="polite">{zapped.size > 0 ? e.zapped(zapped.size) : e.zapHint}</span>
            {zapped.size > 0 && (
              <button type="button" className="btn btn-text btn-xs state" onClick={() => setZapped(new Set())}>
                {e.unzap}
              </button>
            )}
          </div>
        </EditorCard>

        <button type="button" className="btn btn-filled btn-m state mt-1 w-full" onClick={() => setNote(true)}>
          <Icon name="ios_share" />
          {e.share}
        </button>

        {note && (
          <div role="status" className="absolute inset-x-2 bottom-2 rounded-[12px] bg-inverse-surface px-4 py-3 text-body-md text-inverse-on-surface shadow-lg">
            {e.shareNote}
          </div>
        )}
      </div>
    </div>
  );
}
