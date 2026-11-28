import type { CommitEntry, ReleaseGroup, ReleaseHighlights } from "../data/changelogData";

export type ReleaseTrack = "dev" | "desktop" | "android";

export interface EnrichedReleaseGroup extends ReleaseGroup {
  track: ReleaseTrack;
  title?: string;
  summary?: string;
  noteSections?: { heading: string; items: string[] }[];
}

export interface LiveChangelogReleaseInput {
  id?: number;
  tag_name: string;
  name?: string;
  published_at: string;
  body?: string;
  html_url: string;
  draft?: boolean;
  prerelease?: boolean;
  tag_commit_sha?: string;
}

export interface LiveChangelogCommitInput {
  hash: string;
  shortHash?: string;
  author: string;
  authorLogin?: string;
  date: string;
  subject: string;
  body?: string;
  githubUrl: string;
}

export interface LiveChangelogPayload {
  totalCommits?: number | null;
  releases: LiveChangelogReleaseInput[];
  commits: LiveChangelogCommitInput[];
}

export function isAndroidTag(tag: string): boolean {
  return /^(android|mobile)-v/i.test(tag.trim());
}

export function isDesktopTag(tag: string): boolean {
  return /^v\d+\.\d+/i.test(tag.trim());
}

export function isChangelogReleaseTag(tag: string): boolean {
  const t = tag.trim().toLowerCase();
  if (!t || t === "nightly" || t === "android-ota") return false;
  return isDesktopTag(t) || isAndroidTag(t);
}

export function isAndroidCommit(subject: string): boolean {
  return /^android(\b|:|\s)/i.test(subject.trim());
}

export function categorizeCommitSubject(subject: string): CommitEntry["category"] {
  const s = subject.toLowerCase().trim();
  if (/^feat(\(.*\))?:/i.test(s)) return "feature";
  if (/^fix(\(.*\))?:/i.test(s)) return "fix";
  if (/^refactor(\(.*\))?:/i.test(s)) return "refactor";
  if (/^perf(\(.*\))?:/i.test(s)) return "perf";
  if (/^docs?(\(.*\))?:/i.test(s)) return "docs";
  if (/^style(\(.*\))?:/i.test(s)) return "style";
  if (/^(ci|build|release)(\(.*\))?:/i.test(s)) return "build";
  if (/^chore(\(.*\))?:/i.test(s)) return "chore";
  if (/^revert(\(.*\))?:/i.test(s)) return "fix";

  if (/\b(add|implement|introduce|support|feature|upgrade|move to)\b/i.test(s)) return "feature";
  if (/\b(fix|resolve|correct|prevent|handle error|crash|keep|stop|drop|catch|hide|revert)\b/i.test(s))
    return "fix";
  if (/\b(refactor|cleanup|simplify|modularize|reorganize)\b/i.test(s)) return "refactor";
  if (/\b(perf|speed|optimize|fast)\b/i.test(s)) return "perf";
  if (/\b(doc|readme|guide|instruction)\b/i.test(s)) return "docs";
  if (/\b(build|ci|workflow|action|mozconfig|setup|script|smoke|flathub|packaging)\b/i.test(s))
    return "build";
  if (/\b(style|css|ui|theme|dark mode|polish|center|fit|give|make|show|translate)\b/i.test(s))
    return "style";
  return "chore";
}

function isBoilerplateSectionHeading(heading: string): boolean {
  const h = heading.trim().toLowerCase();
  return (
    h === "install" ||
    h.startsWith("installing") ||
    h === "downloads" ||
    h === "download" ||
    h === "new contributors" ||
    h === "what's changed"
  );
}

/**
 * Extracts clean release summary and custom Markdown sections from a GitHub Release body,
 * stripping install/download boilerplate, xattr snippets, and auto-generated PR stubs.
 */
export function parseReleaseMarkdown(body: string): {
  summary: string;
  sections: { heading: string; items: string[] }[];
  highlights: ReleaseHighlights | null;
} {
  if (!body || !body.trim()) {
    return { summary: "", sections: [], highlights: null };
  }

  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const sections: { heading: string; items: string[] }[] = [];
  let currentSection: { heading: string; items: string[] } | null = null;
  let skipSection = false;
  let inCodeBlock = false;
  const introLines: string[] = [];
  let seenHeading = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const headingMatch = trimmed.match(/^#{2,4}\s+(.+)$/);
    if (headingMatch) {
      seenHeading = true;
      const heading = headingMatch[1].trim();
      if (isBoilerplateSectionHeading(heading)) {
        skipSection = true;
        currentSection = null;
      } else {
        skipSection = false;
        currentSection = { heading, items: [] };
        sections.push(currentSection);
      }
      continue;
    }

    if (!trimmed || trimmed.startsWith("**Full Changelog**")) continue;
    if (skipSection) continue;

    if (!seenHeading) {
      if (!trimmed.startsWith("Details:") && !trimmed.startsWith("Download ")) {
        introLines.push(trimmed);
      }
      continue;
    }

    if (currentSection) {
      if (/^[-*]\s+/.test(trimmed)) {
        currentSection.items.push(trimmed.replace(/^[-*]\s+/, "").trim());
      } else if (!trimmed.startsWith("Details:") && !trimmed.startsWith("SHA-256")) {
        currentSection.items.push(trimmed);
      }
    }
  }

  const nonEmptySections = sections.filter(s => s.items.length > 0);

  // If the sections exactly match standard Keep-a-Changelog headings, map to highlights too.
  const added: string[] = [];
  const changed: string[] = [];
  const fixed: string[] = [];
  let allStandard = nonEmptySections.length > 0;

  for (const sec of nonEmptySections) {
    const h = sec.heading.toLowerCase();
    if (h === "added" || h === "new") {
      added.push(...sec.items);
    } else if (h === "changed" || h === "security" || h === "removed") {
      changed.push(...sec.items);
    } else if (h === "fixed" || h === "fixes") {
      fixed.push(...sec.items);
    } else {
      allStandard = false;
    }
  }

  return {
    summary: introLines.join(" ").trim(),
    sections: allStandard ? [] : nonEmptySections,
    highlights:
      allStandard && (added.length > 0 || changed.length > 0 || fixed.length > 0)
        ? { added, changed, fixed }
        : null,
  };
}

function isLowSignalCommit(subject: string): boolean {
  const s = subject.trim();
  return (
    /^Merge (pull request|branch)\b/i.test(s) ||
    /^(UI smoke|Smoke|CI):/i.test(s) ||
    /^Reuse packages after a test-only CI run$/i.test(s) ||
    /^Update package manifests for v/i.test(s)
  );
}

/**
 * Automatically turns a list of git commits into user-readable Added / Changed / Fixed
 * highlights whenever a release or the live main branch has no curated markdown yet.
 */
export function summarizeCommitsIntoHighlights(commits: CommitEntry[]): ReleaseHighlights | null {
  const userFacing = commits.filter(c => !isLowSignalCommit(c.subject));
  if (userFacing.length === 0) return null;

  const added: string[] = [];
  const changed: string[] = [];
  const fixed: string[] = [];

  for (const commit of userFacing) {
    const cleanSubject = commit.subject
      .replace(/^(feat|fix|perf|refactor|style|docs|chore|build|ci)(\([^)]+\))?:\s*/i, "")
      .trim();
    if (!cleanSubject) continue;

    if (commit.category === "feature") {
      added.push(cleanSubject);
    } else if (commit.category === "fix") {
      fixed.push(cleanSubject);
    } else if (
      commit.category === "perf" ||
      commit.category === "style" ||
      commit.category === "refactor"
    ) {
      changed.push(cleanSubject);
    } else if (!/^(ci|build|docs)$/i.test(commit.category)) {
      changed.push(cleanSubject);
    }
  }

  if (added.length === 0 && changed.length === 0 && fixed.length === 0) {
    return null;
  }

  return {
    added: added.slice(0, 12),
    changed: changed.slice(0, 12),
    fixed: fixed.slice(0, 12),
  };
}

function normalizeCommit(
  input: LiveChangelogCommitInput | CommitEntry
): CommitEntry {
  const hash = input.hash;
  return {
    hash,
    shortHash: input.shortHash || hash.slice(0, 7),
    author: input.author || "VastSea0",
    date: input.date || "",
    subject: input.subject || "",
    body: input.body || "",
    category:
      "category" in input && input.category
        ? input.category
        : categorizeCommitSubject(input.subject || ""),
    githubUrl:
      input.githubUrl || `https://github.com/VastSea0/hilal-browser/commit/${hash}`,
  };
}

/**
 * Merges static build-time changelog groups with live GitHub releases and main commits.
 * Newly pushed commits and newly tagged desktop/Android releases appear automatically.
 */
export function mergeLiveChangelog(
  staticReleases: ReleaseGroup[],
  live: LiveChangelogPayload | null
): EnrichedReleaseGroup[] {
  const staticByTag = new Map<string, ReleaseGroup>();
  const staticCommits: CommitEntry[] = [];
  for (const rel of staticReleases) {
    if (!rel.isDev) {
      staticByTag.set(rel.tag, rel);
    }
    for (const c of rel.commits || []) {
      staticCommits.push(c);
    }
  }

  // 1. Merge and deduplicate commit stream, preserving git topological order (newest first).
  const commitMap = new Map<string, CommitEntry>();
  const orderedCommits: CommitEntry[] = [];
  for (const raw of [...(live?.commits || []), ...staticCommits]) {
    if (!raw?.hash || commitMap.has(raw.hash)) continue;
    const normalized = normalizeCommit(raw);
    commitMap.set(normalized.hash, normalized);
    orderedCommits.push(normalized);
  }

  const commitIndexByHash = new Map<string, number>();
  orderedCommits.forEach((c, i) => commitIndexByHash.set(c.hash, i));

  // 2. Merge release metadata from live GitHub releases + historical static releases.
  interface MergedReleaseMeta {
    tag: string;
    name: string;
    date: string;
    body: string;
    htmlUrl: string;
    tagCommitSha?: string;
    staticGroup?: ReleaseGroup;
  }

  const releaseMetaByTag = new Map<string, MergedReleaseMeta>();

  for (const rel of live?.releases || []) {
    if (rel.draft || !isChangelogReleaseTag(rel.tag_name)) continue;
    const existingStatic = staticByTag.get(rel.tag_name);
    releaseMetaByTag.set(rel.tag_name, {
      tag: rel.tag_name,
      name: rel.name || rel.tag_name,
      date: rel.published_at || existingStatic?.date || "",
      body: rel.body || "",
      htmlUrl:
        rel.html_url ||
        existingStatic?.githubUrl ||
        `https://github.com/VastSea0/hilal-browser/releases/tag/${rel.tag_name}`,
      tagCommitSha: rel.tag_commit_sha,
      staticGroup: existingStatic,
    });
  }

  for (const rel of staticReleases) {
    if (rel.isDev || !isChangelogReleaseTag(rel.tag)) continue;
    if (!releaseMetaByTag.has(rel.tag)) {
      releaseMetaByTag.set(rel.tag, {
        tag: rel.tag,
        name: rel.tag,
        date: rel.date,
        body: "",
        htmlUrl: rel.githubUrl,
        tagCommitSha: rel.commits[0]?.hash,
        staticGroup: rel,
      });
    }
  }

  const allMetas = Array.from(releaseMetaByTag.values()).sort(
    (a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)
  );

  const desktopMetas = allMetas.filter(m => isDesktopTag(m.tag));
  const androidMetas = allMetas.filter(m => isAndroidTag(m.tag));

  // Helper to locate a release's boundary index inside orderedCommits (0 = newest).
  const findBoundaryIndex = (meta: MergedReleaseMeta | undefined): number => {
    if (!meta) return orderedCommits.length;
    if (meta.tagCommitSha && commitIndexByHash.has(meta.tagCommitSha)) {
      return commitIndexByHash.get(meta.tagCommitSha)!;
    }
    if (meta.staticGroup?.commits?.[0]?.hash) {
      const idx = commitIndexByHash.get(meta.staticGroup.commits[0].hash);
      if (idx !== undefined) return idx;
    }
    const targetTime = Date.parse(meta.date) || 0;
    if (!targetTime) return orderedCommits.length;
    const byTime = orderedCommits.findIndex(c => (Date.parse(c.date) || 0) <= targetTime);
    return byTime >= 0 ? byTime : orderedCommits.length;
  };

  const result: EnrichedReleaseGroup[] = [];

  // 3. Build live "main" (Unreleased) group at the top from commits newer than each track's latest tag.
  const latestDesktopIdx = findBoundaryIndex(desktopMetas[0]);
  const latestAndroidIdx = findBoundaryIndex(androidMetas[0]);

  const unreleasedCommits = orderedCommits.filter((commit, idx) => {
    if (isAndroidCommit(commit.subject)) {
      return idx < latestAndroidIdx;
    }
    return idx < latestDesktopIdx;
  });

  if (unreleasedCommits.length > 0) {
    const latestDesktopTag = desktopMetas[0]?.tag;
    result.push({
      tag: "main",
      version: "main",
      isDev: true,
      track: "dev",
      date: unreleasedCommits[0]?.date || new Date().toISOString(),
      commitCount: unreleasedCommits.length,
      commits: unreleasedCommits,
      highlights: summarizeCommitsIntoHighlights(unreleasedCommits),
      githubUrl: "https://github.com/VastSea0/hilal-browser/commits/main",
      compareUrl: latestDesktopTag
        ? `https://github.com/VastSea0/hilal-browser/compare/${latestDesktopTag}...main`
        : null,
    });
  }

  // 4. Enrich every tagged Desktop & Android release chronologically.
  for (const meta of allMetas) {
    const android = isAndroidTag(meta.tag);
    const trackList = android ? androidMetas : desktopMetas;
    const trackPos = trackList.indexOf(meta);
    const prevMeta = trackPos >= 0 ? trackList[trackPos + 1] : undefined;

    const startIdx = findBoundaryIndex(meta);
    const endIdx = findBoundaryIndex(prevMeta);

    let commits =
      startIdx < endIdx
        ? orderedCommits.slice(startIdx, endIdx).filter(c =>
            android ? isAndroidCommit(c.subject) : !isAndroidCommit(c.subject)
          )
        : [];

    if (commits.length === 0 && meta.staticGroup?.commits?.length) {
      commits = meta.staticGroup.commits;
    }

    const parsedMd = parseReleaseMarkdown(meta.body);
    const hasStaticHighlights =
      meta.staticGroup?.highlights &&
      (meta.staticGroup.highlights.added.length > 0 ||
        meta.staticGroup.highlights.changed.length > 0 ||
        meta.staticGroup.highlights.fixed.length > 0);

    const useCustomSections = parsedMd.sections.length > 0 && (android || !hasStaticHighlights);
    const highlights = useCustomSections
      ? null
      : hasStaticHighlights
        ? meta.staticGroup!.highlights
        : parsedMd.highlights || summarizeCommitsIntoHighlights(commits);

    result.push({
      tag: meta.tag,
      version: meta.tag.replace(/^(android-|mobile-)?v/i, ""),
      title: meta.name && meta.name !== meta.tag ? meta.name : undefined,
      summary: parsedMd.summary || undefined,
      noteSections: useCustomSections ? parsedMd.sections : undefined,
      isDev: false,
      track: android ? "android" : "desktop",
      date: meta.date,
      commitCount: commits.length || meta.staticGroup?.commitCount || 0,
      commits,
      highlights,
      githubUrl: meta.htmlUrl,
      compareUrl: prevMeta
        ? `https://github.com/VastSea0/hilal-browser/compare/${prevMeta.tag}...${meta.tag}`
        : meta.staticGroup?.compareUrl || null,
    });
  }

  return result;
}

/**
 * Fetches live changelog data from /api/changelog, falling back to public GitHub REST
 * (e.g. during local vite dev without serverless functions).
 */
export async function fetchLiveChangelog(): Promise<LiveChangelogPayload | null> {
  try {
    const res = await fetch("/api/changelog", {
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.releases) || Array.isArray(data?.commits)) {
        return {
          totalCommits: typeof data.totalCommits === "number" ? data.totalCommits : null,
          releases: Array.isArray(data.releases) ? data.releases : [],
          commits: Array.isArray(data.commits) ? data.commits : [],
        };
      }
    }
  } catch {}

  try {
    const repo = "VastSea0/hilal-browser";
    const headers = { Accept: "application/vnd.github.v3+json" };
    const [relRes, comRes, tagRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}/releases?per_page=50`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/commits?per_page=100`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/tags?per_page=100`, { headers }),
    ]);
    if (!relRes.ok && !comRes.ok) return null;

    const [relJson, comJson, tagJson] = await Promise.all([
      relRes.ok ? relRes.json() : [],
      comRes.ok ? comRes.json() : [],
      tagRes.ok ? tagRes.json() : [],
    ]);

    const tagShaMap = new Map<string, string>();
    if (Array.isArray(tagJson)) {
      for (const t of tagJson) {
        if (t?.name && t?.commit?.sha) {
          tagShaMap.set(String(t.name), String(t.commit.sha));
        }
      }
    }

    const releases: LiveChangelogReleaseInput[] = Array.isArray(relJson)
      ? relJson.map((item: any) => ({
          id: Number(item.id || 0),
          tag_name: String(item.tag_name || ""),
          name: String(item.name || item.tag_name || ""),
          published_at: String(item.published_at || item.created_at || ""),
          body: String(item.body || ""),
          html_url: String(item.html_url || ""),
          draft: Boolean(item.draft),
          prerelease: Boolean(item.prerelease),
          tag_commit_sha: tagShaMap.get(String(item.tag_name || "")),
        }))
      : [];

    const commits: LiveChangelogCommitInput[] = Array.isArray(comJson)
      ? comJson.map((item: any) => {
          const msg = String(item.commit?.message || "");
          const nl = msg.indexOf("\n");
          const sha = String(item.sha || "");
          return {
            hash: sha,
            shortHash: sha.slice(0, 7),
            author: String(item.commit?.author?.name || item.author?.login || ""),
            authorLogin: item.author?.login ? String(item.author.login) : undefined,
            date: String(item.commit?.committer?.date || item.commit?.author?.date || ""),
            subject: (nl >= 0 ? msg.slice(0, nl) : msg).trim(),
            body: nl >= 0 ? msg.slice(nl + 1).trim() : "",
            githubUrl: String(item.html_url || `https://github.com/${repo}/commit/${sha}`),
          };
        })
      : [];

    return { totalCommits: null, releases, commits };
  } catch {
    return null;
  }
}
