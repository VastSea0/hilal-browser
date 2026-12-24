import { useEffect, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { fromHsl, toHex } from "../lib/color";
import { accentHueChroma } from "../lib/theme";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { LIGHT_HUE, type Boost, type TextCase } from "./boost";
import { SamplePage } from "./SamplePage";

const PLAIN: Boost = {
  colors: false,
  hue: 132,
  vividness: 0.5,
  strength: 0.25,
  brightness: 0.5,
  colorBrowser: false,
  invert: false,
  font: "",
  size: 1,
  textCase: "none",
  zapped: [],
};

type PresetId = "calm" | "night" | "type" | "none";

const PRESETS: Record<PresetId, Boost> = {
  calm: { ...PLAIN, colors: true, hue: 10, vividness: 0.6, strength: 0.3, brightness: 0.55, colorBrowser: true },
  night: { ...PLAIN, colors: true, hue: 205, vividness: 0.75, strength: 0.32, colorBrowser: true, invert: true },
  type: { ...PLAIN, font: "Georgia, serif", size: 1.25, zapped: ["nav", ".newsletter", ".most-read", ".cookie-notice"] },
  none: PLAIN,
};

const FONTS = ["system-ui", "Georgia, serif", "sans-serif", "monospace"];

const CASES: { id: TextCase; sample: string }[] = [
  { id: "none", sample: "–" },
  { id: "capitalize", sample: "Aa" },
  { id: "uppercase", sample: "AA" },
  { id: "lowercase", sample: "aa" },
];

function Group({ icon, title, children }: { icon?: IconName; title?: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-[6px] bg-segment p-4 first:rounded-t-[20px] last:rounded-b-[20px]">
      {title && icon && (
        <legend className="contents">
          <span className="mb-3 flex items-center gap-2">
            <Icon name={icon} size={18} />
            {title}
          </span>
        </legend>
      )}
      {children}
    </fieldset>
  );
}

function Switch({ icon, label, hint, checked, onChange }: { icon?: IconName; label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      {icon && <Icon name={icon} size={18} className="shrink-0" />}
      <span className="flex-1">
        {label}
        {hint && <span className="block text-[12px] text-on-surface-variant">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
        <span>{checked && <Icon name="check" />}</span>
      </button>
    </label>
  );
}

function Slider({ label, value, min = 0, max = 1, onChange }: { label: string; value: number; min?: number; max?: number; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1.5">
      {label}
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={event => onChange(event.target.valueAsNumber)} className="w-full accent-primary" />
    </label>
  );
}

// The angle is the hue, and the distance from the middle how vivid it is.
function Wheel({ hue, vividness, onChange }: { hue: number; vividness: number; onChange: (color: Partial<Boost>) => void }) {
  const { t } = useI18n();
  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    onChange({
      hue: Math.round((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360,
      vividness: Math.min(1, Math.hypot(x, y) / (0.4 * box.width)),
    });
  };
  return (
    <div
      className="boost-wheel"
      style={{ "--hue": hue, "--light-hue": hue + LIGHT_HUE, "--vividness": vividness } as CSSProperties}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
    >
      {/* For the keyboard and screen readers */}
      <input type="range" min={0} max={359} step={5} value={hue} aria-label={t.boosts.editor.hue} onChange={event => onChange({ hue: event.target.valueAsNumber })} />
      <input type="range" min={0} max={1} step={0.05} value={vividness} aria-label={t.boosts.editor.vividness} onChange={event => onChange({ vividness: event.target.valueAsNumber })} />
      <span className="light" />
      <span />
    </div>
  );
}

// The card in which Hilal changes a Boost, with its most used parts.
function Editor({ name, boost, onChange, picking, onPick }: { name: string; boost: Boost; onChange: (change: Partial<Boost>) => void; picking: boolean; onPick: (on: boolean) => void }) {
  const { t } = useI18n();
  const e = t.boosts.editor;

  const shuffle = () =>
    onChange({
      colors: true,
      hue: Math.floor(Math.random() * 360),
      vividness: Math.random(),
      strength: 0.15 + Math.random() * 0.35,
      brightness: Math.random(),
      invert: Math.random() < 0.5,
    });

  return (
    <div role="group" aria-label={e.title} className="flex flex-col rounded-[28px] bg-popup p-2 text-[14px] text-on-surface shadow-(--hilal-popup-shadow)">
      <div className="flex items-center gap-1 py-2 ps-3 pe-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-title-md font-semibold">{name}</p>
          <p className="truncate text-body-sm text-on-surface-variant">{t.boosts.page.site}</p>
        </div>
        <button type="button" className="icon-btn state" aria-label={e.shuffle} title={e.shuffle} onClick={shuffle}>
          <Icon name="shuffle" size={20} />
        </button>
        <button type="button" className="icon-btn state" aria-label={e.reset} title={e.reset} onClick={() => onChange(PLAIN)}>
          <Icon name="restart_alt" size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-0.5">
        <Group>
          <Switch icon="palette" label={e.colors} checked={boost.colors} onChange={colors => onChange({ colors })} />
          <div className={`flex items-center gap-5 transition-opacity ${boost.colors ? "" : "opacity-50"}`}>
            <Wheel hue={boost.hue} vividness={boost.vividness} onChange={color => onChange({ colors: true, ...color })} />
            <div className="flex-1 space-y-3">
              <Slider label={e.strength} value={boost.strength} onChange={strength => onChange({ colors: true, strength })} />
              <Slider label={e.brightness} value={boost.brightness} onChange={brightness => onChange({ colors: true, brightness })} />
            </div>
          </div>
          <Switch label={e.colorBrowser} checked={boost.colorBrowser} onChange={colorBrowser => onChange({ colorBrowser })} />
        </Group>

        <Group>
          <Switch icon="invert_colors" label={e.invert} hint={e.invertHint} checked={boost.invert} onChange={invert => onChange({ invert })} />
        </Group>

        <Group icon="text_fields" title={e.text}>
          <select
            aria-label={e.font}
            value={boost.font}
            onChange={event => onChange({ font: event.target.value })}
            className="h-9 w-full rounded-full bg-secondary-container px-3 text-on-secondary-container"
          >
            <option value="">{e.siteFont}</option>
            {FONTS.map((font, i) => (
              <option key={font} value={font}>
                {e.fonts[i]}
              </option>
            ))}
          </select>
          <Slider label={`${e.size}: ${Math.round(100 * boost.size)}%`} value={boost.size} min={0.5} max={2} onChange={size => onChange({ size })} />
          <div className="cgroup cgroup-s w-full" role="radiogroup">
            {CASES.map(({ id, sample }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={boost.textCase === id}
                aria-label={e.cases[id]}
                title={e.cases[id]}
                onClick={() => onChange({ textCase: id })}
              >
                {sample}
              </button>
            ))}
          </div>
        </Group>

        <Group icon="bolt" title={e.zap}>
          <div className="flex items-center gap-3">
            <p className="flex-1 text-[12px] text-on-surface-variant">{e.zapHint}</p>
            <button type="button" aria-pressed={picking} className={`btn btn-xs state ${picking ? "btn-filled" : "btn-tonal"}`} onClick={() => onPick(!picking)}>
              {e.pick}
            </button>
          </div>
          {boost.zapped.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {boost.zapped.map(part => (
                <button key={part} type="button" title={e.undo} className="chip chip-tonal state !h-7 font-mono !text-[12px]" onClick={() => onChange({ zapped: boost.zapped.filter(p => p !== part) })}>
                  {part}
                  <Icon name="close" />
                </button>
              ))}
            </div>
          )}
        </Group>
      </div>
    </div>
  );
}

export function BoostsDemo() {
  const { t } = useI18n();
  const [preset, setPreset] = useState<PresetId>("calm");
  const [boost, setBoost] = useState(PRESETS.calm);
  const [picking, setPicking] = useState(false);
  const change = (values: Partial<Boost>) => setBoost(current => ({ ...current, ...values }));

  useEffect(() => {
    if (!picking) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setPicking(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picking]);

  // The browser takes a color like the one that was picked on the wheel.
  const accent = boost.colors && boost.colorBrowser && accentHueChroma(toHex(fromHsl(boost.hue, 0.75, 0.55)));

  return (
    <div className="space-y-4">
      <div className="cgroup w-full sm:w-auto" role="group" aria-label={t.boosts.presetsLabel}>
        {(Object.keys(PRESETS) as PresetId[]).map(id => (
          <button
            key={id}
            type="button"
            aria-pressed={preset === id}
            className="state max-sm:!px-2 max-sm:!text-[13px]"
            onClick={() => {
              setPreset(id);
              setBoost(PRESETS[id]);
              setPicking(false);
            }}
          >
            {t.boosts.presets[id]}
          </button>
        ))}
      </div>
      <div
        className="hilal-accent rounded-[28px] bg-(image:--hilal-frame-bg) px-2 pb-2 shadow-[0_36px_76px_-30px_rgb(0_0_0/0.42)] ring-1 ring-outline-variant/70"
        style={accent ? ({ "--hilal-hue": accent.h, "--hilal-chroma": accent.c } as CSSProperties) : undefined}
      >
        <div className="flex h-12 items-center text-on-frame-variant" aria-hidden="true">
          <span className="mx-auto flex h-9 w-full max-w-[600px] items-center gap-3 rounded-full bg-field ps-3.5 pe-1.5 text-[14px]">
            <Icon name="lock" size={16} className="shrink-0" />
            <span className="flex-1 truncate text-on-frame">{t.boosts.page.site}</span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-on-primary">
              <Icon name="bolt-fill" size={17} />
            </span>
          </span>
        </div>
        <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
          <SamplePage boost={boost} picking={picking} onZap={part => change({ zapped: [...boost.zapped, part] })} />
          <Editor name={preset === "none" ? t.boosts.editor.newName : t.boosts.presets[preset]} boost={boost} onChange={change} picking={picking} onPick={setPicking} />
        </div>
      </div>
    </div>
  );
}
