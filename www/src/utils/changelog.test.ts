import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mergeLiveChangelog,
  parseReleaseMarkdown,
  summarizeCommitsIntoHighlights,
} from "./changelog.ts";
import type { CommitEntry, ReleaseGroup } from "../data/changelogData.ts";

test("parseReleaseMarkdown extracts custom sections and strips install/macOS boilerplate", () => {
  const md = `
Hilal Browser for Android 2.2 upgrades the browser engine to GeckoView 153.

### Liquid Glass Performance

- Cached shadow and rim highlight GPU layers.
- Pooled compiled AGSL runtime shaders.

### Browsing & Extensions

- Per-tab Desktop Site toggle.

### Install

Download \`hilal-browser-android-2.2.0.apk\` below and open it on your phone. SHA-256:

\`\`\`
c7a8d97cdc2eccbaba6b3a2784296e1ec4e7fce2b22c6dc5793cf9cdba6138be
\`\`\`
`;

  const parsed = parseReleaseMarkdown(md);
  assert.equal(
    parsed.summary,
    "Hilal Browser for Android 2.2 upgrades the browser engine to GeckoView 153."
  );
  assert.equal(parsed.sections.length, 2);
  assert.equal(parsed.sections[0].heading, "Liquid Glass Performance");
  assert.equal(parsed.sections[0].items.length, 2);
  assert.equal(parsed.sections[1].heading, "Browsing & Extensions");
  assert.equal(parsed.highlights, null);
});

test("mergeLiveChangelog surfaces new releases and unreleased main commits automatically across rebases", () => {
  const staticCommits: CommitEntry[] = [
    {
      hash: "8287d6f",
      shortHash: "8287d6f",
      author: "Egehan KAHRAMAN",
      date: "2026-11-11T00:10:00Z",
      subject: "Release 0.4.0-alpha.3",
      body: "",
      category: "build",
      githubUrl: "https://github.com/VastSea0/hilal-browser/commit/8287d6f",
    },
  ];

  const staticReleases: ReleaseGroup[] = [
    {
      tag: "v0.4.0-alpha.3",
      version: "0.4.0-alpha.3",
      isDev: false,
      date: "2026-11-11T00:12:31Z",
      commitCount: 1,
      commits: staticCommits,
      highlights: {
        added: ["Material 3 Expressive menu"],
        changed: [],
        fixed: [],
      },
      githubUrl: "https://github.com/VastSea0/hilal-browser/releases/tag/v0.4.0-alpha.3",
      compareUrl: null,
    },
  ];

  const live = {
    totalCommits: 771,
    releases: [
      {
        tag_name: "android-v2.2.0",
        name: "Hilal Browser for Android 2.2.0",
        published_at: "2026-11-28T18:50:28Z",
        body: "### Privacy, Library & Boosts\n- Upgraded to GeckoView 153.",
        html_url: "https://github.com/VastSea0/hilal-browser/releases/tag/android-v2.2.0",
        draft: false,
        prerelease: false,
        tag_commit_sha: "04923bb",
      },
      {
        tag_name: "nightly",
        name: "Hilal Nightly",
        published_at: "2026-11-28T12:00:00Z",
        body: "Automatic build",
        html_url: "https://github.com/VastSea0/hilal-browser/releases/tag/nightly",
        draft: false,
        prerelease: true,
      },
      {
        tag_name: "v0.4.0-alpha.3",
        name: "Hilal Browser v0.4.0-alpha.3",
        published_at: "2026-11-11T00:12:31Z",
        body: "### Installing on macOS\n```bash\nxattr -dr\n```",
        html_url: "https://github.com/VastSea0/hilal-browser/releases/tag/v0.4.0-alpha.3",
        draft: false,
        prerelease: false,
        tag_commit_sha: "8287d6f",
      },
    ],
    // Topological order from HEAD down (note 1befd6b has an older author timestamp than 04923bb due to rebase)
    commits: [
      {
        hash: "a4bb78a",
        author: "Egehan KAHRAMAN",
        date: "2026-11-28T19:10:00Z",
        subject: "Website: default downloads to stable releases and make Nightly opt-in",
        githubUrl: "https://github.com/VastSea0/hilal-browser/commit/a4bb78a",
      },
      {
        hash: "04923bb",
        author: "Egehan KAHRAMAN",
        date: "2026-11-26T17:34:05Z",
        subject: "android: upgrade GeckoView to 153 arm64-v8a and add 2.2.0 release notes",
        githubUrl: "https://github.com/VastSea0/hilal-browser/commit/04923bb",
      },
      {
        hash: "1befd6b",
        author: "Egehan KAHRAMAN",
        date: "2026-11-24T17:51:56Z",
        subject: "Move to Firefox ESR 153.8.0esr",
        githubUrl: "https://github.com/VastSea0/hilal-browser/commit/1befd6b",
      },
      {
        hash: "8287d6f",
        author: "Egehan KAHRAMAN",
        date: "2026-11-11T00:10:00Z",
        subject: "Release 0.4.0-alpha.3",
        githubUrl: "https://github.com/VastSea0/hilal-browser/commit/8287d6f",
      },
    ],
  };

  const merged = mergeLiveChangelog(staticReleases, live);

  // 1. Nightly is excluded; groups are [main, android-v2.2.0, v0.4.0-alpha.3]
  assert.deepEqual(
    merged.map(g => g.tag),
    ["main", "android-v2.2.0", "v0.4.0-alpha.3"]
  );

  // 2. main contains both a4bb78a and 1befd6b (desktop commits after v0.4.0-alpha.3),
  //    while 04923bb is inside android-v2.2.0 and NOT duplicated in main!
  const devGroup = merged[0];
  assert.equal(devGroup.isDev, true);
  assert.deepEqual(
    devGroup.commits.map(c => c.hash),
    ["a4bb78a", "1befd6b"]
  );

  // 3. android-v2.2.0 appears automatically with its parsed Markdown section and commit
  const androidGroup = merged[1];
  assert.equal(androidGroup.track, "android");
  assert.equal(androidGroup.noteSections?.[0].heading, "Privacy, Library & Boosts");
  assert.deepEqual(
    androidGroup.commits.map(c => c.hash),
    ["04923bb"]
  );

  // 4. v0.4.0-alpha.3 preserves its curated highlights over macOS install boilerplate
  const desktopGroup = merged[2];
  assert.equal(desktopGroup.track, "desktop");
  assert.deepEqual(desktopGroup.highlights?.added, ["Material 3 Expressive menu"]);
});

test("summarizeCommitsIntoHighlights filters CI smoke noise and groups user-facing changes", () => {
  const commits: CommitEntry[] = [
    {
      hash: "1",
      shortHash: "1",
      author: "a",
      date: "",
      subject: "Add custom search engines",
      body: "",
      category: "feature",
      githubUrl: "",
    },
    {
      hash: "2",
      shortHash: "2",
      author: "a",
      date: "",
      subject: "Smoke: switch Marionette straight to the site tab",
      body: "",
      category: "build",
      githubUrl: "",
    },
    {
      hash: "3",
      shortHash: "3",
      author: "a",
      date: "",
      subject: "Fix tab context menu position",
      body: "",
      category: "fix",
      githubUrl: "",
    },
  ];

  const summary = summarizeCommitsIntoHighlights(commits);
  assert.deepEqual(summary, {
    added: ["Add custom search engines"],
    changed: [],
    fixed: ["Fix tab context menu position"],
  });
});
