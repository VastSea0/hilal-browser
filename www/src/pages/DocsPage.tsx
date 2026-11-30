import { useEffect, useMemo, useRef, useState } from "react";
import { DOCS_DATA, type DocGroupKey, type DocSection } from "../data/docsData";
import { useI18n } from "../i18n";
import { REPO_URL } from "../lib/releases";
import { navigate } from "../lib/router";
import { CopyButton } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { formatDocsInline } from "../utils/docsFormat";

const GROUP_ORDER: DocGroupKey[] = ["foundations", "build", "systems"];

function CodeBlock({ code, language }: { code: string; language: string }) {
  const labels: Record<string, string> = { bash: "terminal", sh: "terminal", powershell: "powershell", toml: "toml", text: "diagram" };
  return (
    <div className="my-6 overflow-hidden rounded-[20px] bg-surface-container-low ring-1 ring-outline-variant/70">
      <div className="flex items-center justify-between py-1.5 ps-4 pe-1.5 text-on-surface-variant">
        <span className="font-mono text-[11.5px]">{labels[language.toLowerCase()] || language.toLowerCase()}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto px-4 pb-4 font-mono text-[13px] leading-relaxed text-on-surface">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Paragraphs are separated by blank lines, except inside a code fence.
function splitBlocks(content: string): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  let fenced = false;
  for (const line of content.split("\n")) {
    if (line.trim().startsWith("```")) fenced = !fenced;
    if (!fenced && line.trim() === "" && current.length > 0) {
      blocks.push(current.join("\n"));
      current = [];
    } else if (fenced || line.trim() !== "") {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current.join("\n"));
  return blocks;
}

function Markdown({ content }: { content: string }) {
  const blocks = useMemo(() => splitBlocks(content), [content]);
  return (
    <div className="space-y-4 text-body-lg leading-[1.7] text-on-surface-variant">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("```")) {
          const lines = trimmed.split("\n");
          const language = lines[0].replace("```", "").trim() || "sh";
          const code = lines.slice(1, lines[lines.length - 1].startsWith("```") ? -1 : undefined).join("\n");
          return <CodeBlock key={idx} code={code} language={language} />;
        }

        if (trimmed.startsWith(">")) {
          const text = trimmed.replace(/^>\s*/gm, "");
          return (
            <div key={idx} role="note" className="my-6 flex max-w-[68ch] items-start gap-3 rounded-[20px] bg-secondary-container p-4 text-on-secondary-container">
              <Icon name="info" size={20} className="mt-0.5 shrink-0" />
              <div className="text-body-md leading-relaxed" dangerouslySetInnerHTML={{ __html: formatDocsInline(text) }} />
            </div>
          );
        }

        if (trimmed.startsWith("|") && trimmed.includes("\n|")) {
          const rows = trimmed.split("\n").filter(r => r.trim().startsWith("|"));
          if (rows.length >= 2) {
            const cells = (row: string) =>
              row
                .split("|")
                .map(c => c.trim())
                .filter((_, i, arr) => i > 0 && i < arr.length - 1);
            const head = cells(rows[0]);
            const body = rows.slice(2).map(cells);
            return (
              <div key={idx} className="my-6 overflow-x-auto rounded-[20px] ring-1 ring-outline-variant/70">
                <table className="w-full border-collapse text-start text-body-md">
                  <thead>
                    <tr className="bg-surface-container text-on-surface">
                      {head.map((h, i) => (
                        <th key={i} className="px-4 py-3 text-start font-semibold" dangerouslySetInnerHTML={{ __html: formatDocsInline(h) }} />
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {body.map((row, r) => (
                      <tr key={r} className="border-t border-outline-variant/60">
                        {row.map((cell, c) => (
                          <td key={c} className="px-4 py-3 align-top text-on-surface-variant" dangerouslySetInnerHTML={{ __html: formatDocsInline(cell) }} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="max-w-[68ch] pt-4 text-title-lg font-semibold text-on-surface"
              dangerouslySetInnerHTML={{ __html: formatDocsInline(trimmed.replace("### ", "")) }}
            />
          );
        }

        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          const ordered = /^\d+\.\s/.test(trimmed);
          const Tag = ordered ? "ol" : "ul";
          return (
            <Tag key={idx} className={`my-3 max-w-[68ch] space-y-2.5 ps-6 ${ordered ? "list-decimal marker:text-on-surface-variant" : "list-disc marker:text-primary"}`}>
              {trimmed.split("\n").map((item, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: formatDocsInline(item.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, "")) }} />
              ))}
            </Tag>
          );
        }

        return <p key={idx} className="max-w-[68ch]" dangerouslySetInnerHTML={{ __html: formatDocsInline(trimmed) }} />;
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

function docsPath(section: string, sub?: string | null) {
  return `/docs/${section}${sub ? `/${sub}` : ""}`;
}

export default function DocsPage({ section, sub }: { section: string | null; sub: string | null }) {
  const { lang } = useI18n();
  const content = lang === "tr" ? DOCS_DATA.tr : DOCS_DATA.en;
  const sections = content.sections;
  const meta = content.meta;
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const active = sections.find(s => s.id === section) ?? sections[0];
  const [activeSub, setActiveSub] = useState<string>(sub ?? active.subsections[0]?.id ?? "");
  const index = sections.findIndex(s => s.id === active.id);
  const prev = index > 0 ? sections[index - 1] : null;
  const next = index < sections.length - 1 ? sections[index + 1] : null;
  const lastSection = useRef(active.id);

  const groups = useMemo(() => {
    const map = new Map<DocGroupKey, DocSection[]>(GROUP_ORDER.map(key => [key, []]));
    for (const s of sections) map.get(s.group)?.push(s);
    return GROUP_ORDER.map(key => ({ key, label: meta.groups[key], items: map.get(key) ?? [] })).filter(g => g.items.length > 0);
  }, [sections, meta.groups]);

  // A new section starts at the top; a subsection link scrolls to it.
  useEffect(() => {
    const changed = lastSection.current !== active.id;
    lastSection.current = active.id;
    if (sub) {
      window.requestAnimationFrame(() => document.getElementById(sub)?.scrollIntoView({ behavior: changed ? "auto" : "smooth", block: "start" }));
    } else if (changed) {
      window.scrollTo({ top: 0 });
    }
  }, [active.id, sub]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === "Escape" && document.activeElement === searchRef.current) {
        setQuery("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Highlights the subsection being read in the table of contents.
  useEffect(() => {
    const subs = active.subsections;
    if (subs.length === 0 || typeof IntersectionObserver === "undefined") return;
    setActiveSub(current => (subs.some(s => s.id === current) ? current : subs[0].id));
    const elements = subs.map(s => document.getElementById(s.id)).filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSub(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: [0, 1] }
    );
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [active]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const found: SearchHit[] = [];
    for (const s of sections) {
      for (const ss of s.subsections) {
        const plain = ss.content
          .replace(/```[\s\S]*?```/g, " ")
          .replace(/[#>*`|_-]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const pos = plain.toLowerCase().indexOf(q);
        if (`${s.title} ${ss.title}`.toLowerCase().includes(q) || pos >= 0) {
          const start = pos >= 0 ? Math.max(0, pos - 36) : 0;
          found.push({
            sectionId: s.id,
            sectionTitle: s.shortTitle,
            subId: ss.id,
            subTitle: ss.title,
            snippet: (start > 0 ? "…" : "") + plain.slice(start, start + 120).trim() + (start + 120 < plain.length ? "…" : ""),
          });
        }
      }
    }
    return found;
  }, [sections, query]);

  const go = (id: string, subId?: string) => {
    setQuery("");
    setMenuOpen(false);
    navigate(docsPath(id, subId));
  };

  const nav = (
    <nav aria-label={meta.title} className="flex flex-col gap-6">
      {groups.map(group => (
        <div key={group.key}>
          <p className="px-4 pb-2 text-label-md font-semibold text-on-surface-variant">{group.label}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map(s => {
              const selected = s.id === active.id;
              return (
                <li key={s.id}>
                  <a
                    href={docsPath(s.id)}
                    aria-current={selected ? "page" : undefined}
                    onClick={event => {
                      event.preventDefault();
                      go(s.id);
                    }}
                    className={`state flex min-h-11 items-center rounded-full px-4 text-label-lg font-medium transition-colors ${
                      selected ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant"
                    }`}
                  >
                    {s.shortTitle}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const search = (
    <div className="flex h-12 items-center gap-2 rounded-full bg-surface-high ps-4 pe-2 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-secondary">
      <Icon name="search" size={20} className="shrink-0 text-on-surface-variant" />
      <input
        ref={searchRef}
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder={meta.searchPlaceholder}
        aria-label={meta.searchPlaceholder}
        className="h-full min-w-0 flex-1 bg-transparent text-body-md text-on-surface outline-none placeholder:text-on-surface-variant"
      />
      {query ? (
        <button type="button" className="icon-btn icon-btn-s state" onClick={() => setQuery("")} aria-label={meta.clearSearch}>
          <Icon name="close" />
        </button>
      ) : (
        <kbd className="kbd !h-6 !min-w-6 !text-[11px]">/</kbd>
      )}
    </div>
  );

  const results = (
    <div className="flex flex-col gap-1" aria-live="polite">
      {hits.length === 0 ? (
        <p className="px-4 py-3 text-body-md text-on-surface-variant">{meta.noResults}</p>
      ) : (
        hits.map(hit => (
          <button key={`${hit.sectionId}/${hit.subId}`} type="button" onClick={() => go(hit.sectionId, hit.subId)} className="state flex flex-col items-start gap-0.5 rounded-[18px] p-3 text-start">
            <span className="text-label-md font-medium text-primary">{hit.sectionTitle}</span>
            <span className="text-label-lg font-semibold text-on-surface">{hit.subTitle}</span>
            <span className="line-clamp-2 text-body-sm text-on-surface-variant">{hit.snippet}</span>
          </button>
        ))
      )}
    </div>
  );

  return (
    <div className="page pt-8 pb-8 sm:pt-12">
      <div className="mb-8 space-y-3 lg:hidden">
        {search}
        <button
          type="button"
          onClick={() => setMenuOpen(open => !open)}
          aria-expanded={menuOpen}
          className="state flex h-12 w-full items-center justify-between rounded-full bg-surface-container px-5 text-label-lg font-medium"
        >
          <span className="truncate">{active.shortTitle}</span>
          <Icon name="keyboard_arrow_down" size={22} className={`transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
        </button>
        {(menuOpen || query.trim()) && <div className="rounded-[24px] bg-surface-container p-3">{query.trim() ? results : nav}</div>}
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_13rem]">
        <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] flex-col gap-6 overflow-y-auto pe-1 lg:flex">
          {search}
          {query.trim() ? results : nav}
        </aside>

        <div className="min-w-0">
          <header className="space-y-4 border-b border-outline-variant/60 pb-8">
            <p className="text-label-lg font-medium text-primary">{meta.title}</p>
            <h1 className="text-display-md font-[620]">{active.title}</h1>
            <p className="max-w-[65ch] text-lead text-on-surface-variant">{active.description}</p>
            <a
              href={`${REPO_URL}/blob/main/${active.sourcePath}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-on-surface-variant hover:text-primary"
            >
              <Icon name="code" size={16} />
              {active.sourcePath}
              <Icon name="open_in_new" size={14} />
            </a>
          </header>

          <div className="mt-10 space-y-14">
            {active.subsections.map(ss => (
              <section key={ss.id} id={ss.id} className="scroll-mt-24 space-y-4">
                <h2 className="group flex items-center gap-2 text-headline-sm font-semibold">
                  {ss.title}
                  <a
                    href={docsPath(active.id, ss.id)}
                    onClick={event => {
                      event.preventDefault();
                      go(active.id, ss.id);
                    }}
                    aria-label={ss.title}
                    className="text-on-surface-variant opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                  >
                    #
                  </a>
                </h2>
                <Markdown content={ss.content} />
              </section>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-1 gap-3 border-t border-outline-variant/60 pt-8 sm:grid-cols-2">
            {prev ? (
              <button type="button" onClick={() => go(prev.id)} className="state flex flex-col items-start gap-1 rounded-[24px] bg-surface-container p-5 text-start">
                <span className="inline-flex items-center gap-1 text-label-md text-on-surface-variant">
                  <Icon name="arrow_back" size={16} className="rtl:-scale-x-100" />
                  {meta.prevLabel}
                </span>
                <span className="text-title-md font-semibold">{prev.title}</span>
              </button>
            ) : (
              <span />
            )}
            {next && (
              <button type="button" onClick={() => go(next.id)} className="state flex flex-col items-end gap-1 rounded-[24px] bg-surface-container p-5 text-end">
                <span className="inline-flex items-center gap-1 text-label-md text-on-surface-variant">
                  {meta.nextLabel}
                  <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
                </span>
                <span className="text-title-md font-semibold">{next.title}</span>
              </button>
            )}
          </div>
        </div>

        <aside className="sticky top-24 hidden flex-col gap-3 xl:flex">
          {active.subsections.length > 0 && (
            <>
              <p className="text-label-md font-semibold text-on-surface-variant">{meta.onThisPage}</p>
              <ul className="flex flex-col border-s-2 border-outline-variant/70">
                {active.subsections.map(ss => {
                  const current = ss.id === activeSub;
                  return (
                    <li key={ss.id}>
                      <a
                        href={docsPath(active.id, ss.id)}
                        onClick={event => {
                          event.preventDefault();
                          go(active.id, ss.id);
                        }}
                        className={`-ms-0.5 block border-s-2 py-1.5 ps-3 text-body-md transition-colors ${
                          current ? "border-primary font-medium text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {ss.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
