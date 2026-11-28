import React, { useState, useMemo, useEffect, useRef } from "react";
import { DOCS_DATA, DocGroupKey, DocSection } from "../data/docsData";
import { formatDocsInline } from "../utils/docsFormat";

interface DocsPageProps {
  lang: "tr" | "en";
  initialSectionId?: string;
  onBack?: () => void;
  onOpenDownload?: () => void;
}

const GROUP_ORDER: DocGroupKey[] = ["foundations", "build", "systems"];

function CodeBlock({
  code,
  language,
  onCopy,
  copied,
  copyLabel,
  copiedLabel,
}: {
  key?: React.Key;
  code: string;
  language: string;
  onCopy: (text: string) => void;
  copied: boolean;
  copyLabel: string;
  copiedLabel: string;
}) {
  const labelMap: Record<string, string> = {
    bash: "terminal",
    sh: "terminal",
    powershell: "powershell",
    toml: "toml",
    text: "diagram",
  };
  const headerLabel = labelMap[language.toLowerCase()] || language.toLowerCase();

  return (
    <div className="my-5 rounded-xl overflow-hidden bg-m3-container-low dark:bg-m3-container-lowest border border-[var(--outline-variant)]/35">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--outline-variant)]/20 text-xs text-[var(--on-surface-variant)]">
        <span className="font-mono text-[11px]">{headerLabel}</span>
        <button
          type="button"
          className="h-7 px-2.5 rounded-md inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--on-surface)]/8 transition-colors cursor-pointer border-0 bg-transparent"
          onClick={() => onCopy(code)}
        >
          <i className={`text-sm ${copied ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
            {copied ? "check" : "content_copy"}
          </i>
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <div className="p-4 overflow-x-auto font-mono text-xs sm:text-[13px] leading-relaxed text-[var(--on-surface)]">
        <pre
          style={{ borderInlineStart: "none" }}
          className="!bg-transparent !p-0 !border-0 !text-[var(--on-surface)] !m-0 !whitespace-pre font-mono"
        >
          {code}
        </pre>
      </div>
    </div>
  );
}

function MarkdownContent({
  content,
  onCopy,
  copiedText,
  copyLabel,
  copiedLabel,
}: {
  content: string;
  onCopy: (text: string) => void;
  copiedText: string | null;
  copyLabel: string;
  copiedLabel: string;
}) {
  const blocks = useMemo(() => content.split("\n\n"), [content]);

  return (
    <div className="space-y-4 text-[15px] sm:text-base leading-[1.7] text-[var(--on-surface-variant)]">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        // 1. Code block
        if (trimmed.startsWith("```")) {
          const lines = trimmed.split("\n");
          const firstLine = lines[0].replace("```", "").trim();
          const language = firstLine || "sh";
          const code = lines
            .slice(1, lines[lines.length - 1].startsWith("```") ? -1 : undefined)
            .join("\n");
          return (
            <CodeBlock
              key={idx}
              code={code}
              language={language}
              onCopy={onCopy}
              copied={copiedText === code}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          );
        }

        // 2. Restrained 1px tonal note (uses div to avoid Beer CSS aside rules)
        if (trimmed.startsWith(">")) {
          const text = trimmed.replace(/^>\s*/gm, "");
          return (
            <div
              key={idx}
              role="note"
              className="my-5 px-4 py-3.5 rounded-xl bg-m3-container-low border border-[var(--outline-variant)]/35 flex gap-3 items-start max-w-[68ch]"
            >
              <i className="text-base text-[var(--primary)] shrink-0 mt-1">info</i>
              <div
                className="text-sm leading-relaxed text-[var(--on-surface)]"
                dangerouslySetInnerHTML={{ __html: formatDocsInline(text) }}
              />
            </div>
          );
        }

        // 3. Reference table
        if (trimmed.startsWith("|") && trimmed.includes("\n|")) {
          const rows = trimmed.split("\n").filter((r) => r.trim().startsWith("|"));
          if (rows.length >= 2) {
            const headerCols = rows[0]
              .split("|")
              .map((c) => c.trim())
              .filter((_, i, arr) => i > 0 && i < arr.length - 1);
            const bodyRows = rows.slice(2).map((r) =>
              r
                .split("|")
                .map((c) => c.trim())
                .filter((_, i, arr) => i > 0 && i < arr.length - 1)
            );

            return (
              <div
                key={idx}
                className="my-5 overflow-x-auto rounded-xl border border-[var(--outline-variant)]/30"
              >
                <table className="w-full text-left text-xs sm:text-sm border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-m3-container-low border-b border-[var(--outline-variant)]/25 text-[var(--on-surface)]">
                      {headerCols.map((h, hIdx) => (
                        <th key={hIdx} className="px-4 py-2.5 font-semibold">
                          <span dangerouslySetInnerHTML={{ __html: formatDocsInline(h) }} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--outline-variant)]/15">
                    {bodyRows.map((r, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[var(--on-surface)]/[0.03] transition-colors">
                        {r.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-4 py-2.5 text-[var(--on-surface-variant)] align-top leading-relaxed"
                          >
                            <span dangerouslySetInnerHTML={{ __html: formatDocsInline(cell) }} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
        }

        // 4. Inline subheading
        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="text-base font-bold text-[var(--on-surface)] pt-4 pb-0.5 tracking-tight max-w-[68ch]"
              dangerouslySetInnerHTML={{
                __html: formatDocsInline(trimmed.replace("### ", "")),
              }}
            />
          );
        }

        // 5. Ordered / unordered lists
        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          const isOrdered = /^\d+\.\s/.test(trimmed);
          const items = trimmed.split("\n");
          const ListTag = isOrdered ? "ol" : "ul";
          return (
            <ListTag
              key={idx}
              className={`space-y-2.5 my-3 pl-5 max-w-[68ch] ${
                isOrdered
                  ? "list-decimal marker:text-[var(--on-surface-variant)] marker:font-medium"
                  : "list-disc marker:text-[var(--outline)]"
              }`}
            >
              {items.map((item, iIdx) => {
                const clean = item.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, "");
                return (
                  <li
                    key={iIdx}
                    className="!list-item !w-auto text-[15px] leading-[1.7] text-[var(--on-surface-variant)]"
                    dangerouslySetInnerHTML={{
                      __html: formatDocsInline(clean),
                    }}
                  />
                );
              })}
            </ListTag>
          );
        }

        // 6. Prose paragraph
        return (
          <p
            key={idx}
            className="text-[15px] sm:text-base leading-[1.7] text-[var(--on-surface-variant)] max-w-[68ch]"
            dangerouslySetInnerHTML={{
              __html: formatDocsInline(trimmed),
            }}
          />
        );
      })}
    </div>
  );
}

interface SearchHit {
  sectionId: string;
  sectionTitle: string;
  subId: string;
  subTitle: string;
  snippet: string;
}

export default function DocsPage({ lang, initialSectionId }: DocsPageProps) {
  const content = DOCS_DATA[lang] || DOCS_DATA.tr;
  const sections = content.sections;
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const resolveInitialRoute = (): { sectionId: string; subId: string | null } => {
    if (initialSectionId && sections.some((s) => s.id === initialSectionId)) {
      return { sectionId: initialSectionId, subId: null };
    }
    if (typeof window !== "undefined") {
      const { pathname, hash } = window.location;
      if (pathname === "/mobile" || hash === "#mobile") {
        return { sectionId: "mobile", subId: null };
      }
      if (hash.startsWith("#docs/")) {
        const parts = hash.replace("#docs/", "").split("/");
        const target = parts[0];
        const sub = parts[1] || null;
        if (sections.some((s) => s.id === target)) {
          return { sectionId: target, subId: sub };
        }
      }
    }
    return { sectionId: sections[0]?.id || "architecture", subId: null };
  };

  const [activeSectionId, setActiveSectionId] = useState<string>(
    () => resolveInitialRoute().sectionId
  );
  const [activeSubId, setActiveSubId] = useState<string>(() => {
    const initial = resolveInitialRoute();
    const sec = sections.find((s) => s.id === initial.sectionId) || sections[0];
    return initial.subId || sec?.subsections[0]?.id || "";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeSection = useMemo(
    () => sections.find((s) => s.id === activeSectionId) || sections[0],
    [sections, activeSectionId]
  );

  const activeSectionIdx = useMemo(
    () => sections.findIndex((s) => s.id === activeSection.id),
    [sections, activeSection.id]
  );

  const prevSection = activeSectionIdx > 0 ? sections[activeSectionIdx - 1] : null;
  const nextSection =
    activeSectionIdx < sections.length - 1 ? sections[activeSectionIdx + 1] : null;

  const groupedSections = useMemo(() => {
    const map = new Map<DocGroupKey, DocSection[]>();
    for (const key of GROUP_ORDER) map.set(key, []);
    for (const sec of sections) {
      map.get(sec.group)?.push(sec);
    }
    return GROUP_ORDER.map((key) => ({
      key,
      label: content.meta.groups[key],
      items: map.get(key) || [],
    })).filter((g) => g.items.length > 0);
  }, [sections, content.meta.groups]);

  // Sync route from URL hash
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === "#mobile") {
        setActiveSectionId("mobile");
        return;
      }
      if (hash.startsWith("#docs/")) {
        const [secId, subId] = hash.replace("#docs/", "").split("/");
        if (sections.some((s) => s.id === secId)) {
          setActiveSectionId(secId);
          if (subId) {
            setTimeout(() => {
              const el = document.getElementById(subId);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 40);
          }
        }
      }
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [sections]);

  // Press "/" to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (e.key === "/" && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && document.activeElement === searchInputRef.current) {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Scroll-spy for right-hand table of contents
  useEffect(() => {
    const subs = activeSection.subsections;
    if (subs.length === 0) return;
    setActiveSubId(subs[0].id);

    if (typeof IntersectionObserver === "undefined") return;
    const elements = subs
      .map((sub) => document.getElementById(sub.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSubId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: [0, 1] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [activeSection]);

  const selectSection = (id: string, subId?: string) => {
    setActiveSectionId(id);
    setIsMobileMenuOpen(false);
    setSearchQuery("");
    if (subId) {
      window.history.pushState(null, "", `#docs/${id}/${subId}`);
      setTimeout(() => {
        const el = document.getElementById(subId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    } else {
      window.history.pushState(null, "", `#docs/${id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const jumpToSubsection = (subId: string) => {
    setActiveSubId(subId);
    window.history.pushState(null, "", `#docs/${activeSection.id}/${subId}`);
    const el = document.getElementById(subId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCopy = (text: string) => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedText(text);
        setTimeout(() => setCopiedText(null), 2000);
      })
      .catch(() => {});
  };

  // Deep subsection search results
  const searchHits = useMemo<SearchHit[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchHit[] = [];

    for (const sec of sections) {
      for (const sub of sec.subsections) {
        const plain = sub.content
          .replace(/```[\s\S]*?```/g, " ")
          .replace(/[#>*`|_-]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const hayTitle = `${sec.title} ${sub.title}`.toLowerCase();
        const hayBody = plain.toLowerCase();
        const pos = hayBody.indexOf(q);
        if (hayTitle.includes(q) || pos >= 0) {
          const start = pos >= 0 ? Math.max(0, pos - 36) : 0;
          const snippet =
            (start > 0 ? "…" : "") +
            plain.slice(start, start + 120).trim() +
            (start + 120 < plain.length ? "…" : "");
          hits.push({
            sectionId: sec.id,
            sectionTitle: sec.shortTitle,
            subId: sub.id,
            subTitle: sub.title,
            snippet,
          });
        }
      }
    }
    return hits;
  }, [sections, searchQuery]);

  // Note: avoid semantic <nav>, <article>, <header>, and <footer> tags here because
  // global Beer CSS element rules style <nav> as a horizontal app bar and <article> as a card.
  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 bg-m3-surface text-[var(--on-surface)]">
      <div className="max-w-7xl mx-auto">
        {/* Mobile Navigation Trigger */}
        <div className="lg:hidden mb-6 space-y-2">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-expanded={isMobileMenuOpen}
            className="w-full h-11 flex items-center justify-between px-4 rounded-xl bg-m3-container-low border border-[var(--outline-variant)]/35 text-[var(--on-surface)] text-xs font-semibold cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <i className="text-base text-[var(--primary)]">menu</i>
              <span className="truncate">{activeSection.title}</span>
            </span>
            <i className={`text-base transition-transform ${isMobileMenuOpen ? "rotate-180" : ""}`}>
              expand_more
            </i>
          </button>

          {isMobileMenuOpen && (
            <div
              role="navigation"
              aria-label={content.meta.title}
              className="p-3 rounded-2xl bg-m3-container-low border border-[var(--outline-variant)]/30 flex flex-col gap-4"
            >
              {groupedSections.map((group) => (
                <div key={group.key} className="flex flex-col gap-1">
                  <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--on-surface-variant)]">
                    {group.label}
                  </div>
                  {group.items.map((sec) => {
                    const selected = sec.id === activeSection.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => selectSection(sec.id)}
                        className={`w-full h-9 flex items-center justify-start text-left px-3 rounded-lg text-xs transition-colors border-0 cursor-pointer ${
                          selected
                            ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                            : "bg-transparent text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--on-surface)]/6 font-medium"
                        }`}
                      >
                        {sec.title}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3-Column Technical Reference Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          {/* Left Navigation Rail (3 cols) */}
          <div className="hidden lg:flex lg:flex-col lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-3 gap-6 border-r border-[var(--outline-variant)]/20">
            <div className="flex flex-col gap-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-variant)] px-1">
                {content.meta.title}
              </div>

              {/* Flex Search Box (immune to Beer CSS input positioning) */}
              <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-m3-container-low border border-[var(--outline-variant)]/40 focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/20 transition-all">
                <i className="text-base text-[var(--on-surface-variant)] shrink-0">search</i>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={content.meta.searchPlaceholder}
                  aria-label={content.meta.searchPlaceholder}
                  className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none text-xs text-[var(--on-surface)] placeholder:text-[var(--on-surface-variant)]/75 p-0 m-0"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={content.meta.clearSearch}
                    className="w-5 h-5 rounded flex items-center justify-center text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] border-0 bg-transparent cursor-pointer p-0 shrink-0"
                  >
                    <i className="text-sm">close</i>
                  </button>
                ) : (
                  <kbd className="px-1.5 py-0.5 rounded bg-m3-container-high text-[10px] font-mono text-[var(--on-surface-variant)] pointer-events-none border border-[var(--outline-variant)]/30 shrink-0">
                    /
                  </kbd>
                )}
              </div>
            </div>

            {searchQuery.trim() ? (
              <div className="flex flex-col gap-1.5">
                {searchHits.length === 0 ? (
                  <p className="px-2 py-4 text-xs text-[var(--on-surface-variant)] m-0">
                    {content.meta.noResults}
                  </p>
                ) : (
                  searchHits.map((hit) => (
                    <button
                      key={`${hit.sectionId}/${hit.subId}`}
                      type="button"
                      onClick={() => selectSection(hit.sectionId, hit.subId)}
                      className="w-full h-auto flex flex-col items-start justify-start text-left p-2.5 rounded-lg bg-m3-container-low hover:bg-m3-container border border-[var(--outline-variant)]/25 transition-colors cursor-pointer gap-0.5"
                    >
                      <span className="text-[11px] font-medium text-[var(--primary)]">
                        {hit.sectionTitle}
                      </span>
                      <span className="text-xs font-semibold text-[var(--on-surface)]">
                        {hit.subTitle}
                      </span>
                      <span className="text-[11px] text-[var(--on-surface-variant)] line-clamp-2 leading-snug font-normal">
                        {hit.snippet}
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div role="navigation" aria-label={content.meta.title} className="flex flex-col gap-6">
                {groupedSections.map((group) => (
                  <div key={group.key} className="flex flex-col gap-1">
                    <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--on-surface-variant)]">
                      {group.label}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      {group.items.map((sec) => {
                        const isSelected = sec.id === activeSection.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => selectSection(sec.id)}
                            aria-current={isSelected ? "page" : undefined}
                            className={`w-full h-9 flex items-center justify-start text-left px-2.5 rounded-lg text-[13px] leading-snug transition-colors cursor-pointer border-0 ${
                              isSelected
                                ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                                : "bg-transparent text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--on-surface)]/[0.05] font-medium"
                            }`}
                          >
                            <span className="truncate">{sec.shortTitle}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Center Reading Column (7 cols on xl, 9 on lg — no <article>/<header>/<footer> tags) */}
          <div id="docs-content-area" className="lg:col-span-9 xl:col-span-7 min-w-0">
            <div className="pb-7 mb-8 border-b border-[var(--outline-variant)]/25 space-y-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--on-surface)] leading-tight m-0">
                {activeSection.title}
              </h1>
              <p className="text-base sm:text-[17px] text-[var(--on-surface-variant)] leading-relaxed max-w-[65ch] m-0">
                {activeSection.description}
              </p>
              <div className="pt-1">
                <a
                  href={`https://github.com/VastSea0/hilal-browser/blob/main/${activeSection.sourcePath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-surface-variant)] hover:text-[var(--primary)] transition-colors no-underline"
                >
                  <i className="text-sm">description</i>
                  <span className="font-mono">{activeSection.sourcePath}</span>
                  <i className="text-xs opacity-70">open_in_new</i>
                </a>
              </div>
            </div>

            <div className="space-y-12">
              {activeSection.subsections.map((sub) => (
                <section key={sub.id} id={sub.id} className="scroll-mt-28 space-y-3.5">
                  <h2 className="group text-xl sm:text-[22px] font-bold text-[var(--on-surface)] tracking-tight leading-snug m-0 flex items-center gap-2">
                    <span>{sub.title}</span>
                    <button
                      type="button"
                      onClick={() => jumpToSubsection(sub.id)}
                      aria-label={sub.title}
                      className="h-6 w-6 rounded inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 text-[var(--on-surface-variant)] hover:text-[var(--primary)] transition-opacity border-0 bg-transparent cursor-pointer p-0 text-base font-normal"
                    >
                      #
                    </button>
                  </h2>

                  <MarkdownContent
                    content={sub.content}
                    onCopy={handleCopy}
                    copiedText={copiedText}
                    copyLabel={content.meta.copyCode}
                    copiedLabel={content.meta.copied}
                  />
                </section>
              ))}
            </div>

            {/* Prev / Next Chapter Navigation */}
            <div className="mt-16 pt-8 border-t border-[var(--outline-variant)]/25 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevSection ? (
                <button
                  type="button"
                  onClick={() => selectSection(prevSection.id)}
                  className="w-full h-auto flex flex-col items-start justify-start p-4 rounded-xl bg-m3-container-low hover:bg-m3-container border border-[var(--outline-variant)]/25 text-left transition-colors cursor-pointer group gap-1"
                >
                  <span className="text-xs text-[var(--on-surface-variant)] inline-flex items-center gap-1 font-medium">
                    <i className="text-sm transition-transform group-hover:-translate-x-0.5">
                      arrow_back
                    </i>
                    <span>{content.meta.prevLabel}</span>
                  </span>
                  <span className="text-sm font-semibold text-[var(--on-surface)] group-hover:text-[var(--primary)] transition-colors">
                    {prevSection.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextSection ? (
                <button
                  type="button"
                  onClick={() => selectSection(nextSection.id)}
                  className="w-full h-auto flex flex-col items-end justify-start p-4 rounded-xl bg-m3-container-low hover:bg-m3-container border border-[var(--outline-variant)]/25 text-right transition-colors cursor-pointer group gap-1"
                >
                  <span className="text-xs text-[var(--on-surface-variant)] inline-flex items-center gap-1 font-medium">
                    <span>{content.meta.nextLabel}</span>
                    <i className="text-sm transition-transform group-hover:translate-x-0.5">
                      arrow_forward
                    </i>
                  </span>
                  <span className="text-sm font-semibold text-[var(--on-surface)] group-hover:text-[var(--primary)] transition-colors">
                    {nextSection.title}
                  </span>
                </button>
              ) : (
                <div />
              )}
            </div>
          </div>

          {/* Right Scroll-Spy Table of Contents (2 cols on xl) */}
          <div className="hidden xl:flex xl:flex-col xl:col-span-2 sticky top-24 gap-2.5">
            {activeSection.subsections.length > 0 && (
              <>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--on-surface-variant)]">
                  {content.meta.onThisPage}
                </div>
                <div className="flex flex-col border-l border-[var(--outline-variant)]/30">
                  {activeSection.subsections.map((sub) => {
                    const isCurrent = sub.id === activeSubId;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => jumpToSubsection(sub.id)}
                        className={`w-full h-auto flex items-center justify-start text-left pl-3 py-1.5 rounded-none text-xs leading-snug transition-colors cursor-pointer border-0 bg-transparent -ml-px border-l ${
                          isCurrent
                            ? "border-[var(--primary)] text-[var(--primary)] font-semibold"
                            : "border-transparent text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] font-normal"
                        }`}
                      >
                        <span>{sub.title}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
