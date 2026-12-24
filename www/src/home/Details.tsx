import { useState, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape, type ShapeName } from "../ui/Shape";

const LAYOUTS = ["vertical", "sidebar", "horizontal"] as const;
type Layout = (typeof LAYOUTS)[number];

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

// A tiny window whose parts slide in and out with the layout.
function LayoutSketch({ layout }: { layout: Layout }) {
  const row = (shown: boolean, height: number) => ({
    height: shown ? height : 0,
    opacity: shown ? 1 : 0,
    marginBottom: shown ? 6 : 0,
    transition: `height ${SPRING}, margin ${SPRING}, opacity 200ms`,
  });
  const tabs = layout !== "horizontal";
  return (
    <div className="flex aspect-[16/9] w-full flex-col overflow-hidden rounded-[18px] bg-(image:--hilal-frame-bg) p-2 ring-1 ring-outline-variant" aria-hidden="true">
      <div className="flex gap-1.5 overflow-hidden px-1" style={row(!tabs, 16)}>
        <span className="h-full w-1/5 rounded-full bg-tonal" />
        <span className="h-full w-1/5 rounded-full bg-field" />
        <span className="h-full w-1/5 rounded-full bg-field" />
      </div>
      <div className="overflow-hidden" style={row(layout !== "sidebar", 16)}>
        <span className="mx-auto block h-full w-1/2 rounded-full bg-field" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div
          className="flex flex-col gap-1.5 overflow-hidden"
          style={{ width: tabs ? "26%" : 0, marginInlineEnd: tabs ? 8 : 0, transition: `width ${SPRING}, margin ${SPRING}` }}
        >
          <span className="shrink-0 overflow-hidden rounded-full bg-field" style={row(layout === "sidebar", 16)} />
          <span className="h-3 w-full shrink-0 rounded-full bg-tonal" />
          <span className="h-3 w-4/5 shrink-0 rounded-full bg-field" />
          <span className="h-3 w-3/5 shrink-0 rounded-full bg-field" />
        </div>
        <div className="flex-1 rounded-[10px] bg-surface shadow-(--hilal-page-shadow)" />
      </div>
    </div>
  );
}

function SplitSketch() {
  return (
    <div className="flex aspect-[16/9] w-full gap-1.5 rounded-[18px] bg-(image:--hilal-frame-bg) p-2 ring-1 ring-outline-variant" aria-hidden="true">
      <div className="flex-1 space-y-1.5 rounded-[10px] bg-surface p-3 shadow-(--hilal-page-shadow)">
        <span className="block h-2.5 w-3/4 rounded-full bg-primary-container" />
        <span className="block h-2 w-full rounded-full bg-surface-high" />
        <span className="block h-2 w-5/6 rounded-full bg-surface-high" />
        <span className="block h-2 w-2/3 rounded-full bg-surface-high" />
      </div>
      <div className="w-1 self-center rounded-full bg-outline" style={{ height: "30%" }} />
      <div className="flex-1 space-y-1.5 rounded-[10px] bg-surface p-3 shadow-(--hilal-page-shadow)">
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
  const [layout, setLayout] = useState<Layout>("vertical");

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
                {LAYOUTS.map(name => (
                  <button key={name} type="button" role="radio" aria-checked={layout === name} className="state" onClick={() => setLayout(name)}>
                    {f.tabs[name]}
                  </button>
                ))}
              </div>
            </div>
            <LayoutSketch layout={layout} />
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
                <Keys combo="Ctrl Alt B" />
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

          <Tile className="md:col-span-2 lg:col-span-3">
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
        </div>
      </div>
    </section>
  );
}
