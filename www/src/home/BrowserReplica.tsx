import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { useAppearance } from "../lib/appearance";
import { useReleases } from "../lib/releases";
import { CrescentMark, Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape, type ShapeName } from "../ui/Shape";
import { WORKSPACES, workspaceForAccent, type WorkspaceId } from "./workspaces";

// A working model of Hilal's window, drawn with the same tokens and shapes
// as the browser (HilalShell.css, HilalSidebar.css, newtab/newtab.css), at
// the browser's own sizes and scaled to fit. It is a model, not a picture:
// the clock is your clock, and the workspace chips recolor the whole page.

const WIDE = { width: 1180, height: 720 };
const COMPACT = { width: 560, height: 640 };

function useClock(locale: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(timer);
  }, []);
  return useMemo(() => {
    const parts = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).formatToParts(now);
    const hour = parts.find(p => p.type === "hour")?.value ?? "";
    const minute = parts.find(p => p.type === "minute")?.value ?? "";
    const period = parts.find(p => p.type === "dayPeriod")?.value ?? "";
    const date = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(now);
    return { hour, minute, period, date };
  }, [now, locale]);
}

function WindowControls({ os }: { os: string }) {
  if (os === "macos") {
    return (
      <div className="flex w-[72px] shrink-0 items-center gap-2 ps-1.5" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
      </div>
    );
  }
  return null;
}

function CaptionButtons({ os }: { os: string }) {
  if (os === "macos") return null;
  return (
    <div className="ms-1 flex items-center gap-3 text-on-surface-variant" aria-hidden="true">
      <span className="h-px w-3 bg-current" />
      <span className="h-3 w-3 rounded-[2px] border border-current" />
      <Icon name="close" size={18} />
    </div>
  );
}

function ToolbarIcon({ name }: { name: IconName }) {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-full text-on-surface-variant" aria-hidden="true">
      <Icon name={name} size={20} />
    </span>
  );
}

function WorkspaceChips({
  active,
  onSelect,
  size,
}: {
  active: WorkspaceId;
  onSelect: (id: WorkspaceId) => void;
  size: number;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-1.5">
      {WORKSPACES.map(ws => {
        const isActive = ws.id === active;
        return (
          <button
            key={ws.id}
            type="button"
            aria-pressed={isActive}
            aria-label={t.workspaces[ws.id]}
            title={t.workspaces[ws.id]}
            onClick={() => onSelect(ws.id)}
            className="relative grid place-items-center"
            style={{ width: size, height: size }}
          >
            <Shape
              name={isActive ? ws.shape : "circle"}
              stiffness={800}
              dampingRatio={0.6}
              className={`absolute inset-0 h-full w-full transition-colors duration-300 ${isActive ? "text-primary" : "text-primary-container"}`}
            />
            <Icon
              name={isActive ? ws.activeIcon : ws.icon}
              size={size * 0.52}
              className={`relative transition-colors duration-300 ${isActive ? "text-on-primary" : "text-on-primary-container"}`}
            />
          </button>
        );
      })}
      <span className="grid place-items-center text-primary" style={{ width: size, height: size }} aria-hidden="true">
        <Icon name="add" size={size * 0.6} />
      </span>
    </div>
  );
}

const SHORTCUT_SHAPES: ShapeName[] = ["sunny", "clover4", "cookie12", "pentagon", "cookie6"];

function NewTab({ compact }: { compact: boolean }) {
  const { t, locale } = useI18n();
  const clock = useClock(locale);
  const unit = compact ? 120 : 148;
  return (
    <div className="flex h-full flex-col items-center justify-center" aria-hidden="true">
      <div className="flex gap-2">
        <div className="relative grid place-items-center" style={{ width: unit, height: unit }}>
          <Shape name="cookie9" spin="forward" className="absolute inset-0 h-full w-full text-primary-container" />
          <span
            className="relative font-semibold tabular-nums text-on-primary-container"
            style={{ fontSize: unit * 0.49, letterSpacing: -2, lineHeight: 1 }}
          >
            {clock.hour}
          </span>
        </div>
        <div className="relative grid place-items-center" style={{ width: unit, height: unit }}>
          <Shape name="puffy" spin="reverse" className="absolute inset-0 h-full w-full text-tertiary-container" />
          <span className="relative flex flex-col items-center text-on-tertiary-container">
            <span className="font-semibold tabular-nums" style={{ fontSize: unit * 0.49, letterSpacing: -2, lineHeight: 1 }}>
              {clock.minute}
            </span>
            {clock.period && <span className="mt-1 text-[14px] font-semibold uppercase">{clock.period}</span>}
          </span>
        </div>
      </div>
      <span className="mt-3 rounded-full bg-surface-high px-4 py-1 text-[14px] text-on-surface-variant">{clock.date}</span>

      <div
        className="mt-7 flex h-14 items-center gap-3 rounded-full bg-surface-high ps-5 pe-2"
        style={{ width: compact ? 440 : 720 }}
      >
        <Icon name="search" size={24} className="text-on-surface-variant" />
        <span className="flex-1 truncate text-[17px] text-on-surface-variant">{t.replica.search}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-on-primary">
          <Icon name="arrow_forward" size={20} />
        </span>
      </div>

      <div className="mt-7 flex gap-5">
        {t.replica.shortcuts.slice(0, compact ? 4 : 5).map((name, i) => (
          <div key={name} className="flex w-[84px] flex-col items-center gap-2">
            <span className="relative grid h-14 w-14 place-items-center">
              <Shape name={SHORTCUT_SHAPES[i]} className="absolute inset-0 h-full w-full text-surface-high" />
              <span className="relative text-[20px] font-semibold text-on-surface">{name[0]}</span>
            </span>
            <span className="text-[13px] text-on-surface-variant">{name}</span>
          </div>
        ))}
        {!compact && (
          <div className="flex w-[84px] flex-col items-center gap-2">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-surface-high text-on-surface-variant">
              <Icon name="add" size={24} />
            </span>
            <span className="whitespace-nowrap text-[13px] text-on-surface-variant">{t.replica.addShortcut}</span>
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-6 flex gap-2">
          {(["bookmarks", "history", "download", "settings"] as IconName[]).map((icon, i) => (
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

function Sidebar({ active, onSelect }: { active: WorkspaceId; onSelect: (id: WorkspaceId) => void }) {
  const { t } = useI18n();
  const titles = t.replica.tabTitles[active];
  return (
    <div className="flex w-[240px] shrink-0 flex-col rounded-[20px] bg-surface-low p-2">
      <div className="px-1.5 pt-1.5">
        <WorkspaceChips active={active} onSelect={onSelect} size={36} />
      </div>
      <div className="mt-4 flex items-center justify-between px-3 text-[13px] text-on-surface-variant" aria-hidden="true">
        <span>{t.replica.tabs}</span>
        <Icon name="add" size={20} />
      </div>
      <div className="mt-1.5 flex flex-col gap-0.5" aria-hidden="true">
        <div className="flex h-10 items-center gap-3 rounded-full bg-primary-container px-3 text-[14px] text-on-primary-container transition-colors duration-300">
          <CrescentMark size={16} className="text-primary" />
          <span className="flex-1 truncate">{t.replica.newTab}</span>
          <Icon name="close" size={16} />
        </div>
        {titles.map(title => (
          <div key={title} className="flex h-10 items-center gap-3 rounded-full px-3 text-[14px] text-on-surface-variant">
            <Icon name="public" size={16} />
            <span className="truncate">{title}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto flex justify-between px-2 pb-1 text-on-surface-variant" aria-hidden="true">
        {(["bookmarks", "history", "download", "key", "shield", "settings"] as IconName[]).map(icon => (
          <Icon key={icon} name={icon} size={20} />
        ))}
      </div>
    </div>
  );
}

export function BrowserReplica({ active, onSelect }: { active: WorkspaceId; onSelect: (id: WorkspaceId) => void }) {
  const { t } = useI18n();
  const { os } = useReleases();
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
  const design = compact ? COMPACT : WIDE;
  const scale = width ? width / design.width : 1;

  return (
    <div ref={frame} className="relative w-full" style={{ height: width ? design.height * scale : undefined, aspectRatio: width ? undefined : `${WIDE.width} / ${WIDE.height}` }}>
      {width > 0 && (
        <div
          role="group"
          aria-label={t.replica.label}
          className="absolute start-0 top-0 flex origin-top-left flex-col overflow-hidden rounded-[22px] bg-surface shadow-[0_1px_0_0_var(--md-sys-color-outline-variant)_inset,0_40px_80px_-32px_rgb(0_0_0/0.45)] ring-1 ring-outline-variant/70 rtl:origin-top-right"
          style={{ width: design.width, height: design.height, transform: `scale(${scale})` }}
        >
          <div className="flex h-[52px] shrink-0 items-center gap-2.5 px-4">
            <WindowControls os={os} />
            {compact ? (
              <WorkspaceChips active={active} onSelect={onSelect} size={30} />
            ) : (
              <div className="flex items-center gap-1" aria-hidden="true">
                <ToolbarIcon name="arrow_back" />
                <ToolbarIcon name="arrow_forward" />
                <ToolbarIcon name="refresh" />
              </div>
            )}
            <div
              className="mx-auto flex h-10 min-w-0 flex-1 items-center gap-3 rounded-full bg-surface-high px-4 text-[14px] text-on-surface-variant"
              style={{ maxWidth: compact ? undefined : 560 }}
              aria-hidden="true"
            >
              <Icon name="info" size={18} />
              <span className="truncate">{t.replica.address}</span>
            </div>
            {!compact && (
              <div className="flex items-center" aria-hidden="true">
                <ToolbarIcon name="shield" />
                <ToolbarIcon name="extension" />
                <ToolbarIcon name="side_navigation" />
                <ToolbarIcon name="download" />
                <ToolbarIcon name="menu" />
              </div>
            )}
            <CaptionButtons os={os} />
          </div>
          <div className="flex min-h-0 flex-1 gap-2 px-2 pb-2">
            {!compact && <Sidebar active={active} onSelect={onSelect} />}
            <div className="min-w-0 flex-1 rounded-[16px] bg-surface ring-1 ring-outline-variant">
              <NewTab compact={compact} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function useActiveWorkspace(): [WorkspaceId, (id: WorkspaceId) => void] {
  const { accent, setAccent } = useAppearance();
  const active = workspaceForAccent(accent) ?? "personal";
  return [
    active,
    (id: WorkspaceId) => {
      const ws = WORKSPACES.find(w => w.id === id);
      if (ws) setAccent(ws.accent);
    },
  ];
}
