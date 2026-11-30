import { useEffect, useMemo, useState } from "react";
import { RELEASES_DATA } from "../data/changelogData";
import { useI18n } from "../i18n";
import { useContributors } from "../lib/live";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { renderInline } from "../ui/inline";
import { Shape } from "../ui/Shape";
import { fetchLiveChangelog, mergeLiveChangelog, type EnrichedReleaseGroup, type LiveChangelogPayload } from "../utils/changelog";

type TrackFilter = "all" | "desktop" | "android";

const STRINGS = {
  en: {
    title: "Changelog",
    lead: "Every desktop and Android release, and what has landed on main since the last one. It updates itself from GitHub.",
    contributors: "Contributors",
    all: "All",
    desktop: "Desktop",
    android: "Android",
    next: "Next release",
    dev: "On main, not released yet",
    added: "Added",
    changed: "Changed",
    fixed: "Fixed",
    commits: (n: number) => (n === 1 ? "1 commit" : `${n} commits`),
    showCommits: (n: number) => `Show the ${n} commits`,
    onGithub: "On GitHub",
  },
  tr: {
    title: "Sürüm notları",
    lead: "Her masaüstü ve Android sürümü ve sonuncusundan bu yana main dalına girenler. GitHub'dan kendiliğinden güncellenir.",
    contributors: "Katkıda bulunanlar",
    all: "Tümü",
    desktop: "Masaüstü",
    android: "Android",
    next: "Sıradaki sürüm",
    dev: "main dalında, henüz yayımlanmadı",
    added: "Eklenenler",
    changed: "Değişenler",
    fixed: "Düzeltilenler",
    commits: (n: number) => `${n} commit`,
    showCommits: (n: number) => `${n} commit'i göster`,
    onGithub: "GitHub'da",
  },
};

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={`${i}-${item}`} className="flex gap-3 text-body-lg text-on-surface-variant">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span className="min-w-0">{renderInline(item)}</span>
        </li>
      ))}
    </ul>
  );
}

function Group({ label, icon, tone, items }: { label: string; icon: IconName; tone: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-3">
      <span className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-label-lg font-semibold ${tone}`}>
        <Icon name={icon} size={18} />
        {label}
      </span>
      <Bullets items={items} />
    </div>
  );
}

function Release({ rel, s }: { rel: EnrichedReleaseGroup; s: (typeof STRINGS)["en"] }) {
  const { formatDate } = useI18n();
  const hasHighlights =
    rel.highlights && (rel.highlights.added.length > 0 || rel.highlights.changed.length > 0 || rel.highlights.fixed.length > 0);
  const hasSections = Boolean(rel.noteSections && rel.noteSections.length > 0);
  const structured = Boolean(hasHighlights || hasSections);
  const shape = rel.isDev ? "soft-burst" : rel.track === "android" ? "clover4" : "cookie9";

  const commits = (
    <ul className="seglist">
      {rel.commits.map(c => (
        <li key={c.hash} className="flex items-baseline justify-between gap-4 !bg-surface-low px-4 py-2.5">
          <span className="text-body-md text-on-surface">{c.subject}</span>
          <a href={c.githubUrl} target="_blank" rel="noreferrer" title={c.author} className="shrink-0 font-mono text-[12px] text-primary hover:underline">
            {c.shortHash}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <section id={rel.tag} className="relative scroll-mt-24 ps-12 sm:ps-16">
      <span className="absolute start-0 top-6 grid h-9 w-9 place-items-center sm:h-11 sm:w-11">
        <Shape name={shape} className={`absolute inset-0 h-full w-full ${rel.isDev ? "text-tertiary-container" : "text-primary"}`} />
        <Icon
          name={rel.isDev ? "fork_right" : rel.track === "android" ? "android" : "computer"}
          size={18}
          className={`relative ${rel.isDev ? "text-on-tertiary-container" : "text-on-primary"}`}
        />
      </span>
      <article className="space-y-6 rounded-[28px] bg-surface-container p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-headline-md font-semibold">{rel.isDev ? s.next : rel.tag}</h2>
            <p className="text-body-md text-on-surface-variant">
              {rel.isDev ? s.dev : rel.track === "android" ? s.android : s.desktop}
              {rel.date && (
                <>
                  {" · "}
                  <time dateTime={rel.date}>{formatDate(rel.date)}</time>
                </>
              )}
            </p>
          </div>
          <a href={rel.compareUrl || rel.githubUrl} target="_blank" rel="noreferrer" className="btn btn-outlined btn-xs state">
            {rel.isDev && rel.commitCount > 0 ? s.commits(rel.commitCount) : s.onGithub}
            <Icon name="open_in_new" />
          </a>
        </header>

        {rel.summary && <p className="text-body-lg text-on-surface">{renderInline(rel.summary)}</p>}

        {hasSections &&
          rel.noteSections!.map(sec => (
            <div key={sec.heading} className="space-y-3">
              <h3 className="text-title-md font-semibold">{sec.heading}</h3>
              <Bullets items={sec.items} />
            </div>
          ))}

        {hasHighlights && rel.highlights && (
          <div className="space-y-6">
            <Group label={s.added} icon="add_circle" tone="bg-primary-container text-on-primary-container" items={rel.highlights.added} />
            <Group label={s.changed} icon="sync" tone="bg-secondary-container text-on-secondary-container" items={rel.highlights.changed} />
            <Group label={s.fixed} icon="check_circle" tone="bg-tertiary-container text-on-tertiary-container" items={rel.highlights.fixed} />
          </div>
        )}

        {rel.commits.length > 0 &&
          (structured ? (
            <details className="group">
              <summary className="state inline-flex h-10 list-none items-center gap-1.5 rounded-full px-3 text-label-lg font-medium text-on-surface-variant [&::-webkit-details-marker]:hidden">
                <Icon name="chevron_right" size={20} className="transition-transform duration-300 group-open:rotate-90 rtl:-scale-x-100" />
                {s.showCommits(rel.commits.length)}
              </summary>
              <div className="mt-3">{commits}</div>
            </details>
          ) : (
            commits
          ))}
      </article>
    </section>
  );
}

export default function ChangelogPage() {
  const { lang } = useI18n();
  const s = lang === "tr" ? STRINGS.tr : STRINGS.en;
  const contributors = useContributors();
  const [live, setLive] = useState<LiveChangelogPayload | null>(null);
  const [filter, setFilter] = useState<TrackFilter>("all");

  useEffect(() => {
    let active = true;
    fetchLiveChangelog().then(payload => {
      if (active && payload) setLive(payload);
    });
    return () => {
      active = false;
    };
  }, []);

  const releases = useMemo(() => mergeLiveChangelog(RELEASES_DATA, live), [live]);
  const visible = useMemo(
    () => (filter === "all" ? releases : releases.filter(r => r.track === filter || (r.isDev && filter === "desktop"))),
    [releases, filter]
  );
  const counts = useMemo(
    () => ({
      desktop: releases.filter(r => r.track === "desktop").length,
      android: releases.filter(r => r.track === "android").length,
    }),
    [releases]
  );

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-display-lg font-[640]">{s.title}</h1>
          <p className="text-lead text-on-surface-variant">{s.lead}</p>
        </div>
        <div className="space-y-2">
          <p className="text-label-lg font-medium text-on-surface-variant">{s.contributors}</p>
          <div className="flex -space-x-2 rtl:space-x-reverse">
            {contributors.map(c => (
              <a key={c.username} href={c.githubUrl} target="_blank" rel="noreferrer" title={`${c.name} · ${s.commits(c.contributions)}`}>
                <img
                  src={`${c.avatarUrl}?size=80`}
                  alt={c.name}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-10 w-10 rounded-full bg-surface-high object-cover ring-4 ring-surface"
                />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="cgroup mt-10" role="radiogroup" aria-label={s.title}>
        {(
          [
            ["all", s.all, null],
            ["desktop", s.desktop, counts.desktop],
            ["android", s.android, counts.android],
          ] as [TrackFilter, string, number | null][]
        ).map(([id, label, count]) => (
          <button key={id} type="button" role="radio" aria-checked={filter === id} className="state" onClick={() => setFilter(id)}>
            {label}
            {count ? <span className="font-mono text-[12px] opacity-75">{count}</span> : null}
          </button>
        ))}
      </div>

      <div className="relative mt-10 space-y-6 before:absolute before:start-[17px] before:top-8 before:bottom-8 before:w-0.5 before:rounded-full before:bg-outline-variant sm:before:start-[21px]">
        {visible.map(rel => (
          <Release key={rel.tag} rel={rel} s={s} />
        ))}
      </div>
    </div>
  );
}
