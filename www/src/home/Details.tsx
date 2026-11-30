import { useState, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape, type ShapeName } from "../ui/Shape";

type TabMode = "vertical" | "horizontal" | "both";

const SPRING = "var(--m3-spring-default-spatial-duration) var(--m3-spring-default-spatial)";

function Tile({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`flex flex-col gap-5 rounded-[32px] bg-surface-container p-6 sm:p-7 ${className}`}>{children}</div>;
}

function TileText({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-2">
      <h3 className="text-title-lg font-semibold text-on-surface">{title}</h3>
      <p className="text-body-lg text-on-surface-variant">{body}</p>
    </div>
  );
}

function TileIcon({ icon, shape }: { icon: IconName; shape: ShapeName }) {
  return (
    <span className="relative grid h-14 w-14 place-items-center">
      <Shape name={shape} className="absolute inset-0 h-full w-full text-primary-container" />
      <Icon name={icon} size={26} className="relative text-on-primary-container" />
    </span>
  );
}

// A tiny window whose sidebar and tab strip slide in and out with the mode.
function LayoutSketch({ mode }: { mode: TabMode }) {
  const sidebar = mode !== "horizontal";
  const strip = mode !== "vertical";
  return (
    <div className="aspect-[16/9] w-full overflow-hidden rounded-[18px] bg-surface p-2 ring-1 ring-outline-variant" aria-hidden="true">
      <div className="flex h-full flex-col gap-1.5">
        <div className="flex h-5 items-center gap-1.5 px-1">
          <span className="h-2 w-2 rounded-full bg-outline-variant" />
          <span className="h-2 w-2 rounded-full bg-outline-variant" />
          <span className="mx-auto h-3.5 w-2/5 rounded-full bg-surface-high" />
        </div>
        <div className="flex gap-1.5 overflow-hidden px-1" style={{ height: strip ? 18 : 0, opacity: strip ? 1 : 0, transition: `height ${SPRING}, opacity 200ms` }}>
          {[0, 1, 2].map(i => (
            <span key={i} className={`h-full w-1/5 rounded-full ${i === 0 ? "bg-primary-container" : "bg-surface-high"}`} />
          ))}
        </div>
        <div className="flex min-h-0 flex-1 gap-1.5">
          <div
            className="flex flex-col gap-1.5 overflow-hidden rounded-[12px] bg-surface-low"
            style={{ width: sidebar ? "26%" : 0, padding: sidebar ? 6 : 0, transition: `width ${SPRING}, padding ${SPRING}` }}
          >
            <span className="h-3 w-full shrink-0 rounded-full bg-primary-container" />
            <span className="h-3 w-4/5 shrink-0 rounded-full bg-surface-high" />
            <span className="h-3 w-3/5 shrink-0 rounded-full bg-surface-high" />
          </div>
          <div className="flex-1 rounded-[12px] bg-surface-lowest ring-1 ring-outline-variant/70" />
        </div>
      </div>
    </div>
  );
}

function SplitSketch() {
  return (
    <div className="flex aspect-[16/9] w-full gap-1.5 rounded-[18px] bg-surface p-2 ring-1 ring-outline-variant" aria-hidden="true">
      <div className="flex-1 space-y-1.5 rounded-[12px] bg-surface-lowest p-3 ring-1 ring-outline-variant/70">
        <span className="block h-2.5 w-3/4 rounded-full bg-primary-container" />
        <span className="block h-2 w-full rounded-full bg-surface-high" />
        <span className="block h-2 w-5/6 rounded-full bg-surface-high" />
        <span className="block h-2 w-2/3 rounded-full bg-surface-high" />
      </div>
      <div className="w-1 self-center rounded-full bg-outline" style={{ height: "30%" }} />
      <div className="flex-1 space-y-1.5 rounded-[12px] bg-surface-lowest p-3 ring-1 ring-outline-variant/70">
        <span className="block h-10 w-full rounded-[8px] bg-tertiary-container" />
        <span className="block h-2 w-full rounded-full bg-surface-high" />
        <span className="block h-2 w-4/6 rounded-full bg-surface-high" />
      </div>
    </div>
  );
}

function Keys({ combo }: { combo: string }) {
  return (
    <span className="flex shrink-0 gap-1" dir="ltr">
      {combo.split(" ").map(key => (
        <kbd key={key} className="kbd">
          {key}
        </kbd>
      ))}
    </span>
  );
}

export function Details() {
  const { t } = useI18n();
  const f = t.features;
  const [mode, setMode] = useState<TabMode>("vertical");

  return (
    <section className="py-16 sm:py-24" aria-labelledby="details-title">
      <div className="page">
        <h2 id="details-title" className="max-w-3xl text-display-md font-[620]">
          {f.title}
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <Tile className="md:col-span-2 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-8">
            <div className="space-y-5">
              <TileText title={f.tabs.title} body={f.tabs.body} />
              <div className="cgroup cgroup-s" role="radiogroup" aria-label={f.tabs.title}>
                {(["vertical", "horizontal", "both"] as TabMode[]).map(m => (
                  <button key={m} type="button" role="radio" aria-checked={mode === m} className="state" onClick={() => setMode(m)}>
                    {f.tabs[m]}
                  </button>
                ))}
              </div>
            </div>
            <LayoutSketch mode={mode} />
          </Tile>

          <Tile>
            <SplitSketch />
            <TileText title={f.split.title} body={f.split.body} />
          </Tile>

          <Tile>
            <TileIcon icon="side_navigation" shape="cookie4" />
            <TileText title={f.compact.title} body={f.compact.body} />
            <div className="mt-auto space-y-2">
              <div className="flex items-center justify-between gap-3 text-body-md text-on-surface-variant">
                {f.compact.sidebar}
                <Keys combo="Ctrl Alt M" />
              </div>
              <div className="flex items-center justify-between gap-3 text-body-md text-on-surface-variant">
                {f.compact.topbar}
                <Keys combo="Ctrl Alt T" />
              </div>
            </div>
          </Tile>

          <Tile>
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="flex h-14 flex-1 items-center justify-center rounded-[18px] bg-surface-high text-label-lg font-medium text-on-surface-variant">
                {f.arc.space}
              </span>
              <Icon name="arrow_forward" size={24} className="shrink-0 text-primary rtl:-scale-x-100" />
              <span className="flex h-14 flex-1 items-center justify-center rounded-full bg-primary text-label-lg font-medium text-on-primary">
                {f.arc.workspace}
              </span>
            </div>
            <TileText title={f.arc.title} body={f.arc.body} />
          </Tile>

          <Tile>
            <TileIcon icon="extension" shape="clover4" />
            <TileText title={f.addons.title} body={f.addons.body} />
          </Tile>

          <Tile className="md:col-span-2">
            <TileText title={f.shortcuts.title} body={f.shortcuts.body} />
            <ul className="seglist seglist-low">
              {f.shortcuts.rows.map(([action, combo]) => (
                <li key={action} className="!bg-surface-high flex items-center justify-between gap-4 px-4 py-3 text-body-lg text-on-surface">
                  {action}
                  <Keys combo={combo} />
                </li>
              ))}
            </ul>
          </Tile>

          <Tile>
            <div className="flex items-baseline gap-3" aria-hidden="true">
              <span className="expressive text-display-sm font-semibold text-primary">Aa</span>
              <span className="expressive text-display-sm font-semibold text-on-surface-variant">Ğğ</span>
              <span className="expressive text-display-sm font-semibold text-tertiary">İı</span>
            </div>
            <TileText title={f.languages.title} body={f.languages.body} />
          </Tile>
        </div>
      </div>
    </section>
  );
}
