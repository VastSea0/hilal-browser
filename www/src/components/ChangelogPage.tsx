import { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { RELEASES_DATA } from "../data/changelogData";
import { CONTRIBUTORS_DATA, ContributorItem } from "../data/contributorsData";
import { fetchGithubContributors, mergeContributors } from "../utils/github";
import {
  EnrichedReleaseGroup,
  fetchLiveChangelog,
  LiveChangelogPayload,
  mergeLiveChangelog,
} from "../utils/changelog";

interface ChangelogPageProps {
  lang: "tr" | "en";
  onBack?: () => void;
  onOpenDownload?: () => void;
}

const springTransition = {
  type: "spring" as const,
  stiffness: 380,
  damping: 26,
};

const m3FadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: springTransition,
  },
};

const m3Stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Escape before formatting so raw HTML in the changelog cannot reach the DOM.
function formatHighlightText(text: string) {
  return escapeHtml(text)
    .replace(
      /\*\*(.*?)\*\*/g,
      '<strong class="font-semibold text-[var(--on-surface)]">$1</strong>'
    )
    .replace(
      /`([^`]+)`/g,
      '<code class="px-1.5 py-0.5 rounded bg-m3-container-high font-mono text-xs text-[var(--primary)]">$1</code>'
    );
}

type TrackFilter = "all" | "desktop" | "android";

export default function ChangelogPage({ lang }: ChangelogPageProps) {
  const [liveContributors, setLiveContributors] = useState<ContributorItem[] | null>(null);
  const [liveFeed, setLiveFeed] = useState<LiveChangelogPayload | null>(null);
  const [filter, setFilter] = useState<TrackFilter>("all");
  const contributors = mergeContributors(CONTRIBUTORS_DATA, liveContributors);

  useEffect(() => {
    let active = true;
    let lastLoaded = 0;

    const loadLive = () => {
      fetchLiveChangelog().then((payload) => {
        if (active && payload) {
          lastLoaded = Date.now();
          setLiveFeed(payload);
        }
      });
    };

    loadLive();
    fetchGithubContributors(CONTRIBUTORS_DATA).then((list) => {
      if (active) setLiveContributors(list);
    });

    const interval = window.setInterval(() => {
      if (!document.hidden) loadLive();
    }, 120000);

    const onVisibility = () => {
      if (!document.hidden && Date.now() - lastLoaded >= 120000) {
        loadLive();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const enrichedReleases = useMemo<EnrichedReleaseGroup[]>(
    () => mergeLiveChangelog(RELEASES_DATA, liveFeed),
    [liveFeed]
  );

  const visibleReleases = useMemo(() => {
    if (filter === "all") return enrichedReleases;
    return enrichedReleases.filter(
      (rel) => rel.track === filter || (rel.isDev && filter === "desktop")
    );
  }, [enrichedReleases, filter]);

  const counts = useMemo(() => {
    let desktop = 0;
    let android = 0;
    for (const rel of enrichedReleases) {
      if (rel.track === "desktop") desktop += 1;
      else if (rel.track === "android") android += 1;
    }
    return { desktop, android };
  }, [enrichedReleases]);

  const formatDate = (isoStr: string) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return isoStr.slice(0, 10);
      if (lang === "tr") {
        return d.toLocaleDateString("tr-TR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      }
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return isoStr.slice(0, 10);
    }
  };

  const t =
    lang === "tr"
      ? {
          title: "Sürüm Notları",
          subtitle:
            "Hilal Browser için yayınlanan masaüstü ve Android sürümleri ile main dalındaki son değişiklikler GitHub üzerinden otomatik güncellenir.",
          contributors: "Katkıda Bulunanlar:",
          filterAll: "Tümü",
          filterDesktop: "Masaüstü",
          filterAndroid: "Android",
          devHeading: "Sıradaki Sürüm",
          devBadge: "Geliştirme • main",
          desktopBadge: "Masaüstü",
          androidBadge: "Android",
          added: "Eklenenler",
          changed: "Değiştirilenler",
          fixed: "Düzeltmeler",
          commitsCount: (n: number) => `${n} Commit`,
          showCommits: (n: number) => `Bu gruptaki commit'leri göster (${n})`,
        }
      : {
          title: "Changelog",
          subtitle:
            "Desktop and Android releases alongside the latest commits on main, synced automatically from GitHub.",
          contributors: "Contributors:",
          filterAll: "All",
          filterDesktop: "Desktop",
          filterAndroid: "Android",
          devHeading: "Next Release",
          devBadge: "Development • main",
          desktopBadge: "Desktop",
          androidBadge: "Android",
          added: "Added",
          changed: "Changed",
          fixed: "Fixed",
          commitsCount: (n: number) => `${n} Commits`,
          showCommits: (n: number) => `Show commits in this group (${n})`,
        };

  return (
    <div className="min-h-screen pt-36 sm:pt-44 pb-28 px-4 sm:px-6 bg-m3-surface text-[var(--on-surface)]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          variants={m3Stagger}
          initial="hidden"
          animate="visible"
          className="text-center space-y-5 mb-16"
        >
          <motion.h1
            variants={m3FadeIn}
            className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-[var(--on-surface)] leading-[1.05]"
            style={{ fontStretch: "110%" }}
          >
            {t.title}
          </motion.h1>

          <motion.p
            variants={m3FadeIn}
            className="max-w-2xl mx-auto text-base sm:text-lg text-[var(--on-surface-variant)] leading-relaxed font-normal"
          >
            {t.subtitle}
          </motion.p>

          {/* Contributors + Track Filter */}
          <motion.div
            variants={m3FadeIn}
            className="pt-2 flex flex-col items-center gap-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-m3-container border border-[var(--outline-variant)]/30 text-xs font-semibold text-[var(--on-surface)]">
              <i className="text-base text-[var(--primary)]">group</i>
              <span>{t.contributors}</span>
              <div className="flex items-center -space-x-1.5 ml-1">
                {contributors.map((c) => (
                  <a
                    key={c.username}
                    href={c.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${c.name} (@${c.username}) • ${c.contributions} commit`}
                    className="w-6 h-6 rounded-full ring-2 ring-m3-surface overflow-hidden hover:scale-110 transition-transform"
                  >
                    <img
                      src={c.avatarUrl}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>

            {/* Platform filter pills */}
            <div
              role="tablist"
              aria-label={t.title}
              className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-m3-container-low border border-[var(--outline-variant)]/25"
            >
              {(
                [
                  { id: "all", label: t.filterAll, icon: "view_timeline", count: null },
                  { id: "desktop", label: t.filterDesktop, icon: "desktop_windows", count: counts.desktop },
                  { id: "android", label: t.filterAndroid, icon: "smartphone", count: counts.android },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`h-9 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                      active
                        ? "bg-[var(--primary)] text-[var(--on-primary)] shadow-xs"
                        : "bg-transparent text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-m3-container"
                    }`}
                  >
                    <i className="text-base">{tab.icon}</i>
                    <span>{tab.label}</span>
                    {tab.count !== null && tab.count > 0 && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full font-mono text-[11px] tabular-nums ${
                          active
                            ? "bg-[var(--on-primary)]/15 text-[var(--on-primary)]"
                            : "bg-m3-container-high text-[var(--on-surface-variant)]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* Timeline List */}
        <div className="relative pl-6 sm:pl-10 space-y-10 before:absolute before:left-[11px] sm:before:left-[19px] before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--outline-variant)]/30">
          {visibleReleases.map((rel) => {
            const hasHighlights =
              Boolean(rel.highlights) &&
              ((rel.highlights?.added.length || 0) > 0 ||
                (rel.highlights?.changed.length || 0) > 0 ||
                (rel.highlights?.fixed.length || 0) > 0);
            const hasNoteSections = Boolean(rel.noteSections && rel.noteSections.length > 0);
            const hasStructuredNotes = hasHighlights || hasNoteSections;

            return (
              <section key={rel.tag} id={rel.tag} className="relative">
                {/* Timeline Node */}
                <div
                  className={`absolute -left-[31px] sm:-left-[47px] top-6 w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-xs z-10 ${
                    rel.isDev
                      ? "bg-[var(--tertiary-container)] border-[var(--tertiary)] text-[var(--on-tertiary-container)]"
                      : rel.track === "android"
                        ? "bg-[var(--secondary-container)] border-[var(--secondary)] text-[var(--on-secondary-container)]"
                        : "bg-m3-container-high border-[var(--primary)] text-[var(--primary)]"
                  }`}
                >
                  <i className="text-xs">
                    {rel.isDev
                      ? "fork_right"
                      : rel.track === "android"
                        ? "smartphone"
                        : "label"}
                  </i>
                </div>

                <article className="w-full rounded-[28px] bg-m3-container-lowest border border-[var(--outline-variant)]/25 p-6 sm:p-8 space-y-5 m-0 shadow-xs">
                  {/* Release Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--on-surface)] m-0">
                        {rel.isDev ? t.devHeading : rel.tag}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold ${
                          rel.isDev
                            ? "bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]"
                            : rel.track === "android"
                              ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                              : "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                        }`}
                      >
                        <i className="text-sm">
                          {rel.isDev
                            ? "bolt"
                            : rel.track === "android"
                              ? "smartphone"
                              : "desktop_windows"}
                        </i>
                        <span>
                          {rel.isDev
                            ? t.devBadge
                            : rel.track === "android"
                              ? t.androidBadge
                              : t.desktopBadge}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[var(--on-surface-variant)] font-medium">
                      {rel.date && (
                        <span className="inline-flex items-center gap-1.5">
                          <i className="text-sm opacity-70">calendar_today</i>
                          <time dateTime={rel.date}>{formatDate(rel.date)}</time>
                        </span>
                      )}
                      <span>•</span>
                      <a
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-[var(--outline-variant)]/30 hover:border-[var(--primary)] text-[var(--on-surface-variant)] hover:text-[var(--primary)] hover:bg-[var(--primary-container)]/10 transition-all no-underline shadow-xs"
                        href={rel.compareUrl || rel.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>
                          {rel.isDev && rel.commitCount > 0
                            ? t.commitsCount(rel.commitCount)
                            : "GitHub"}
                        </span>
                        <i className="text-xs opacity-70">open_in_new</i>
                      </a>
                    </div>
                  </div>

                  {/* Optional release lead summary */}
                  {rel.summary && (
                    <p className="text-sm sm:text-base text-[var(--on-surface-variant)] leading-relaxed m-0">
                      {rel.summary}
                    </p>
                  )}

                  {/* Custom Markdown Sections (e.g. Android release notes from GitHub Releases) */}
                  {hasNoteSections && rel.noteSections && (
                    <div className="space-y-5 text-sm text-[var(--on-surface)]">
                      {rel.noteSections.map((sec, sIdx) => (
                        <div key={sIdx} className="space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-[var(--primary-container)] text-[var(--on-primary-container)]">
                            <span>{sec.heading}</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-2 leading-relaxed text-[var(--on-surface)] marker:text-[var(--primary)]">
                            {sec.items.map((item, idx) => (
                              <li
                                key={idx}
                                dangerouslySetInnerHTML={{
                                  __html: formatHighlightText(item),
                                }}
                              />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Highlights (Added, Changed, Fixed) */}
                  {hasHighlights && rel.highlights && (
                    <div className="space-y-5 text-sm text-[var(--on-surface)]">
                      {rel.highlights.added.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <i className="text-sm">add_circle</i>
                            <span>{t.added}</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-2 leading-relaxed text-[var(--on-surface)] marker:text-emerald-500">
                            {rel.highlights.added.map((item, idx) => (
                              <li
                                key={idx}
                                dangerouslySetInnerHTML={{
                                  __html: formatHighlightText(item),
                                }}
                              />
                            ))}
                          </ul>
                        </div>
                      )}

                      {rel.highlights.changed.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <i className="text-sm">sync</i>
                            <span>{t.changed}</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-2 leading-relaxed text-[var(--on-surface)] marker:text-amber-500">
                            {rel.highlights.changed.map((item, idx) => (
                              <li
                                key={idx}
                                dangerouslySetInnerHTML={{
                                  __html: formatHighlightText(item),
                                }}
                              />
                            ))}
                          </ul>
                        </div>
                      )}

                      {rel.highlights.fixed.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400">
                            <i className="text-sm">check_circle</i>
                            <span>{t.fixed}</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-2 leading-relaxed text-[var(--on-surface)] marker:text-rose-500">
                            {rel.highlights.fixed.map((item, idx) => (
                              <li
                                key={idx}
                                dangerouslySetInnerHTML={{
                                  __html: formatHighlightText(item),
                                }}
                              />
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Commit list: inline if no structured notes, or collapsible accordion when structured notes exist */}
                  {rel.commits.length > 0 &&
                    (hasStructuredNotes ? (
                      <details className="group pt-2 border-t border-[var(--outline-variant)]/20">
                        <summary className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] cursor-pointer list-none select-none py-1">
                          <i className="text-base transition-transform duration-200 group-open:rotate-90">
                            chevron_right
                          </i>
                          <span>{t.showCommits(rel.commits.length)}</span>
                        </summary>
                        <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-[var(--on-surface)]">
                          {rel.commits.map((c) => (
                            <li
                              key={c.hash}
                              className="flex items-baseline justify-between gap-3 py-1 border-b border-[var(--outline-variant)]/10 last:border-b-0"
                            >
                              <span className="leading-relaxed">{c.subject}</span>
                              <a
                                href={c.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-xs px-2 py-0.5 rounded bg-m3-container-low hover:bg-m3-container border border-[var(--outline-variant)]/30 text-[var(--primary)] shrink-0 transition-colors tabular-nums"
                                title={c.author}
                              >
                                {c.shortHash}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      <ul className="space-y-2 text-sm text-[var(--on-surface)]">
                        {rel.commits.map((c) => (
                          <li
                            key={c.hash}
                            className="flex items-baseline justify-between gap-3 py-1 border-b border-[var(--outline-variant)]/10 last:border-b-0"
                          >
                            <span className="leading-relaxed">{c.subject}</span>
                            <a
                              href={c.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-xs px-2 py-0.5 rounded bg-m3-container-low hover:bg-m3-container border border-[var(--outline-variant)]/30 text-[var(--primary)] shrink-0 transition-colors tabular-nums"
                              title={c.author}
                            >
                              {c.shortHash}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ))}
                </article>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
