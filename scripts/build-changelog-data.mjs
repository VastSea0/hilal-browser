#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

function isAndroidTag(tag) {
  return /^(android|mobile)-v/i.test(tag);
}

function isDesktopReleaseTag(tag) {
  return /^v\d+\.\d+/i.test(tag);
}

function isReleaseTag(tag) {
  return isDesktopReleaseTag(tag) || isAndroidTag(tag);
}

// 1. Discover all release tags dynamically (newest first) — no hardcoded tag list.
let rawTags = [];
try {
  const tagsOutput = execSync("git tag --list", {
    cwd: repoRoot,
    encoding: "utf8",
  }).trim();
  rawTags = tagsOutput.split("\n").map(t => t.trim()).filter(isReleaseTag);
} catch (e) {
  console.warn("Notice: Could not query git tags:", e.message);
}

const tagInfoMap = {};
for (const tag of rawTags) {
  try {
    const commitHash = execSync(`git rev-list -n 1 "${tag}"`, {
      cwd: repoRoot,
      encoding: "utf8",
    }).trim();
    const date = execSync(`git log -1 --format=%cI "${tag}"`, {
      cwd: repoRoot,
      encoding: "utf8",
    }).trim();
    tagInfoMap[tag] = { tag, commitHash, date };
  } catch {}
}

const releaseTags = [...rawTags].sort((a, b) => {
  const da = Date.parse(tagInfoMap[a]?.date || "") || 0;
  const db = Date.parse(tagInfoMap[b]?.date || "") || 0;
  return db - da;
});

const desktopTags = releaseTags.filter(isDesktopReleaseTag);
const androidTags = releaseTags.filter(isAndroidTag);

// 2. Parse changelog.md sections + android/release-notes/*.md
let changelogMd = "";
try {
  changelogMd = readFileSync(resolve(repoRoot, "changelog.md"), "utf8");
} catch {}

function parseChangelogSections(content) {
  const sections = {};
  const releaseBlocks = content.split(/^##\s+\[/m);

  for (const block of releaseBlocks) {
    if (!block.trim() || block.startsWith("# Changelog")) continue;
    const firstLineEnd = block.indexOf("\n");
    const header = block.slice(0, firstLineEnd).trim();
    const match = header.match(/^([^\]]+)\]\s*-\s*(\d{4}-\d{2}-\d{2})/);
    if (!match) continue;

    const version = match[1].trim();
    const date = match[2].trim();
    const body = block.slice(firstLineEnd).trim();

    const categories = {
      added: [],
      changed: [],
      fixed: [],
    };

    let currentCategory = null;
    const lines = body.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("### Added")) {
        currentCategory = "added";
      } else if (trimmed.startsWith("### Changed") || trimmed.startsWith("### Security") || trimmed.startsWith("### Removed")) {
        currentCategory = "changed";
      } else if (trimmed.startsWith("### Fixed")) {
        currentCategory = "fixed";
      } else if (trimmed.startsWith("---") || trimmed.startsWith("## ")) {
        currentCategory = null;
      } else if (trimmed.startsWith("- ") && currentCategory) {
        categories[currentCategory].push(trimmed.slice(2));
      }
    }

    sections[version] = {
      version,
      date,
      highlights: categories,
    };
  }

  return sections;
}

function readAndroidReleaseNotes(tag) {
  const version = tag.replace(/^(android|mobile)-v/i, "");
  const notePath = resolve(repoRoot, "android/release-notes", `${version}.md`);
  try {
    if (!existsSync(notePath)) return null;
    const raw = readFileSync(notePath, "utf8");
    const added = [];
    const changed = [];
    const fixed = [];
    let bucket = "added";
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("### ")) {
        const heading = trimmed.slice(4).toLowerCase();
        if (heading.includes("install") || heading.includes("download")) {
          bucket = null;
        } else if (heading.includes("fix")) {
          bucket = "fixed";
        } else if (heading.includes("performance") || heading.includes("glass") || heading.includes("improve")) {
          bucket = "changed";
        } else {
          bucket = "added";
        }
      } else if ((trimmed.startsWith("- ") || trimmed.startsWith("* ")) && bucket) {
        const item = trimmed.slice(2).trim();
        if (bucket === "fixed") fixed.push(item);
        else if (bucket === "changed") changed.push(item);
        else added.push(item);
      }
    }
    if (added.length === 0 && changed.length === 0 && fixed.length === 0) return null;
    return { added, changed, fixed };
  } catch {
    return null;
  }
}

const changelogHighlights = parseChangelogSections(changelogMd);

// 3. Get all git commits
let rawCommits = "";
try {
  rawCommits = execSync(
    'git log --date=iso-strict --pretty=format:"%H%x09%h%x09%an%x09%ad%x09%s%x09%b%x1e"',
    { cwd: repoRoot, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
} catch (e) {
  console.warn("Notice: Could not retrieve git log:", e.message);
}

function categorizeCommit(subject) {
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

  if (/\b(add|implement|introduce|support|feature)\b/i.test(s)) return "feature";
  if (/\b(fix|resolve|correct|prevent|handle error|crash|keep|stop|drop|catch)\b/i.test(s)) return "fix";
  if (/\b(refactor|cleanup|simplify|modularize|reorganize)\b/i.test(s)) return "refactor";
  if (/\b(perf|speed|optimize|fast)\b/i.test(s)) return "perf";
  if (/\b(doc|readme|guide|instruction)\b/i.test(s)) return "docs";
  if (/\b(build|ci|workflow|action|mozconfig|setup|script|smoke)\b/i.test(s)) return "build";
  if (/\b(style|css|ui|theme|dark mode|polish|center|fit)\b/i.test(s)) return "style";
  return "chore";
}

function isAndroidCommitSubject(subject) {
  return /^android(\b|:|\s)/i.test(subject.trim());
}

const allCommits = rawCommits
  .split("\x1e")
  .map(e => e.trim())
  .filter(Boolean)
  .map(e => {
    const parts = e.split("\t");
    const hash = parts[0] || "";
    const shortHash = parts[1] || hash.slice(0, 7);
    const author = parts[2] || "Egehan KAHRAMAN";
    const date = parts[3] || "";
    const subject = parts[4] || "";
    const body = (parts[5] || "").trim();

    return {
      hash,
      shortHash,
      author,
      date,
      subject,
      body,
      category: categorizeCommit(subject),
      githubUrl: `https://github.com/VastSea0/hilal-browser/commit/${hash}`,
    };
  });

const targetChangelogPath = resolve(repoRoot, "www/src/data/changelogData.ts");
let existingChangelogSize = 0;
try {
  if (existsSync(targetChangelogPath)) {
    existingChangelogSize = statSync(targetChangelogPath).size;
  }
} catch {}

if (allCommits.length === 0) {
  if (existingChangelogSize > 0) {
    console.log("No git commits found. Preserving existing changelogData.ts.");
    process.exit(0);
  }
} else if (allCommits.length < 50 && existingChangelogSize > 5000) {
  console.log(
    `Git history is shallow or incomplete (${allCommits.length} commits found). Preserving existing changelogData.ts (${existingChangelogSize} bytes).`
  );
  process.exit(0);
}

// 4. Map commits into Release Buckets (track-aware for Desktop v* and Android android-v*)
const releases = [];
const latestDesktopTag = desktopTags[0] || null;
const latestAndroidTag = androidTags[0] || null;

function revListSet(range) {
  try {
    const out = execSync(`git rev-list ${range}`, { cwd: repoRoot, encoding: "utf8" }).trim();
    return new Set(out ? out.split("\n").filter(Boolean) : []);
  } catch {
    return new Set();
  }
}

const unreleasedDesktopHashes = latestDesktopTag ? revListSet(`${latestDesktopTag}..HEAD`) : new Set();
const unreleasedAndroidHashes = latestAndroidTag ? revListSet(`${latestAndroidTag}..HEAD`) : new Set();

const unreleasedCommits = allCommits.filter(c => {
  if (isAndroidCommitSubject(c.subject)) {
    return unreleasedAndroidHashes.has(c.hash);
  }
  return unreleasedDesktopHashes.has(c.hash);
});

if (unreleasedCommits.length > 0) {
  releases.push({
    tag: "main",
    version: "Geliştirme / Unreleased",
    isDev: true,
    date: unreleasedCommits[0]?.date || new Date().toISOString(),
    commitCount: unreleasedCommits.length,
    commits: unreleasedCommits,
    highlights: null,
    githubUrl: "https://github.com/VastSea0/hilal-browser/commits/main",
    compareUrl: latestDesktopTag
      ? `https://github.com/VastSea0/hilal-browser/compare/${latestDesktopTag}...main`
      : null,
  });
}

for (const currentTag of releaseTags) {
  const android = isAndroidTag(currentTag);
  const track = android ? androidTags : desktopTags;
  const idx = track.indexOf(currentTag);
  const prevTag = idx >= 0 ? track[idx + 1] : null;
  const range = prevTag ? `${prevTag}..${currentTag}` : currentTag;
  const hashSet = revListSet(range);

  const commitsForTag = allCommits.filter(c => {
    if (!hashSet.has(c.hash)) return false;
    return android ? isAndroidCommitSubject(c.subject) : !isAndroidCommitSubject(c.subject);
  });

  const cleanVersion = currentTag.replace(/^(android-|mobile-)?v/i, "");
  const highlights = android
    ? readAndroidReleaseNotes(currentTag)
    : changelogHighlights[cleanVersion]?.highlights || null;

  releases.push({
    tag: currentTag,
    version: cleanVersion,
    isDev: false,
    date: tagInfoMap[currentTag]?.date || commitsForTag[0]?.date || "",
    commitCount: commitsForTag.length,
    commits: commitsForTag,
    highlights,
    githubUrl: `https://github.com/VastSea0/hilal-browser/releases/tag/${currentTag}`,
    compareUrl: prevTag
      ? `https://github.com/VastSea0/hilal-browser/compare/${prevTag}...${currentTag}`
      : null,
  });
}

// 5. Parse Contributors
let rawAuthors = [];
try {
  rawAuthors = execSync('git log --pretty=format:"%an%x09%ae"', {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  })
    .trim()
    .split("\n")
    .filter(Boolean);
} catch (e) {
  console.warn("Notice: Could not parse git authors:", e.message);
}

const authorCounts = {};
for (const line of rawAuthors) {
  const [name, email] = line.split("\t");
  let key = name || "unknown";
  let username = name || "unknown";
  let cleanName = name || "unknown";
  let role = "Contributor";

  const lowerEmail = (email || "").toLowerCase();
  const lowerName = (name || "").toLowerCase();

  if (
    lowerEmail.includes("vastsea") ||
    lowerName.includes("vastsea") ||
    lowerName.includes("egehan")
  ) {
    key = "VastSea0";
    username = "VastSea0";
    cleanName = "Egehan KAHRAMAN";
    role = "Lead Developer";
  } else if (lowerEmail.includes("greenkod") || lowerName.includes("greenkod")) {
    key = "greenkod";
    username = "greenkod";
    cleanName = "GreenKod";
    role = "Contributor";
  } else if (lowerEmail.includes("menemensogantutmuyor") || lowerName.includes("ataberk")) {
    key = "AtaberkCelil";
    username = "AtaberkCelil";
    cleanName = "Ataberk Celil";
    role = "Contributor";
  } else if (lowerEmail.includes("mmapro12") || lowerName.includes("muhammed beshir")) {
    key = "mmapro12";
    username = "mmapro12";
    cleanName = "Muhammed Beshir";
    role = "Contributor";
  } else if (lowerName.includes("github-actions[bot]")) {
    continue;
  }

  if (!authorCounts[key]) {
    authorCounts[key] = {
      username,
      name: cleanName,
      avatarUrl: `https://github.com/${username}.png`,
      githubUrl: `https://github.com/${username}`,
      contributions: 0,
      role,
    };
  }
  authorCounts[key].contributions += 1;
}

const contributors = Object.values(authorCounts).sort(
  (a, b) => b.contributions - a.contributions
);

// 6. Output file
const outputTs = `// Generated automatically from real git repository commits and tags.
// DO NOT EDIT MANUALLY.

export interface CommitEntry {
  hash: string;
  shortHash: string;
  author: string;
  date: string;
  subject: string;
  body: string;
  category: "feature" | "fix" | "refactor" | "perf" | "docs" | "style" | "build" | "chore";
  githubUrl: string;
}

export interface ReleaseHighlights {
  added: string[];
  changed: string[];
  fixed: string[];
}

export interface ReleaseGroup {
  tag: string;
  version: string;
  isDev: boolean;
  date: string;
  commitCount: number;
  commits: CommitEntry[];
  highlights: ReleaseHighlights | null;
  githubUrl: string;
  compareUrl: string | null;
}


export const REPO_COMMITS_TOTAL = ${allCommits.length};
export const REPO_RELEASES_TOTAL = ${releaseTags.length};
export const LATEST_RELEASE_TAG = "${latestDesktopTag || releaseTags[0] || ""}";

export const ALL_COMMITS: CommitEntry[] = ${JSON.stringify(allCommits, null, 2)};

export const RELEASES_DATA: ReleaseGroup[] = ${JSON.stringify(releases, null, 2)};

`;

const contributorsTs = `// Generated by scripts/build-changelog-data.mjs. Do not edit by hand.

export interface ContributorItem {
  username: string;
  name: string;
  avatarUrl: string;
  githubUrl: string;
  contributions: number;
  role: string;
}

export const CONTRIBUTORS_DATA: ContributorItem[] = ${JSON.stringify(contributors, null, 2)};
`;

const outputDir = resolve(repoRoot, "www/src/data");
mkdirSync(outputDir, { recursive: true });
writeFileSync(resolve(outputDir, "changelogData.ts"), outputTs, "utf8");
writeFileSync(resolve(outputDir, "contributorsData.ts"), contributorsTs, "utf8");

console.log(`Generated changelog and contributor data:`);
console.log(`- Total commits: ${allCommits.length}`);
console.log(`- Total release groups: ${releases.length}`);
console.log(`- Total contributors: ${contributors.length}`);
console.log(`- Target: www/src/data/changelogData.ts`);
