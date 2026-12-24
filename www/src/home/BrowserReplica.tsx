import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { detectPlatform } from "../lib/downloads";
import { CrescentMark, Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape, type ShapeName } from "../ui/Shape";
import { useActiveWorkspace, WORKSPACES } from "./workspaces";

// A working model of Hilal's window, drawn at the browser's own sizes and
// scaled to fit: its clock is right, and its workspaces recolor the whole site.

const WIDE = { width: 1180, height: 720 };
const COMPACT = { width: 560, height: 640 };

const SHORTCUT_SHAPES: ShapeName[] = ["sunny", "clover4", "cookie12", "pentagon", "cookie6"];

const PINNED_TABS = [
  { letter: "M", color: "#ea4335" },
  { letter: "31", color: "#1a73e8" },
  { letter: "N", color: "#191919" },
];

function useClock(locale: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(timer);
  }, []);
  return useMemo(() => {
    const parts = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).formatToParts(now);
    const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
    const date = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(now);
    return { hour: part("hour"), minute: part("minute"), period: part("dayPeriod"), date };
  }, [now, locale]);
}

function ToolbarIcon({ name }: { name: IconName }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center">
      <Icon name={name} size={19} />
    </span>
  );
}

function WindowButtons({ side }: { side: "start" | "end" }) {
  if ((detectPlatform() === "macos") !== (side === "start")) return null;
  return side === "start" ? (
    <div className="flex w-[72px] shrink-0 items-center gap-2 ps-1.5">
      <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
      <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
      <span className="h-3 w-3 rounded-full bg-[#28c840]" />
    </div>
  ) : (
    <div className="ms-2 flex items-center gap-4 pe-2">
      <span className="h-px w-3 bg-current" />
      <span className="h-3 w-3 rounded-[2px] border border-current" />
      <Icon name="close" size={18} />
    </div>
  );
}

function AddressBar() {
  const { t } = useI18n();
  return (
    <span className="mx-auto flex h-9 min-w-0 flex-1 items-center gap-3 rounded-full bg-field px-3.5 text-[14px] sm:max-w-[600px]">
      <Icon name="search" size={18} className="shrink-0" />
      <span className="truncate">{t.replica.address}</span>
    </span>
  );
}

function WorkspaceBar() {
  const { t } = useI18n();
  const [active, select] = useActiveWorkspace();
  return (
    <div className="flex items-center justify-center gap-1.5">
      {WORKSPACES.map(workspace => {
        const isActive = workspace.id === active;
        return (
          <button
            key={workspace.id}
            type="button"
            aria-pressed={isActive}
            aria-label={t.workspaces[workspace.id]}
            title={t.workspaces[workspace.id]}
            onClick={() => select(workspace.id)}
            className="relative grid h-8 w-8 place-items-center"
          >
            <Shape
              name={isActive ? workspace.shape : "circle"}
              stiffness={800}
              dampingRatio={0.6}
              className={`absolute inset-0 h-full w-full transition-colors duration-300 ${isActive ? "text-primary-container" : "text-transparent"}`}
            />
            <Icon
              name={isActive ? workspace.activeIcon : workspace.icon}
              size={17}
              className={`relative transition-colors duration-300 ${isActive ? "text-on-primary-container" : "text-on-frame-variant"}`}
            />
          </button>
        );
      })}
      <span className="grid h-8 w-8 place-items-center text-on-frame-variant" aria-hidden="true">
        <Icon name="add" size={19} />
      </span>
    </div>
  );
}

function Tab({ title, selected }: { title: string; selected?: boolean }) {
  return (
    <div className={`flex h-9 items-center gap-2.5 rounded-full ps-3 pe-2.5 ${selected ? "bg-tonal text-on-tonal" : ""}`}>
      {selected ? <CrescentMark size={16} /> : <Icon name="public" size={16} className="text-on-frame-variant" />}
      <span className="flex-1 truncate">{title}</span>
      {selected && <Icon name="close" size={15} />}
    </div>
  );
}

function TabGroup({ name, color, tabs = [] }: { name: string; color: string; tabs?: readonly string[] }) {
  return (
    <>
      <div className="flex h-9 items-center gap-2.5 px-3 font-semibold">
        <Icon name={tabs.length ? "folder_open-fill" : "folder-fill"} size={18} style={{ color }} />
        {name}
      </div>
      {tabs.length > 0 && (
        <div className="ms-[19px] flex flex-col gap-0.5 border-s-2 ps-2" style={{ borderColor: color }}>
          {tabs.map(title => (
            <Tab key={title} title={title} />
          ))}
        </div>
      )}
    </>
  );
}

function Sidebar() {
  const { t } = useI18n();
  const [active] = useActiveWorkspace();
  const [openGroup, closedGroup] = t.replica.folders[active];
  return (
    <div className="flex w-[260px] shrink-0 flex-col text-[13.5px] text-on-frame">
      <WorkspaceBar />
      <div className="flex min-h-0 flex-1 flex-col" aria-hidden="true">
        <div className="mt-2 flex h-9 items-center gap-1 ps-3 text-[12px] font-semibold text-on-frame-variant">
          <span className="flex-1">{t.workspaces[active]}</span>
          <Icon name="history" size={17} className="mx-1.5" />
          <Icon name="create_new_folder" size={17} className="mx-1.5" />
          <Icon name="add" size={18} className="mx-1.5" />
        </div>
        <div className="mb-2.5 grid grid-cols-4 gap-1.5">
          {PINNED_TABS.map(({ letter, color }) => (
            <span key={letter} className="grid h-12 place-items-center rounded-[14px] bg-field">
              <span className="grid h-5 w-5 place-items-center rounded-[5px] text-[10px] font-bold text-white" style={{ background: color }}>
                {letter}
              </span>
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-0.5">
          <Tab title={t.replica.newTab} selected />
          <TabGroup name={openGroup} color="#4a8cf7" tabs={t.replica.tabTitles[active]} />
          <TabGroup name={closedGroup} color="#a35ad8" />
        </div>
        <div className="mt-auto flex text-on-frame-variant">
          <ToolbarIcon name="settings" />
          <ToolbarIcon name="history" />
          <ToolbarIcon name="bookmarks" />
        </div>
      </div>
    </div>
  );
}

function NewTab({ compact }: { compact: boolean }) {
  const { t, locale } = useI18n();
  const { hour, minute, period, date } = useClock(locale);
  const size = compact ? 120 : 148;
  const digits = "relative font-semibold leading-none tracking-[-2px] tabular-nums";
  return (
    <div className="flex h-full flex-col items-center justify-center" aria-hidden="true">
      <div className="flex gap-2" style={{ fontSize: size * 0.49 }}>
        <div className="relative grid place-items-center text-on-primary-container" style={{ width: size, height: size }}>
          <Shape name="cookie9" spin="forward" className="absolute inset-0 h-full w-full text-primary-container" />
          <span className={digits}>{hour}</span>
        </div>
        <div className="relative grid place-items-center text-on-tertiary-container" style={{ width: size, height: size }}>
          <Shape name="puffy" spin="reverse" className="absolute inset-0 h-full w-full text-tertiary-container" />
          <span className="relative text-center">
            <span className={`${digits} block`}>{minute}</span>
            {period && <span className="block text-[14px] font-semibold uppercase">{period}</span>}
          </span>
        </div>
      </div>
      <span className="mt-3 rounded-full bg-surface-high px-4 py-1 text-[14px] text-on-surface-variant">{date}</span>

      <div className="mt-7 flex h-14 items-center gap-3 rounded-full bg-surface-high ps-5 pe-2" style={{ width: compact ? 440 : 720 }}>
        <Icon name="search" size={24} className="text-on-surface-variant" />
        <span className="flex-1 truncate text-[17px] text-on-surface-variant">{t.replica.search}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-on-primary">
          <Icon name="arrow_forward" size={20} />
        </span>
      </div>

      <div className="mt-7 flex gap-5 text-[13px] text-on-surface-variant">
        {t.replica.shortcuts.slice(0, compact ? 4 : 5).map((name, i) => (
          <div key={name} className="flex w-[84px] flex-col items-center gap-2">
            <span className="relative grid h-14 w-14 place-items-center">
              <Shape name={SHORTCUT_SHAPES[i]} className="absolute inset-0 h-full w-full text-surface-high" />
              <span className="relative text-[20px] font-semibold text-on-surface">{name[0]}</span>
            </span>
            {name}
          </div>
        ))}
        {!compact && (
          <div className="flex w-[84px] flex-col items-center gap-2 whitespace-nowrap">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-surface-high">
              <Icon name="add" size={24} />
            </span>
            {t.replica.addShortcut}
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-6 flex gap-2">
          {(["bookmarks", "history", "download", "settings"] as const).map((icon, i) => (
            <span key={icon} className="flex h-9 items-center gap-2 rounded-full bg-surface-high px-4 text-[14px] text-on-surface">
              <Icon name={icon} size={18} className="text-primary" />
              {t.replica.chips[i]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function BrowserReplica() {
  const { t } = useI18n();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  const compact = width > 0 && width < 760;
  const size = compact ? COMPACT : WIDE;
  const scale = (width || size.width) / size.width;

  return (
    <div ref={frame} style={{ height: size.height * scale }}>
      <div
        role="group"
        aria-label={t.replica.label}
        className="flex origin-top-left flex-col overflow-hidden rounded-[22px] bg-(image:--hilal-frame-bg) px-2 pb-2 shadow-[0_40px_80px_-32px_rgb(0_0_0/0.45)] ring-1 ring-outline-variant/70 rtl:origin-top-right"
        style={{ ...size, transform: `scale(${scale})` }}
      >
        <div className="flex h-12 shrink-0 items-center text-on-frame-variant" aria-hidden={compact ? undefined : true}>
          <WindowButtons side="start" />
          {compact ? (
            <div className="me-3">
              <WorkspaceBar />
            </div>
          ) : (
            <>
              <ToolbarIcon name="side_navigation" />
              <ToolbarIcon name="arrow_back" />
              <ToolbarIcon name="arrow_forward" />
              <ToolbarIcon name="refresh" />
            </>
          )}
          <AddressBar />
          {!compact && (
            <>
              <ToolbarIcon name="palette" />
              <ToolbarIcon name="extension" />
              <ToolbarIcon name="menu" />
            </>
          )}
          <WindowButtons side="end" />
        </div>
        <div className="flex min-h-0 flex-1 gap-2">
          {!compact && <Sidebar />}
          <div className="min-w-0 flex-1 rounded-[14px] bg-surface shadow-(--hilal-page-shadow)">
            <NewTab compact={compact} />
          </div>
        </div>
      </div>
    </div>
  );
}
