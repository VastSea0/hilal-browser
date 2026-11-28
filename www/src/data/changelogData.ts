// Generated automatically from real git repository commits and tags.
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


export const REPO_COMMITS_TOTAL = 771;
export const REPO_RELEASES_TOTAL = 18;
export const LATEST_RELEASE_TAG = "v0.4.0-alpha.3";

export const ALL_COMMITS: CommitEntry[] = [
  {
    "hash": "a4bb78ab92792a78551b00e84bdabd563faa1b8f",
    "shortHash": "a4bb78a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-28T22:10:46+03:00",
    "subject": "Website: default downloads to stable releases and make Nightly opt-in",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4bb78ab92792a78551b00e84bdabd563faa1b8f"
  },
  {
    "hash": "04923bbaaf9ce1fdeb1017f79390515a04ff12c2",
    "shortHash": "04923bb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T20:34:05+03:00",
    "subject": "android: upgrade GeckoView to 153 arm64-v8a and add 2.2.0 release notes",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04923bbaaf9ce1fdeb1017f79390515a04ff12c2"
  },
  {
    "hash": "cdc84cb545ae024203afcf615ac2eb8d14c9e312",
    "shortHash": "cdc84cb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T20:07:57+03:00",
    "subject": "android: add per-site Hilal Boosts and interactive element zapper",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cdc84cb545ae024203afcf615ac2eb8d14c9e312"
  },
  {
    "hash": "056fb8a1fd3d2e8b22c05a24a13760be23cd7573",
    "shortHash": "056fb8a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T20:03:16+03:00",
    "subject": "android: add custom search engines and custom !bang shortcuts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/056fb8a1fd3d2e8b22c05a24a13760be23cd7573"
  },
  {
    "hash": "19b4d5efc070cce1a6eb01ee829c4a3083ae60d5",
    "shortHash": "19b4d5e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T02:30:01+03:00",
    "subject": "android: add privacy protection profiles and biometric private tab lock",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/19b4d5efc070cce1a6eb01ee829c4a3083ae60d5"
  },
  {
    "hash": "faae7bea257823cc02462c1fd7cbd828c4352865",
    "shortHash": "faae7be",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T02:24:40+03:00",
    "subject": "android: add library search, bookmark editing, and HTML import/export",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/faae7bea257823cc02462c1fd7cbd828c4352865"
  },
  {
    "hash": "1d360ae3241caed7130baed563096bf8ee00868e",
    "shortHash": "1d360ae",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T02:21:30+03:00",
    "subject": "android: support WebExtension action popups and site info protection sheet",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d360ae3241caed7130baed563096bf8ee00868e"
  },
  {
    "hash": "8f971dfa06e56fb16c0601c0a536942e86d79c8a",
    "shortHash": "8f971df",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T02:11:55+03:00",
    "subject": "android: add per-tab desktop site toggle and pull-to-refresh",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f971dfa06e56fb16c0601c0a536942e86d79c8a"
  },
  {
    "hash": "65bf7a3ad4e83f01c8ddebb9fd4698b64add9ed9",
    "shortHash": "65bf7a3",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T02:07:12+03:00",
    "subject": "android: hide internal live addon, add clear data and default browser settings",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/65bf7a3ad4e83f01c8ddebb9fd4698b64add9ed9"
  },
  {
    "hash": "00c43795a3d10fb9a28a869295d2d43b9021bb24",
    "shortHash": "00c4379",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:38:22+03:00",
    "subject": "android: optimize Liquid Glass rendering without visual loss",
    "body": "",
    "category": "perf",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/00c43795a3d10fb9a28a869295d2d43b9021bb24"
  },
  {
    "hash": "1befd6b3591d5dc2796225f64dfecad2596ca575",
    "shortHash": "1befd6b",
    "author": "github-actions[bot]",
    "date": "2026-11-24T17:51:56Z",
    "subject": "Move to Firefox ESR 153.8.0esr",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1befd6b3591d5dc2796225f64dfecad2596ca575"
  },
  {
    "hash": "e3cb8c43247291ee78215c60ebb72a22f680af5a",
    "shortHash": "e3cb8c4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:56:59+03:00",
    "subject": "About: hide the hilal-release update channel line",
    "body": "Firefox hides it on release channels, but its check does not match\nhilal-release, so every build said it was on hilal-release, right under\nthe Nightly version.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e3cb8c43247291ee78215c60ebb72a22f680af5a"
  },
  {
    "hash": "0069c5b1276571600319bfc37a3b4cd6c83e690c",
    "shortHash": "0069c5b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:56:09+03:00",
    "subject": "New tab: give AM/PM room under the smaller clock",
    "body": "In windows under 640px tall the clock shrinks to 112px and AM/PM touched the minutes. It now sits lower in a smaller size there.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0069c5b1276571600319bfc37a3b4cd6c83e690c"
  },
  {
    "hash": "f34cf090c9691fcfc6848e75b20b6ff94bf5c160",
    "shortHash": "f34cf09",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:16:59+03:00",
    "subject": "Smoke: snapshot the popup without switching Marionette to it",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f34cf090c9691fcfc6848e75b20b6ff94bf5c160"
  },
  {
    "hash": "0f0e15e772ea2459194879b16c9bca32d3ab7cb6",
    "shortHash": "0f0e15e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:07:54+03:00",
    "subject": "New tab: keep AM/PM with the clock",
    "body": "In 12-hour locales the day period sat at the end of the date chip, which read \"Monday, November 23 PM\". It now shows under the minutes, inside the clock.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0f0e15e772ea2459194879b16c9bca32d3ab7cb6"
  },
  {
    "hash": "ae6b067af08da0e363ae872a3b648af7b406c134",
    "shortHash": "ae6b067",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:07:50+03:00",
    "subject": "Give the tab close and mute buttons a 24px target",
    "body": "The horizontal tabs' close and mute buttons were 20px, below the 24px minimum pointer target. They are now 24px with the same 14px icon. The vertical close button was capped at 20px wide by a max-width, which also overrode the sidebar's own 32px size; the cap is gone.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ae6b067af08da0e363ae872a3b648af7b406c134"
  },
  {
    "hash": "4307c2f1f1c3c67539823042ca78d21ffe266e3e",
    "shortHash": "4307c2f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:07:40+03:00",
    "subject": "Make the tab lists work with the keyboard",
    "body": "The vertical and horizontal tab rows could only be used with a mouse. They are now a tab list: one row is in the Tab order, arrow keys, Home and End move between rows, Enter and Space select, Delete closes, and the context menu key opens the tab menu. Keyboard focus shows a ring and the close button, and stays on its tab when the list redraws or a tab is selected. Screen readers hear each tab's title and whether it is selected.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4307c2f1f1c3c67539823042ca78d21ffe266e3e"
  },
  {
    "hash": "6d79ba5a11511e11c68a7bb5e5ce875d4255cd97",
    "shortHash": "6d79ba5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:02:44+03:00",
    "subject": "Settings: show the custom shortcut form error in place",
    "body": "Saving a custom sidebar shortcut without a name or URL opened an English \"Invalid Input\" alert. The message now shows under the form in the user's language, like the bang form. The patch is also rebased onto the 153.7.0esr main.js, so its line numbers and index match the pinned tree.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d79ba5a11511e11c68a7bb5e5ce875d4255cd97"
  },
  {
    "hash": "0d91b81feb333a5ba09009a0da39d8e0eb576f46",
    "shortHash": "0d91b81",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:04:24+03:00",
    "subject": "Show the release channel in the About dialog",
    "body": "CI now writes hilal.build.channel and hilal.build.commit into the\nbranding prefs: nightly for main builds, release for tagged ones. Nightly\nbuilds name the channel and commit next to the version and show the\nexperimental notice, so testers can tell which build they run.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d91b81feb333a5ba09009a0da39d8e0eb576f46"
  },
  {
    "hash": "2b1b8ab5a1a28a694b225c12f921183bd123e808",
    "shortHash": "2b1b8ab",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:04:08+03:00",
    "subject": "New tab: add a Content Security Policy",
    "body": "about:newtab had no CSP, so a shortcut with a javascript: address ran\nscript in the privileged about process, which can drive the browser\nthrough the new tab actor. The page only loads Hilal's own chrome:\nfiles and page-icon: favicons, so a strict policy blocks inline and\njavascript: scripts without changing how it works. The smoke test\nchecks that the shortcuts, icons and clock still render and that an\ninline script and a javascript: link are blocked.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b1b8ab5a1a28a694b225c12f921183bd123e808"
  },
  {
    "hash": "a8d05e00edbebe4ed33cea85d6bd20327c75fe2b",
    "shortHash": "a8d05e0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:00:34+03:00",
    "subject": "Telemetry: read the admin key only from a header and compare in constant time",
    "body": "The key was also taken from the ?key= query string, which ends up in\naccess logs and browser history, and compared with ===.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a8d05e00edbebe4ed33cea85d6bd20327c75fe2b"
  },
  {
    "hash": "b6a0ca4ef5135920a2deffe80a59e7b62dc310b3",
    "shortHash": "b6a0ca4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T21:00:07+03:00",
    "subject": "Boost sharing: validate shares strictly and reuse blobs of repeated uploads",
    "body": "The share endpoint accepted up to 4 MB with any JSON in boostData. Real\nshares are a few hundred KB (a page preview measured 56-267 KB at 2x and\n3x density), so the limit is now 1 MB, with caps on the preview, icon,\nCSS and selectors. boostData keeps only the fields Hilal reads, each\nchecked for its type. Share ids now come from a hash of the content, so\nuploading the same share again does not make a new blob.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b6a0ca4ef5135920a2deffe80a59e7b62dc310b3"
  },
  {
    "hash": "325594cc540720fd9b5a9f1040fa845640ae96e4",
    "shortHash": "325594c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T20:59:39+03:00",
    "subject": "Boosts: read a page's colors in one style flush when the page is idle",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/325594cc540720fd9b5a9f1040fa845640ae96e4"
  },
  {
    "hash": "34dc6b1f58eb722ce787949aedfd278045e8ccb8",
    "shortHash": "34dc6b1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-26T20:58:55+03:00",
    "subject": "Keep the Hilal shell out of page popups",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/34dc6b1f58eb722ce787949aedfd278045e8ccb8"
  },
  {
    "hash": "4bb595da6d3b3a280064c8b1ad975ff844662f5d",
    "shortHash": "4bb595d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:53:52+03:00",
    "subject": "Boosts: keep the learned site themes to the 500 latest domains",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4bb595da6d3b3a280064c8b1ad975ff844662f5d"
  },
  {
    "hash": "5c3e9e323ba0afcfc93ccbe3b2d0e38958b8694a",
    "shortHash": "5c3e9e3",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:53:27+03:00",
    "subject": "Workspaces: save a recreated container id",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c3e9e323ba0afcfc93ccbe3b2d0e38958b8694a"
  },
  {
    "hash": "5183799f1c1e66d9e28185e992f030c2cffdca7f",
    "shortHash": "5183799",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:53:08+03:00",
    "subject": "Workspaces: report failed tab moves and deletions instead of rejecting unhandled",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5183799f1c1e66d9e28185e992f030c2cffdca7f"
  },
  {
    "hash": "974e4cb932ceeb68a2b6e1a45b3dfc0b2e7f3c86",
    "shortHash": "974e4cb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:52:41+03:00",
    "subject": "Boosts: save only after the stored boosts are read, and only changed CSS",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/974e4cb932ceeb68a2b6e1a45b3dfc0b2e7f3c86"
  },
  {
    "hash": "cfe1aafb677a1d5ed2ea6f6dbc713fda0c0dddaa",
    "shortHash": "cfe1aaf",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:53:03+03:00",
    "subject": "UI smoke: check the Stop and workspace switcher tooltips are translated",
    "body": "The Turkish run only checked that Stop used the right string id, and never looked at the horizontal-mode workspace switcher.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cfe1aafb677a1d5ed2ea6f6dbc713fda0c0dddaa"
  },
  {
    "hash": "504b1bcceb8a9a4f338924b974ca8e5736eb6a41",
    "shortHash": "504b1bc",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T05:52:00+03:00",
    "subject": "CI: run the Turkish installed smoke even when the portable one fails",
    "body": "A failing check in the portable smoke skipped the installer and the Turkish run, so translations went untested whenever any check failed.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/504b1bcceb8a9a4f338924b974ca8e5736eb6a41"
  },
  {
    "hash": "4c9a63b52db954f9b601b950cf1c2198ee0170bb",
    "shortHash": "4c9a63b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T02:25:38+03:00",
    "subject": "Smoke: switch Marionette to the site tab by its own handle",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4c9a63b52db954f9b601b950cf1c2198ee0170bb"
  },
  {
    "hash": "18197f7ea119eb06ca6612d7b35fe9b4c31fcb53",
    "shortHash": "18197f7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T02:19:25+03:00",
    "subject": "Smoke: switch Marionette straight to the site tab so hidden workspace tabs stay hidden",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18197f7ea119eb06ca6612d7b35fe9b4c31fcb53"
  },
  {
    "hash": "0dd13aacb9bae5f521b962a6490bdfc6bec97393",
    "shortHash": "0dd13aa",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T02:13:29+03:00",
    "subject": "Smoke: probe workspaces between more steps",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0dd13aacb9bae5f521b962a6490bdfc6bec97393"
  },
  {
    "hash": "b8eb0c835c153127e462e7fdcef33a9da558f10d",
    "shortHash": "b8eb0c8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T02:05:41+03:00",
    "subject": "Smoke: list all tabs in the workspace probe",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b8eb0c835c153127e462e7fdcef33a9da558f10d"
  },
  {
    "hash": "bd8ebcf2d8aeca750842328e86593474f4f295ca",
    "shortHash": "bd8ebcf",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T02:01:07+03:00",
    "subject": "Smoke: record the selected tab's workspace after each step",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd8ebcf2d8aeca750842328e86593474f4f295ca"
  },
  {
    "hash": "2dee758ad3608e56fd7299c4365927363992b49e",
    "shortHash": "2dee758",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:55:10+03:00",
    "subject": "Smoke: record the selected tab's workspace after the welcome flow",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2dee758ad3608e56fd7299c4365927363992b49e"
  },
  {
    "hash": "dfa032cf575e1f7211a627cccec7a3dfc5bc7732",
    "shortHash": "dfa032c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:53:22+03:00",
    "subject": "Smoke: switch workspaces from a tab of the active one and wait for the kept tab to load",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dfa032cf575e1f7211a627cccec7a3dfc5bc7732"
  },
  {
    "hash": "d2b5881b26619a75ac10e2c68fc9df7f63b1a7d9",
    "shortHash": "d2b5881",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:27:43+03:00",
    "subject": "Do not end the smoke run when the workspace screenshot fails",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d2b5881b26619a75ac10e2c68fc9df7f63b1a7d9"
  },
  {
    "hash": "bfc0599bbd80ebb9b775f9be6b4062a072db9c1e",
    "shortHash": "bfc0599",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:26:31+03:00",
    "subject": "Detail the tab state when the workspace switch-back check fails",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bfc0599bbd80ebb9b775f9be6b4062a072db9c1e"
  },
  {
    "hash": "c8b31c0bfeee1459db3f49fbbd68bd07f6679bb7",
    "shortHash": "c8b31c0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:26:31+03:00",
    "subject": "Check the smoke log for uncaught errors from Hilal's actors",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c8b31c0bfeee1459db3f49fbbd68bd07f6679bb7"
  },
  {
    "hash": "66af0d851e5d0ecb6eee432dfae2832940f871a9",
    "shortHash": "66af0d8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:23:21+03:00",
    "subject": "Report failed container moves instead of rejecting unhandled",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/66af0d851e5d0ecb6eee432dfae2832940f871a9"
  },
  {
    "hash": "8d45ea044e56dd952d03f882ce958e7c47c94563",
    "shortHash": "8d45ea0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:18:30+03:00",
    "subject": "Settings: explain bang form errors in place and translate bang types",
    "body": "Saving a custom bang with missing fields or a built-in trigger opened an English modal alert, and the bang list labeled every row \"(custom)\" or \"(default)\" in English. Errors now show under the form in the user's language, a search URL without {query} is refused instead of silently dropping the search terms, the row labels use the existing translated strings, and the form labels point at their fields.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d45ea044e56dd952d03f882ce958e7c47c94563"
  },
  {
    "hash": "b232a2818c5da05f37aff054f29795290426716a",
    "shortHash": "b232a28",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:20:36+03:00",
    "subject": "Pin third-party actions in release jobs and drop the Android key early",
    "body": "anchore/sbom-action runs after the release files are built and before\ntheir checksums are made, and softprops/action-gh-release ran while the\nAndroid upload key was still on disk. Both were taken by a movable tag.\nPin them and gradle/actions to the commits their tags point at today,\nand delete the keystore as soon as the signed build is done.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b232a2818c5da05f37aff054f29795290426716a"
  },
  {
    "hash": "92502e303d59bcacbba9cb74182bdde3f06f06d2",
    "shortHash": "92502e3",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:19:25+03:00",
    "subject": "Boosts: accept messages only about the sender's own site",
    "body": "The Boosts parent actor took the domain from the content process, so a\ncompromised content process could read the user's boost for any site\nor add a zap selector, which is written into that site's style sheet as\nis. Check the domain against the actor's own document and reject zap\nselectors that could end their rule.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92502e303d59bcacbba9cb74182bdde3f06f06d2"
  },
  {
    "hash": "6e447661fd8af9a4b081874fb68bbc09db79a1ec",
    "shortHash": "6e44766",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:14:09+03:00",
    "subject": "Android: open only http and https links from other apps",
    "body": "MainActivity is exported, so any installed app could send it an explicit\nVIEW intent with a file:, data: or about: URL and have it opened in a\nnew tab. Accept only the schemes the intent filter declares.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6e447661fd8af9a4b081874fb68bbc09db79a1ec"
  },
  {
    "hash": "2ca8dc575d53399db379bba985135c0cfca1ff2d",
    "shortHash": "2ca8dc5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:12:46+03:00",
    "subject": "Drop the add-on signing override from policies.json",
    "body": "The policy tried to set xpinstall.signatures.required to false and lock\nit. Hilal's builds enforce signing (MOZ_REQUIRE_SIGNING), so Firefox\nrejects that preference today, but it would silently turn signing off\nfor every user if the build ever stopped enforcing it. The smoke test\nnow checks that add-ons must be signed.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ca8dc575d53399db379bba985135c0cfca1ff2d"
  },
  {
    "hash": "126822d72fb600325be33b7967afa78c6a19823c",
    "shortHash": "126822d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:12:15+03:00",
    "subject": "Stop shared Boosts from loading resources on their site",
    "body": "A shared Boost's CSS runs as a user sheet on the site it was made for.\nThe url() filter missed CSS escapes (\\75 rl(...)), and zap and focus\nselectors were written into the sheet unchecked, so a selector could\nclose its rule or start an @import. Either way a shared Boost could\nuse attribute selectors to send form values from the site to another\nserver. Decode escapes before filtering and drop shared selectors that\ncontain braces, semicolons, at-rules or comments.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/126822d72fb600325be33b7967afa78c6a19823c"
  },
  {
    "hash": "6ac8ea18c96ebf12363f1ff1db645b344c0c7124",
    "shortHash": "6ac8ea1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:19:41+03:00",
    "subject": "Keep restored tabs in the workspace they were saved with",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ac8ea18c96ebf12363f1ff1db645b344c0c7124"
  },
  {
    "hash": "deda40a72dd42a0bca32451fb3cfc7ccbba02ef3",
    "shortHash": "deda40a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:16:54+03:00",
    "subject": "Wait less for tabs to settle in the extra window checks",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/deda40a72dd42a0bca32451fb3cfc7ccbba02ef3"
  },
  {
    "hash": "5aa1f0a829c94d2b70048766f85eee50627e5ecc",
    "shortHash": "5aa1f0a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:16:37+03:00",
    "subject": "Broadcast the accent only when it changes",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5aa1f0a829c94d2b70048766f85eee50627e5ecc"
  },
  {
    "hash": "bc300a17e5f8dc9eac598c1fd90525527a867c39",
    "shortHash": "bc300a1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:16:21+03:00",
    "subject": "Remove the CustomizableUI listener when a window closes",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bc300a17e5f8dc9eac598c1fd90525527a867c39"
  },
  {
    "hash": "efaaa0e310c450d5d5a92e0e25b15b64e84e7b77",
    "shortHash": "efaaa0e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:14:39+03:00",
    "subject": "Only store a tab's workspace in the session when it changes",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/efaaa0e310c450d5d5a92e0e25b15b64e84e7b77"
  },
  {
    "hash": "77f625b6948677bd5ad57bad2d5c0dab89e6ad0a",
    "shortHash": "77f625b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:15:51+03:00",
    "subject": "UI smoke: compare workspace count with the count before the test",
    "body": "The welcome screen creates starter workspaces, so the profile has more than one workspace when the workspace test starts.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/77f625b6948677bd5ad57bad2d5c0dab89e6ad0a"
  },
  {
    "hash": "2b0bbf2ec2d12943ad0102f373e0f46af33039d1",
    "shortHash": "2b0bbf2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:15:51+03:00",
    "subject": "UI smoke: screenshot the Hilal settings page",
    "body": "No CI screenshot showed Settings, so changes to the settings panels could not be reviewed.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b0bbf2ec2d12943ad0102f373e0f46af33039d1"
  },
  {
    "hash": "f269bba4f4999b3df7ebb84e8eca941ca0d545af",
    "shortHash": "f269bba",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:14:36+03:00",
    "subject": "Translate the workspace button tooltips",
    "body": "The workspace buttons and the horizontal-mode workspace pill had English tooltips in every language. Move them to Fluent with Turkish strings, mark the active workspace for screen readers, and build the pill and its menu from text nodes instead of HTML made from workspace names.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f269bba4f4999b3df7ebb84e8eca941ca0d545af"
  },
  {
    "hash": "91aed55c16b12788c8045355a88fc693a04ecc4f",
    "shortHash": "91aed55",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:13:54+03:00",
    "subject": "Welcome: turn the Default workspace into Personal",
    "body": "Choosing the starter workspaces left the empty Default workspace in place next to the three new ones, so users got four workspaces where the step promised Personal, Work and Social, one of them with an untranslated name. The Default workspace, which holds the open tabs, now becomes Personal.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91aed55c16b12788c8045355a88fc693a04ecc4f"
  },
  {
    "hash": "fb7608c60dc8b17c44c1e2a1ccfdf8d8a977a11e",
    "shortHash": "fb7608c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:13:27+03:00",
    "subject": "Welcome: center the step count and hide translated Wikipedia",
    "body": "The step count sat off center because Back and Continue differ in width. The search step filtered site search engines by their English names only, so Turkish users were offered \"Vikipedi (tr)\" as a default search engine; match the engine id too.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb7608c60dc8b17c44c1e2a1ccfdf8d8a977a11e"
  },
  {
    "hash": "d5757f2e71faa0a189249f8ba14f0b3eb045303f",
    "shortHash": "d5757f2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:12:41+03:00",
    "subject": "Drop the stray line under the workspace switcher in the top bar",
    "body": "The sidebar's divider under the workspace row followed it into the top bar in the dual and horizontal layouts, where it drew a loose line under the switcher.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d5757f2e71faa0a189249f8ba14f0b3eb045303f"
  },
  {
    "hash": "92ac0e8618f228468aaad7f02fef05b1b8a65091",
    "shortHash": "92ac0e8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:12:30+03:00",
    "subject": "Fit the main menu to its labels and make it keyboard friendly",
    "body": "The menu was 300px wide, which cut \"Extensions and Themes\" short on Linux and longer translations everywhere. It now grows to its longest label. Rows are menu items, focus starts in the menu, arrow keys, Home and End move between items, Escape returns focus to the menu button, and keyboard focus shows a ring.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92ac0e8618f228468aaad7f02fef05b1b8a65091"
  },
  {
    "hash": "7aefd5da1ce3b4284bb23826c0146ca009e05e30",
    "shortHash": "7aefd5d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:11:55+03:00",
    "subject": "Revert the address bar on Escape and expose its suggestions",
    "body": "Escape only closed the suggestions, so typed text stayed in the address bar with no way back to the page address but retyping it. A second Escape now restores it, as in Firefox. The input is also a combobox with option rows, so screen readers announce the suggestion that arrow keys select.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7aefd5da1ce3b4284bb23826c0146ca009e05e30"
  },
  {
    "hash": "9294ca9ea154aa6889047b0aed1611933f8b96ea",
    "shortHash": "9294ca9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:11:06+03:00",
    "subject": "Show page loading in tabs and turn Reload into Stop",
    "body": "The shell's tabs showed the favicon or a globe while a page loaded and the Reload button could not stop a slow load. A loading tab now shows a spinning ring, and Reload becomes Stop while the selected tab loads, as in Firefox.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9294ca9ea154aa6889047b0aed1611933f8b96ea"
  },
  {
    "hash": "fa249e94ed9c01077e7705a2404756d39f8c0479",
    "shortHash": "fa249e9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:09:36+03:00",
    "subject": "Hide icon ligatures from screen readers in the shell",
    "body": "Toolbar, sidebar and menu buttons draw their icons with Material Symbols ligatures, so a screen reader announced \"arrow_back\" instead of Back. Mark the icons aria-hidden so the buttons are named by their titles, and label the tab mute button with Firefox's own strings instead of English text.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fa249e94ed9c01077e7705a2404756d39f8c0479"
  },
  {
    "hash": "518dfa91689d99d6ca6a57b160cab85bc05eb36d",
    "shortHash": "518dfa9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:12:23+03:00",
    "subject": "Reuse packages after a test-only CI run",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/518dfa91689d99d6ca6a57b160cab85bc05eb36d"
  },
  {
    "hash": "8db4ca7ad524f0c7439efb4dcba419f36a6b69c0",
    "shortHash": "8db4ca7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:10:46+03:00",
    "subject": "Catch aborted actor queries in the boosts and new tab children",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8db4ca7ad524f0c7439efb4dcba419f36a6b69c0"
  },
  {
    "hash": "cb68f38c3bcdfd11e526aee10ce1d63549756041",
    "shortHash": "cb68f38",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:09:11+03:00",
    "subject": "Render the tab list once per frame on tab events",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb68f38c3bcdfd11e526aee10ce1d63549756041"
  },
  {
    "hash": "cc72e7bc8517c7dc83f24d7b5c374451a51436ce",
    "shortHash": "cc72e7b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:09:08+03:00",
    "subject": "Remove the theme pref observers when a window closes",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc72e7bc8517c7dc83f24d7b5c374451a51436ce"
  },
  {
    "hash": "3df3a91d52de1a4d59a28c88e125a6a8d1732832",
    "shortHash": "3df3a91",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:08:57+03:00",
    "subject": "Smoke-test workspace switching and extra windows",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df3a91d52de1a4d59a28c88e125a6a8d1732832"
  },
  {
    "hash": "42770e8d8840fe293fc02221cb929e7b69ebe8f8",
    "shortHash": "42770e8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-25T01:03:25+03:00",
    "subject": "Update test from the newest desktop release, not Android",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42770e8d8840fe293fc02221cb929e7b69ebe8f8"
  },
  {
    "hash": "f662759ff05678946c69d5b1da8cfe97612576a4",
    "shortHash": "f662759",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T22:05:53+03:00",
    "subject": "Use flathub-build in CI and pin updated metainfo commit",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f662759ff05678946c69d5b1da8cfe97612576a4"
  },
  {
    "hash": "bb5dc5b96d62b2e53731481eac783080a7492b94",
    "shortHash": "bb5dc5b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T22:05:25+03:00",
    "subject": "Remove forbidden flathub::manifest custom key from metainfo",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb5dc5b96d62b2e53731481eac783080a7492b94"
  },
  {
    "hash": "b4e579235bb06759942cdf6da1d410457a3e7c3a",
    "shortHash": "b4e5792",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:53:49+03:00",
    "subject": "Pre-install Flatpak runtimes and run org.flatpak.Builder under dbus-run-session",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b4e579235bb06759942cdf6da1d410457a3e7c3a"
  },
  {
    "hash": "7d271f0e78740c0944713ce4f4ecf19fdf22c687",
    "shortHash": "7d271f0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:50:51+03:00",
    "subject": "Use org.flatpak.Builder with Flathub screenshot mirroring in CI",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d271f0e78740c0944713ce4f4ecf19fdf22c687"
  },
  {
    "hash": "23841b0bdf7ffe73581dbf8692e35387b38c3fd9",
    "shortHash": "23841b0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:35:53+03:00",
    "subject": "refactor: remove LiveDownloadCounter and integrate download counts into UI elements",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23841b0bdf7ffe73581dbf8692e35387b38c3fd9"
  },
  {
    "hash": "14d100688f220616e24ec04f1067ce7ac1a2ba1e",
    "shortHash": "14d1006",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:34:50+03:00",
    "subject": "Run flatpak-builder-lint against builddir in CI",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14d100688f220616e24ec04f1067ce7ac1a2ba1e"
  },
  {
    "hash": "7529917165fd43ff9fb9d65f43785e9ccf53a671",
    "shortHash": "7529917",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:31:16+03:00",
    "subject": "Mirror Flatpak screenshots for Flathub repo lint and skip submodules",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7529917165fd43ff9fb9d65f43785e9ccf53a671"
  },
  {
    "hash": "2810c327ab4adbbbc12c87009044f481273579d9",
    "shortHash": "2810c32",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:15:15+03:00",
    "subject": "Pin Flatpak metadata git source to renamed app ID commit",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2810c327ab4adbbbc12c87009044f481273579d9"
  },
  {
    "hash": "b382602c96ac87a59252194a5debc7d78b927d16",
    "shortHash": "b382602",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T21:15:00+03:00",
    "subject": "Rename Flatpak app ID to io.github.VastSea0.hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b382602c96ac87a59252194a5debc7d78b927d16"
  },
  {
    "hash": "fb1199b776c024cda2fbec81899d91bfef998558",
    "shortHash": "fb1199b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-23T19:39:22+03:00",
    "subject": "Prepare Flatpak manifest and CI lint for Flathub submission",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb1199b776c024cda2fbec81899d91bfef998558"
  },
  {
    "hash": "c0eb44e8e2038358b8b976580f9ef55fda86b4e4",
    "shortHash": "c0eb44e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-16T01:56:28+03:00",
    "subject": "android: bump version to 2.1.0 and add release notes",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c0eb44e8e2038358b8b976580f9ef55fda86b4e4"
  },
  {
    "hash": "f98866cb878eb2d02bc10dce80b8243fba794304",
    "shortHash": "f98866c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-16T01:53:36+03:00",
    "subject": "android: fix liquid glass drawer crash and restore glass fidelity",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f98866cb878eb2d02bc10dce80b8243fba794304"
  },
  {
    "hash": "674e08049ad4dee2a66136e5ee192e62ea09c1c9",
    "shortHash": "674e080",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-16T01:26:57+03:00",
    "subject": "android: add customizable new tab page",
    "body": "Add comprehensive customization for the new tab start page including\ncustom wallpapers (with blur and dim sliders), ambient color presets,\nheader styles (Logo, Clock & Date, Minimal, Hidden), custom greetings,\ntoggleable sections, customizable tile shape/size, and pinned shortcut\nmanagement.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/674e08049ad4dee2a66136e5ee192e62ea09c1c9"
  },
  {
    "hash": "6cde8ae28cdaa95d729c713c98435c87c2308192",
    "shortHash": "6cde8ae",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-16T00:15:22+03:00",
    "subject": "Optimize Liquid Glass rendering and backdrop caching on Android",
    "body": "",
    "category": "perf",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6cde8ae28cdaa95d729c713c98435c87c2308192"
  },
  {
    "hash": "ec219c91dcc70d57b325c03959dd1cd54902c484",
    "shortHash": "ec219c9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-16T00:00:58+03:00",
    "subject": "Add Liquid Glass UI theme option for Android",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ec219c91dcc70d57b325c03959dd1cd54902c484"
  },
  {
    "hash": "6fc6b6eae6442a532096e6b3cdd0e6332cfc5145",
    "shortHash": "6fc6b6e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T20:53:09+03:00",
    "subject": "Turn off SmartScreen for the winget install test",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fc6b6eae6442a532096e6b3cdd0e6332cfc5145"
  },
  {
    "hash": "6fcdd81445617f628e49848d3417a457e5d5619c",
    "shortHash": "6fcdd81",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T20:52:41+03:00",
    "subject": "Note the package manager work in the changelog and roadmap",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fcdd81445617f628e49848d3417a457e5d5619c"
  },
  {
    "hash": "141bd8049ce9dcbdc08f6fdc1274c1a701f46e1d",
    "shortHash": "141bd80",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T10:11:17+03:00",
    "subject": "Test the winget manifest with the runner's own winget",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/141bd8049ce9dcbdc08f6fdc1274c1a701f46e1d"
  },
  {
    "hash": "a9d7f65bdd358f9b934cf8d98580871289160a87",
    "shortHash": "a9d7f65",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T10:09:20+03:00",
    "subject": "Install the WinGet PowerShell module with PSResourceGet",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a9d7f65bdd358f9b934cf8d98580871289160a87"
  },
  {
    "hash": "d3eadad6c529f97a0bf749ab6d33d6cc3f8db8fb",
    "shortHash": "d3eadad",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T10:07:20+03:00",
    "subject": "Give the winget manifest Firefox's installer switches and test it with current winget",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d3eadad6c529f97a0bf749ab6d33d6cc3f8db8fb"
  },
  {
    "hash": "13b042bfdd9fa348779fc5575b2f4f11e9fa6515",
    "shortHash": "13b042b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T10:06:33+03:00",
    "subject": "Restart the browser in the UI smoke by quitting and launching it again",
    "body": "Firefox's in-place restart sometimes never came back inside the\nFlatpak. Starting it again is what the check is about; the update test\nstill covers restarting after an update.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13b042bfdd9fa348779fc5575b2f4f11e9fa6515"
  },
  {
    "hash": "885920126b53acf33b76062de1ac02be15e7eb35",
    "shortHash": "8859201",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T10:05:00+03:00",
    "subject": "Use winget's 1.28 manifest schema and diagnose a hanging winget install",
    "body": "Also describe Hilal's current features in the AppStream metadata.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/885920126b53acf33b76062de1ac02be15e7eb35"
  },
  {
    "hash": "3f6162425442641760182b1485511a5094dbe5d1",
    "shortHash": "3f61624",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T03:36:08+03:00",
    "subject": "Stop loading the shape masks on the new tab page",
    "body": "hilal-shapes.css sets the masks with [data-shape] selectors, which beat\nthe new tab's override, so the CORS-blocked masks still hid the clock\nand shortcut shapes. The page now uses only its inline clip paths. The\nUI smoke's pixel check passed anyway because drawSnapshot paints a\nfailed mask as no mask, so it now also requires no mask on the shape.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f6162425442641760182b1485511a5094dbe5d1"
  },
  {
    "hash": "2e60c35f5cd46f9cc1d0ce99e6a01a8ae9989c4c",
    "shortHash": "2e60c35",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T03:13:06+03:00",
    "subject": "Add Scoop, Homebrew, AUR and winget manifests made for every release",
    "body": "scripts/generate-packaging.mjs writes them from a release's SHA256SUMS,\nalong with the Flatpak archive hash. release.yml commits them to main\nafter publishing, and packaging-test.yml installs the release through\neach one on its own OS.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e60c35f5cd46f9cc1d0ce99e6a01a8ae9989c4c"
  },
  {
    "hash": "48e663d957526f37da978fbdb8ca7dbc72b41c04",
    "shortHash": "48e663d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T01:28:45+03:00",
    "subject": "Draw the new tab page's shapes with inline clip paths",
    "body": "CSS masks are fetched with CORS, so on about:newtab the chrome:// shape\nfiles were blocked and every masked element, including the clock's and\nthe shortcuts' shapes, disappeared. The UI smoke now checks a clock\nshape's pixels.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/48e663d957526f37da978fbdb8ca7dbc72b41c04"
  },
  {
    "hash": "7b58947af53c21ac4e7164a39e7453776dfb56ca",
    "shortHash": "7b58947",
    "author": "AtaberkCelil",
    "date": "2026-11-11T01:22:15+03:00",
    "subject": "Flip the welcome screen's logo on hover",
    "body": "From #39.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b58947af53c21ac4e7164a39e7453776dfb56ca"
  },
  {
    "hash": "8287d6f2697d0a233ef15d29d08b792f2c8ed5e5",
    "shortHash": "8287d6f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-11T01:21:43+03:00",
    "subject": "Release 0.4.0-alpha.3",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8287d6f2697d0a233ef15d29d08b792f2c8ed5e5"
  },
  {
    "hash": "de10d3466f96c6f1ebbc56bbf5712da93c438d0e",
    "shortHash": "de10d34",
    "author": "github-actions[bot]",
    "date": "2026-11-10T14:57:55Z",
    "subject": "Move to Firefox ESR 153.7.0esr",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de10d3466f96c6f1ebbc56bbf5712da93c438d0e"
  },
  {
    "hash": "594bcca3c5a86d16a2f8fda1c57e62563efb79f9",
    "shortHash": "594bcca",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T17:33:12+03:00",
    "subject": "Check in the UI smoke that Google accepts the Safe Browsing key",
    "body": "A key built into the browser is not enough: it must be enabled for the\nSafe Browsing API. The smoke asks the API for its threat lists with the\nbuilt-in key, and the X11 run on main now requires a working key.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/594bcca3c5a86d16a2f8fda1c57e62563efb79f9"
  },
  {
    "hash": "a43edbe71d3d391169ce6ade84fa8cab3f8890ae",
    "shortHash": "a43edbe",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:59:27+03:00",
    "subject": "Let the passwords page follow the browser's accent colors",
    "body": "The shell now shares its Material tokens with content processes along\nwith the theme it already broadcast, and about:logins applies them when\nit opens and whenever the accent changes.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a43edbe71d3d391169ce6ade84fa8cab3f8890ae"
  },
  {
    "hash": "8b23ff0ead9100ffb911b20b45224f3a0c443cea",
    "shortHash": "8b23ff0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:58:01+03:00",
    "subject": "Note the Material 3 Expressive work and sidebar settings in the roadmap",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8b23ff0ead9100ffb911b20b45224f3a0c443cea"
  },
  {
    "hash": "1a533d66b4634cc8a73ebad22ea192b3b12342ff",
    "shortHash": "1a533d6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:57:50+03:00",
    "subject": "Keep the About dialog's logo readable in light mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1a533d66b4634cc8a73ebad22ea192b3b12342ff"
  },
  {
    "hash": "25fc877a4ef1b8483312a5c4b66a70090a2b1926",
    "shortHash": "25fc877",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:57:42+03:00",
    "subject": "Keep Hilal's logo readable on its shape in light mode",
    "body": "The pale crescent nearly vanished on the light primary container; in\nlight mode the logo shape now uses the primary color.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/25fc877a4ef1b8483312a5c4b66a70090a2b1926"
  },
  {
    "hash": "67be0ef99d1d3326f6b2957d575cb1f25bb706ac",
    "shortHash": "67be0ef",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:56:37+03:00",
    "subject": "Give the bookmark panel's fields and buttons room from its edges",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67be0ef99d1d3326f6b2957d575cb1f25bb706ac"
  },
  {
    "hash": "10ef2c82b1cb40f1d2cb1bad9f75ade91f614baa",
    "shortHash": "10ef2c8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:54:58+03:00",
    "subject": "Give the passwords page the Material 3 Expressive look",
    "body": "about:logins loads hilal-in-content.css in its page and in each of its\ncomponents, so its buttons, fields and links follow Hilal's tokens. The\nfox illustration is replaced by Hilal's logo on a cookie shape.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/10ef2c82b1cb40f1d2cb1bad9f75ade91f614baa"
  },
  {
    "hash": "0be09b60f5ad3aa05edf85c675d8edca5174f77f",
    "shortHash": "0be09b6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:53:39+03:00",
    "subject": "Give tables and action boxes on info pages tonal Material surfaces",
    "body": "Troubleshooting Information and the other info pages drew table headers\nin the accent color; cells and headers are now tonal surfaces split by\nthe page color, and the side action box is a rounded card.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0be09b60f5ad3aa05edf85c675d8edca5174f77f"
  },
  {
    "hash": "18d0bf17810741e9914e2e14d6379b93451b8dab",
    "shortHash": "18d0bf1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:51:50+03:00",
    "subject": "Give the Library window the Material 3 Expressive look",
    "body": "Bookmarks, history and downloads in the Library window get a pill\nnavigation list, the content on a large rounded card, pill toolbar\nbuttons and a filled search field, in the browser's accent colors.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18d0bf17810741e9914e2e14d6379b93451b8dab"
  },
  {
    "hash": "292c2726d4aeb40a96910fbfc40e0e54bfaa54ca",
    "shortHash": "292c272",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:49:27+03:00",
    "subject": "Add sidebar and tab settings: layout, density and sidebar buttons",
    "body": "Settings > Hilal gets a Sidebar and tabs group: where tabs are shown\n(sidebar, both, top), a compact density with shorter rows, and a switch\nfor each button at the bottom of the sidebar. Open windows follow the\nlayout and density prefs as they change.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/292c2726d4aeb40a96910fbfc40e0e54bfaa54ca"
  },
  {
    "hash": "c5222811e7a0a95eedb4805bb3479e53b5499b91",
    "shortHash": "c522281",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:46:51+03:00",
    "subject": "Give the site information and downloads panels the M3 Expressive look",
    "body": "The connection row and the clear cookies action read as tonal segments\nof one group, downloads are tonal rows with large outer corners, the\nempty state is a tonal card and Show all downloads is a pill button.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c5222811e7a0a95eedb4805bb3479e53b5499b91"
  },
  {
    "hash": "5e0681c79bc569ef7e8c095a9f1c244ffcf5a106",
    "shortHash": "5e0681c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:45:01+03:00",
    "subject": "Open the downloads panel from Hilal's toolbar button",
    "body": "The shell hides the button's badge stack while no download runs, and\nFirefox anchors the panel to it; a popup cannot open on an element\nwithout a box, so the button did nothing. The panel now anchors to the\nbutton itself in that case. The UI smoke opens it.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5e0681c79bc569ef7e8c095a9f1c244ffcf5a106"
  },
  {
    "hash": "2cfb7b602553f590d1f967a88966ff880afa99be",
    "shortHash": "2cfb7b6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:39:54+03:00",
    "subject": "Check the Add-ons page's Material look in the UI smoke",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cfb7b602553f590d1f967a88966ff880afa99be"
  },
  {
    "hash": "88bc55ce7c7e21ae5fe7fef93df721ea533a2bdd",
    "shortHash": "88bc55c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:38:44+03:00",
    "subject": "Give Add-ons and Firefox's info pages the Material 3 Expressive look",
    "body": "hilal-in-content.css maps Firefox's design tokens to Hilal's Material\ntokens for about:addons and every page built on info-pages.css: pill\nbuttons, M3 switches, a pill navigation drawer, tonal grouped add-on\ncards and a cookie-shaped logo on \"Your tab just crashed\". Pages in the\nparent process get the window's accent and follow it when it changes.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/88bc55ce7c7e21ae5fe7fef93df721ea533a2bdd"
  },
  {
    "hash": "de18251cbed52de4c57e2939ae493dd83b41df88",
    "shortHash": "de18251",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:34:00+03:00",
    "subject": "Check that Turkish covers every Hilal string",
    "body": "check-locales.py now compares the Turkish overlays with the English\nstrings in l10n.patch and the en-US overlays, and runs in Verify patches.\nThe Turkish UI smoke also checks one string per feature at runtime.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de18251cbed52de4c57e2939ae493dd83b41df88"
  },
  {
    "hash": "14aad07178d8354944a3c46f5d0612c101b6803a",
    "shortHash": "14aad07",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:34:00+03:00",
    "subject": "Restore Hilal's Turkish strings and translate the new ones",
    "body": "Two earlier commits overwrote the Turkish browser.ftl and preferences.ftl\nwith only their newest strings, so the welcome screen, workspace dialog,\ntoolbar, About dialog and most of Hilal's settings showed English in\nTurkish builds. The old translations are back, and the new tab page, the\nmenu, the color panel and the remaining settings strings are translated.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14aad07178d8354944a3c46f5d0612c101b6803a"
  },
  {
    "hash": "ea3bd14db76f31b652e7edc807a902abf909ba38",
    "shortHash": "ea3bd14",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T01:29:51+03:00",
    "subject": "Add feature videos and images, and show them in the README and docs",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea3bd14db76f31b652e7edc807a902abf909ba38"
  },
  {
    "hash": "5efbf05320ccc82c23d48511903f67de2b9ceebd",
    "shortHash": "5efbf05",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T00:45:18+03:00",
    "subject": "Fix two UI smoke checks that read too early or the wrong tab",
    "body": "The website check ran in Marionette's content context, which stays on the\ntab the session started with; it now switches to the tab showing the\nsite. The workspace dialog check now waits for Fluent to fill in the\ntitle before reading it.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5efbf05320ccc82c23d48511903f67de2b9ceebd"
  },
  {
    "hash": "fd579c8ba0f0145a2ddcfad6b12454709f2ae67d",
    "shortHash": "fd579c8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T00:07:46+03:00",
    "subject": "Give Firefox's error pages the Material 3 Expressive look",
    "body": "aboutNetError.css now imports hilal-error-pages.css: Hilal's logo on an\nM3 Expressive cookie shape replaces Firefox's fox, and the text, links\nand buttons use Material colors and pill shapes. Error pages run as web\ncontent allowed to load chrome: URLs only, so the sheet and its shape\nlive in chrome://global/skin.\n\nTyping about:bookmarks or about:history, which Firefox does not have,\nopens the matching sidebar panel instead of an error page.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fd579c8ba0f0145a2ddcfad6b12454709f2ae67d"
  },
  {
    "hash": "d1f15a891856cc0d2ef9e48ef4d90de6c229da19",
    "shortHash": "d1f15a8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T00:05:00+03:00",
    "subject": "Use M3 Expressive cookie shapes for the About logo and the active workspace",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d1f15a891856cc0d2ef9e48ef4d90de6c229da19"
  },
  {
    "hash": "7b833a148a9eaa6c2e9870330492503397d014fd",
    "shortHash": "7b833a1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-07T00:04:13+03:00",
    "subject": "Add Material 3 Expressive shapes and rebuild the new tab page with them",
    "body": "hilal-shapes.css and shapes/*.svg provide 24 shapes from the M3\nExpressive shape library (cookies, clovers, sunny, burst, flower, puffy,\nrounded polygons, arch, heart, ...) as masks, generated from formulas so\nthey scale cleanly. They are files rather than data: URIs because\nprivileged pages block data: images.\n\nThe new tab page is rewritten on them: the hours and minutes sit on two\nslowly turning shapes, shortcuts on a shape each with 28px icons instead\nof full-size tiles, an M3 search bar, icon chips and an M3 dialog. It now\nuses the browser's full set of Material tokens. The Bookmarks and\nHistory chips opened about:bookmarks and about:history, which do not\nexist; they now open the sidebar panels, and Downloads opens its window.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b833a148a9eaa6c2e9870330492503397d014fd"
  },
  {
    "hash": "8475fc5fd363b86a7eaf6337261fbafe0c17f5b2",
    "shortHash": "8475fc5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T23:54:53+03:00",
    "subject": "Rebuild the sidebar and bring back the bookmarks and history panels",
    "body": "HilalSidebar.css styles the sidebar from scratch as an M3 navigation\ndrawer: compact pill tab rows 2px apart (Beer CSS's row margins made\nthem 16px apart), split view pairs as one tonal group, and a sentence\ncase Tabs header.\n\nThe footer buttons for bookmarks, history, downloads, passwords and\nprivacy had been lost; they are back, driven by the\nhilal.sidebar.footer.* prefs (now with defaults). Bookmarks and history\nopen Firefox's own panels again: #sidebar-box was hidden even when open.\nThe panel shows as a card next to the sidebar, and its documents get\nthe Material tokens and HilalPanelPages.css. The main menu's Bookmarks\nand History open these panels too.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8475fc5fd363b86a7eaf6337261fbafe0c17f5b2"
  },
  {
    "hash": "ba36e3646a6a9552b3bdc5063eacf283953c4d4d",
    "shortHash": "ba36e36",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:57:41+03:00",
    "subject": "Add hilal-settings.css and load it in Settings",
    "body": "Completes the previous commit, which only removed the old restyle: the\nmanifest entry, the new stylesheet, its jar registration and the\nSettings changes that load it and copy the browser's tokens.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ba36e3646a6a9552b3bdc5063eacf283953c4d4d"
  },
  {
    "hash": "6579cf7a1cd0c7c1b6794e40892ae75d62efea6c",
    "shortHash": "6579cf7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:57:30+03:00",
    "subject": "Rebuild the settings page styling from scratch",
    "body": "The 1300-line rewrite of Firefox's preferences.css is gone; Firefox's own\nsheet stays as it is and hilal-settings.css adds Hilal's layer on top:\nan M3 navigation drawer with a pill indicator, an M3 search bar without a\nfocus ring, tonal cards with grouped rows, M3 switches, filled dropdowns\nand fields, tonal promos, and Hilal's own pane on the same components.\nFirefox's widgets draw in shadow DOM, so their look comes from design\ntokens declared on the widget hosts. Settings now copies the browser\nwindow's Material tokens and follows accent changes, instead of deriving\nits own palette.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6579cf7a1cd0c7c1b6794e40892ae75d62efea6c"
  },
  {
    "hash": "2cf9b9abf1e2c1eb6d98df39be66f3c210baf7d8",
    "shortHash": "2cf9b9a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:38:42+03:00",
    "subject": "Redesign the About dialog as a Material 3 Expressive surface",
    "body": "The logo sits on a large tonal tile, the title is text that follows the\ntheme, the update status is a card with the version as a chip and pill\nbuttons, the project text is on cards and the footer links are text\nbuttons. Firefox's markup and update logic are unchanged.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cf9b9abf1e2c1eb6d98df39be66f3c210baf7d8"
  },
  {
    "hash": "d80636101a5d536d3b1cf9aaa22ea537d97fcbb7",
    "shortHash": "d806361",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:36:27+03:00",
    "subject": "Rebuild the top bar as Material 3 Expressive components",
    "body": "HilalToolbar.css styles the bar from scratch: 40px icon buttons with M3\nstate layers and an expressive press shape, Material Symbols for\nFirefox's extensions, downloads and menu buttons too (a running download\nkeeps Firefox's indicator), an M3 search bar that lifts on focus instead\nof drawing a thick ring, and suggestions as a search view of grouped card\nrows. Suggestion rows drop their Beer CSS classes, and the tab layout\nbutton's tooltip is translated.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d80636101a5d536d3b1cf9aaa22ea537d97fcbb7"
  },
  {
    "hash": "34df4deff966a68e1b67c98e5efb42878994d2b0",
    "shortHash": "34df4de",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:30:25+03:00",
    "subject": "Keep website contributor list and commit counts up to date",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/34df4deff966a68e1b67c98e5efb42878994d2b0"
  },
  {
    "hash": "6ae60cf39574901128138c7152b0e8ae488d6262",
    "shortHash": "6ae60cf",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:28:24+03:00",
    "subject": "Polish the Hilal menu and color panel: unclipped labels and motion",
    "body": "Labels no longer lose their first letter to the ellipsis clip, Beer CSS no\nlonger reshapes hovered rows, and both panels get M3 Expressive motion:\nstate-layer transitions, rows that round into pills when pressed, buttons\nthat shrink on press, an exit animation, and a height transition when the\nmenu switches pages. Reduced motion turns the animations off.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ae60cf39574901128138c7152b0e8ae488d6262"
  },
  {
    "hash": "963d96fe7e5834508dc1db3dd1144d936f15ee0a",
    "shortHash": "963d96f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:26:36+03:00",
    "subject": "Replace Firefox's app menu with Hilal's own Material 3 Expressive menu",
    "body": "The menu button opens a menu built like the color panel: grouped tonal\ncards, Material Symbols icons, keyboard shortcuts, a zoom row and sub pages\nfor More Tools and Help. Items run the same Firefox commands as the stock\nmenu and use Firefox's translated labels.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/963d96fe7e5834508dc1db3dd1144d936f15ee0a"
  },
  {
    "hash": "e54e0241431a7d586550c9be13803ec8cb874cdc",
    "shortHash": "e54e024",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:20:43+03:00",
    "subject": "Lay out the app menu and shared panel parts as M3 Expressive cards",
    "body": "The app menu's rows become tonal card groups with large outer and small\ninner corners, separators turn into gaps, and zoom gets pill buttons.\nPanel headers, content, dropdowns and footer buttons used by the\ntranslations panel, permission prompts and other doorhangers get the same\ntreatment: content on a tonal card, filled rounded dropdowns, pill buttons\nwith a filled default action. The color panel is more compact.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e54e0241431a7d586550c9be13803ec8cb874cdc"
  },
  {
    "hash": "daa46074e5bea31e2efd8ebfdd82f76f1589645c",
    "shortHash": "daa4607",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T22:12:23+03:00",
    "subject": "Fix the Material token bridge and the automatic colors",
    "body": "- hilal-m3-firefox.css declared a default XUL namespace, which also applies\n  to :root; the browser window's root is XHTML, so none of its rules ever\n  matched. Without it the panels, menus and buttons take the M3 tokens.\n- The site and boost accents never reached the window: a <browser>'s\n  ownerGlobal is undefined from a window actor parent.\n- Automatic boosts darkened every page, turning dark sites light. Only\n  pages known to be light are darkened now; a site's own look is learned\n  from a load without an automatic boost on it.\n- A boost can color the browser while its site is shown (new switch in\n  the Colors card).\n- The palette button opens a Material 3 Expressive color panel with the\n  accent colors, the site color switch, the automatic boost mode, an\n  on/off for the current site and the darken switch.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/daa46074e5bea31e2efd8ebfdd82f76f1589645c"
  },
  {
    "hash": "ad026bb5d7d39afd5315adf91eba2938eb32b758",
    "shortHash": "ad026bb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:50:50+03:00",
    "subject": "Website: follow Hilal Browser's accent color when opened in it",
    "body": "A chip in the navigation bar shows up only inside Hilal and switches\nbetween the browser's accent and the site's own colors.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ad026bb5d7d39afd5315adf91eba2938eb32b758"
  },
  {
    "hash": "3df74ab00c5bef0490b6ffd8cac05148e7428adf",
    "shortHash": "3df74ab",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:50:50+03:00",
    "subject": "Add automatic boosts and site-colored browser chrome",
    "body": "Sites without a boost of their own can be recolored with the browser's\naccent color (hilal.boosts.auto.mode: off, all, or compatible, which skips\npages that already style themselves dark), and turned dark while Hilal is\ndark. The browser can also take the selected page's accent color, from its\ntheme-color or guessed from its header and links. Both are in Settings >\nHilal > Automatic Colors.\n\nHilal's own website is told the browser's accent through two attributes\non its root element; no other site can see them.\n\nThe UI smoke checks both against a local page and the live website.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df74ab00c5bef0490b6ffd8cac05148e7428adf"
  },
  {
    "hash": "18113510a67f44c269d892e5841211214d2ea70f",
    "shortHash": "1811351",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:45:27+03:00",
    "subject": "Install desktop-file-utils for appimagetool",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18113510a67f44c269d892e5841211214d2ea70f"
  },
  {
    "hash": "efd30ec05e7854b5f3ded66c9788612cc385c0af",
    "shortHash": "efd30ec",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:45:08+03:00",
    "subject": "Merge pull request #37 from AtaberkCelil/main",
    "body": "Bugs fixed",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/efd30ec05e7854b5f3ded66c9788612cc385c0af"
  },
  {
    "hash": "554e550bd101f5deec8d42313aa53ec7f0bcfacb",
    "shortHash": "554e550",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:44:01+03:00",
    "subject": "Install ImageMagick in the Linux test job for whole-screen captures",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/554e550bd101f5deec8d42313aa53ec7f0bcfacb"
  },
  {
    "hash": "64cef09d65648e7feb8caa64127633ea755cfb41",
    "shortHash": "64cef09",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T21:43:52+03:00",
    "subject": "Give Firefox's own panels, buttons and dialogs the Material 3 look",
    "body": "hilal-m3-firefox.css maps Firefox's design tokens (buttons, panels, menus,\ninputs, links, focus rings, corner radii) onto Hilal's Material tokens, so\nthe app menu, the translations panel, permission prompts and moz-button\nfollow the same colors and shapes as the Boosts editor and the workspace\naccent. The About dialog loads the same tokens and gets the window's accent\nwhen it opens. The workspace dialog drops its duplicated injected CSS,\nfollows M3 dialog specs and is now translated.\n\nThe UI smoke captures the app menu, the workspace dialog and the About\ndialog, and checks the workspace dialog is translated in Turkish.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64cef09d65648e7feb8caa64127633ea755cfb41"
  },
  {
    "hash": "38c0e10d80802473f281562591afafd5dc272a2d",
    "shortHash": "38c0e10",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T20:37:20+03:00",
    "subject": "Record shell startup failures and fail the UI smoke on them",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/38c0e10d80802473f281562591afafd5dc272a2d"
  },
  {
    "hash": "5a40ac5d1662b1aa5462a6bbdafe3642fb265eb2",
    "shortHash": "5a40ac5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T20:37:08+03:00",
    "subject": "Keep starting the Hilal shell when one startup step fails",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5a40ac5d1662b1aa5462a6bbdafe3642fb265eb2"
  },
  {
    "hash": "60acb1ce24abf180266c280ea34701ebba0a16fe",
    "shortHash": "60acb1c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T20:36:33+03:00",
    "subject": "Ship and test every package users install",
    "body": "The Windows installer was built but never picked up after the move to\npackage-multi-locale, and the AppImage had not been built since the CI\nmove, so v0.4.0-alpha.2 shipped without both. Collect the installer from\nwhere make package writes it and fail when it is missing, build the\nAppImage from the tested tarball, and refuse to publish a release that\nlacks either or a signed update.\n\nThe UI smoke now goes through the welcome screen by clicking it like a\nuser, checks that Firefox's own toolbar and sidebar stay hidden, restarts\nthe browser with the same profile and checks the shell again. Windows also\ninstalls with the setup program and runs that copy in Turkish.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/60acb1ce24abf180266c280ea34701ebba0a16fe"
  },
  {
    "hash": "242014c61fa604c57734b60badd2bf642bb2ac7d",
    "shortHash": "242014c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T20:25:33+03:00",
    "subject": "Generate release notes against the previous desktop release [skip ci]",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/242014c61fa604c57734b60badd2bf642bb2ac7d"
  },
  {
    "hash": "ac4cba115bb26f4c4fc93885ae16cde5dc914365",
    "shortHash": "ac4cba1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T20:25:18+03:00",
    "subject": "Tell macOS users how to open the unsigned app",
    "body": "README, docs/INSTALL-MACOS.md, the website docs and download dialog, and the\nrelease and nightly notes now give the one-line xattr fix.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ac4cba115bb26f4c4fc93885ae16cde5dc914365"
  },
  {
    "hash": "f07cc43f1583171f448e62545195c41a67c62bde",
    "shortHash": "f07cc43",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:15:13+03:00",
    "subject": "Drop desktop workspaces from the roadmap; they already exist",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f07cc43f1583171f448e62545195c41a67c62bde"
  },
  {
    "hash": "0ecf834998544fb390eaa0b15640637883d7f79d",
    "shortHash": "0ecf834",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:14:59+03:00",
    "subject": "Add a roadmap",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ecf834998544fb390eaa0b15640637883d7f79d"
  },
  {
    "hash": "d8fe777587c134588bd55a05e1d141aa70b301a8",
    "shortHash": "d8fe777",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:14:31+03:00",
    "subject": "Test updating the latest release to each build through its own updater",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8fe777587c134588bd55a05e1d141aa70b301a8"
  },
  {
    "hash": "6fc0aa14ba673a334a46db20054660852d6a4aca",
    "shortHash": "6fc0aa1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:09:45+03:00",
    "subject": "Check in the UI smoke that Extreme privacy turns on fingerprinting resistance",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fc0aa14ba673a334a46db20054660852d6a4aca"
  },
  {
    "hash": "cdf178d4df84369ef6d8058954ac3bfd11b1c877",
    "shortHash": "cdf178d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:08:15+03:00",
    "subject": "Watch for new ESR point releases and test their bump automatically",
    "body": "Also diff test-only pushes against the commit the reused packages were\nbuilt from, so a skipped queued push cannot hide a build change. [skip ci]",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cdf178d4df84369ef6d8058954ac3bfd11b1c877"
  },
  {
    "hash": "beae074f03a35f2e99816b62d5db3291c4717c4d",
    "shortHash": "beae074",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T19:06:12+03:00",
    "subject": "Move to Firefox ESR 153.6.0",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/beae074f03a35f2e99816b62d5db3291c4717c4d"
  },
  {
    "hash": "a01bffafa9936a9d58a6ceb100d1079798779dd7",
    "shortHash": "a01bffa",
    "author": "AtaberkCelil",
    "date": "2026-11-06T17:49:59+03:00",
    "subject": "Merge remote-tracking branch 'origin/main'",
    "body": "# Conflicts:\n#",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a01bffafa9936a9d58a6ceb100d1079798779dd7"
  },
  {
    "hash": "69b79814bf99c9be4d59079f80ffdf7e4834436c",
    "shortHash": "69b7981",
    "author": "AtaberkCelil",
    "date": "2026-11-06T17:44:43+03:00",
    "subject": "Fix BookmarkDao.search crashing on the SQLite ESCAPE clause",
    "body": "In a normal Kotlin string the '\\' between quotes decodes to an escaped\nquote, so the query reaches SQLite with ESCAPE '' and fails. Escape it\nso the ESCAPE character is a single backslash.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/69b79814bf99c9be4d59079f80ffdf7e4834436c"
  },
  {
    "hash": "9399b2a01dd4445ff2ef7c4537d6a846d231c4a9",
    "shortHash": "9399b2a",
    "author": "AtaberkCelil",
    "date": "2026-11-06T17:44:43+03:00",
    "subject": "hil build: actually skip applying patches on Windows",
    "body": "--skip-apply skipped the apply in hil but omitted -SkipApply from the\ninvoked build-windows.ps1, so the script re-applied the patches anyway.\nPass -SkipApply unconditionally: build() always leaves the engine\nalready patched.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9399b2a01dd4445ff2ef7c4537d6a846d231c4a9"
  },
  {
    "hash": "bbd56cc1d81415b2c4a7ad299fd94c758d8ba8fd",
    "shortHash": "bbd56cc",
    "author": "AtaberkCelil",
    "date": "2026-11-06T17:44:25+03:00",
    "subject": "hil: never delete files outside an overlay when syncing",
    "body": "Overlays can live inside upstream folders (e.g. the updater certificates\nin toolkit/mozapps/update/updater), so mirroring during apply/refresh\ndeleted Firefox's own files in engine/ and broke the build. Go back to\nplain recursive copy.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbd56cc1d81415b2c4a7ad299fd94c758d8ba8fd"
  },
  {
    "hash": "12466f2a1dac6666a90dbc0bc14cd47a552c3b98",
    "shortHash": "12466f2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T16:37:35+03:00",
    "subject": "Do not save a compiler cache from a cancelled build",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/12466f2a1dac6666a90dbc0bc14cd47a552c3b98"
  },
  {
    "hash": "018a7a3dd6814f822e175c75efc41fcfa75ee062",
    "shortHash": "018a7a3",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T14:51:41+03:00",
    "subject": "Keep tag builds from deleting main's compiler cache",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/018a7a3dd6814f822e175c75efc41fcfa75ee062"
  },
  {
    "hash": "132a99bece9e766c26d25d160266f8b233814d3f",
    "shortHash": "132a99b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T12:33:43+03:00",
    "subject": "Release 0.4.0-alpha.2",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/132a99bece9e766c26d25d160266f8b233814d3f"
  },
  {
    "hash": "723f56d6157549ce3b67ad2cae7f87ab42098746",
    "shortHash": "723f56d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T03:04:29+03:00",
    "subject": "Give the Linux smoke tests room for a cold apt cache",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/723f56d6157549ce3b67ad2cae7f87ab42098746"
  },
  {
    "hash": "55c74d87c061d152786792719dd7479adc45b06f",
    "shortHash": "55c74d8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T02:15:28+03:00",
    "subject": "Never fail a build over compiler cache cleanup",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/55c74d87c061d152786792719dd7479adc45b06f"
  },
  {
    "hash": "e6e5dc610d45abd7d459f6df00497499bcfbe089",
    "shortHash": "e6e5dc6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T02:08:17+03:00",
    "subject": "Let the build workflow delete superseded caches",
    "body": "A reusable workflow's permissions block replaces the caller's, so the\ncache cleanup step only had contents: read. Spotted by AtaberkCelil in #37.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e6e5dc610d45abd7d459f6df00497499bcfbe089"
  },
  {
    "hash": "179e2f1586e783ca78c600394d55d8fe5ab3fa42",
    "shortHash": "179e2f1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T01:49:21+03:00",
    "subject": "Cache apt packages in the Linux and Flatpak test jobs too",
    "body": "The Wayland smoke test timed out after 30 minutes spent downloading\npackages from the slow Azure mirror. The install logic moves into\nscripts/ci/apt-install.sh, shared by the build and test jobs.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/179e2f1586e783ca78c600394d55d8fe5ab3fa42"
  },
  {
    "hash": "6361a081e6627da79133343073b2580ea8cf5c14",
    "shortHash": "6361a08",
    "author": "AtaberkCelil",
    "date": "2026-11-06T01:39:53+03:00",
    "subject": "Fix Android runtime bugs",
    "body": "- downloads: expose pre-Android 10 files through FileProvider instead of\n  file:// URIs, which crashed ACTION_VIEW with FileUriExposedException;\n  delete now removes the file or MediaStore entry, not just the row\n- permissions: queue Gecko permission requests instead of overwriting a\n  single callback slot, so concurrent requests (or activity recreation)\n  no longer leave a page waiting forever; pending requests are rejected\n  on destroy\n- live updates: gate in-flight checks on the disabled flag so a download\n  finishing after disable() can no longer resurrect the bundle and cache\n- suggestions: escape LIKE wildcards in history and bookmark search with\n  ESCAPE '\\' so % and _ match literally",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6361a081e6627da79133343073b2580ea8cf5c14"
  },
  {
    "hash": "e738cd98eb79968b210b2a29b69fafabd37c7938",
    "shortHash": "e738cd9",
    "author": "AtaberkCelil",
    "date": "2026-11-06T01:39:49+03:00",
    "subject": "Fix website bugs and leaks",
    "body": "- telemetry.ts: parse the request URL with a constant base; a crafted\n  Host header crashed the handler instead of returning the health JSON\n- telemetry.ts: await the aggregate counter writes before responding;\n  fire-and-forget fetches can be frozen away on serverless and counters\n  silently stop updating\n- releases: filter draft releases out of the GraphQL path so drafts are\n  not served on the public /releases.json, matching the REST fallback\n- DocsPage: section TOC links no longer use bare anchor hashes that the\n  app-wide hash router resolves to the home view, unmounting the docs\n  page mid-click; copy buttons now check clipboard availability\n- formatInline/formatHighlightText: escape HTML before inline markdown\n  formatting so raw content cannot reach dangerouslySetInnerHTML\n- App: fetch releases once with a stale-response guard instead of\n  refetching on every language toggle",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e738cd98eb79968b210b2a29b69fafabd37c7938"
  },
  {
    "hash": "977bca77ebaabcd92d4c034c1c111e43a2c3a54f",
    "shortHash": "977bca7",
    "author": "AtaberkCelil",
    "date": "2026-11-06T01:39:45+03:00",
    "subject": "Fix CI and release asset bugs",
    "body": "- build-target.yml: grant actions:write; the workflow's own permissions\n  block clamps GITHUB_TOKEN, so gh cache delete always failed with 403\n  and killed the job before the package was uploaded\n- release.yml: generate SHA256SUMS after the SBOM step so every released\n  file, including the SBOM itself, gets a checksum entry",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/977bca77ebaabcd92d4c034c1c111e43a2c3a54f"
  },
  {
    "hash": "eddaf98ddcf2bb0bbd353449c62121ca507252b5",
    "shortHash": "eddaf98",
    "author": "AtaberkCelil",
    "date": "2026-11-06T01:39:42+03:00",
    "subject": "Fix build script bugs on Linux, Flatpak and Windows",
    "body": "- build-linux.sh cli step: join CLI args with [@] so multi-argument\n  invocations are not collapsed into one argument\n- build-flatpak.sh: copy icons from changes/browser/branding/hilal\n  instead of the nonexistent branding/ directory, which silently left\n  Flatpak builds without icons\n- build-flatpak.sh / build-appimage.sh: append build_count when the\n  config exists but lacks the key; sed succeeds with no match so the\n  counter could stay 1 forever\n- build-windows.ps1: define Write-Step/Write-Warn/Write-Err before the\n  argument loop; with ErrorActionPreference Stop an unexpected argument\n  previously crashed the script instead of warning",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eddaf98ddcf2bb0bbd353449c62121ca507252b5"
  },
  {
    "hash": "1c271d9a40ecbff20b0ceb15e9b8d8c7feba5ce3",
    "shortHash": "1c271d9",
    "author": "AtaberkCelil",
    "date": "2026-11-06T01:39:37+03:00",
    "subject": "Fix flag handling and reliability bugs in hil",
    "body": "- build: pass faster/binaries/run/package flags independently instead of\n  dropping all but the first on Unix\n- build: only pass -SkipApply to the Windows script when patches were\n  already applied in-process, so --skip-apply no longer builds an\n  unpatched engine\n- apply: make --dry-run actually verify each patch with git apply --check\n- apply: fail when committing an applied patch or overlay fails instead\n  of continuing silently\n- apply/refresh: mirror directory overlays so files deleted from the\n  overlay no longer survive in engine/ and get copied back by refresh\n- refresh: match commits to manifest entries by commit subject instead\n  of trusting positional order only\n- get_patch_files: parse quoted 'diff --git \"a/..\" \"b/..\"' headers so\n  patches with spaces in paths are committed, not left dangling\n- validate/apply/refresh: reject absolute or '..' manifest paths\n- doctor: check rustup for the actually installed msvc target, parse\n  LongPathsEnabled properly and treat failed registry queries as\n  warnings\n- replace path unwraps with anyhow context",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1c271d9a40ecbff20b0ceb15e9b8d8c7feba5ce3"
  },
  {
    "hash": "9fcfb75b9ef66bc630550a51f7d8f8af23893434",
    "shortHash": "9fcfb75",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T01:07:32+03:00",
    "subject": "Speed up CI and keep its compiler cache warm",
    "body": "- Delete superseded sccache entries after a successful build; three\n  ~900 MB caches per run filled the 10 GB limit, and eviction of the\n  newest one makes the next build start cold.\n- Keep the build dependency .debs in the Actions cache; the Azure apt\n  mirror sometimes took 8 minutes for 16 MB.\n- Free runner disk space in the background while the source is fetched.\n- Pushes that only touch tests, packaging, docs or the website retest\n  the newest packages instead of building.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9fcfb75b9ef66bc630550a51f7d8f8af23893434"
  },
  {
    "hash": "ef8e76c3319501f451d3ad208bbc6a2d3cbe04e6",
    "shortHash": "ef8e76c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T00:33:51+03:00",
    "subject": "Keep build secrets and the MAR tool in RUNNER_TEMP",
    "body": "/mnt is not writable by the runner user, so creating the signed update\nfailed on Linux and Windows as soon as HILAL_MAR_SIGNING_KEY was set.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef8e76c3319501f451d3ad208bbc6a2d3cbe04e6"
  },
  {
    "hash": "85b0d1d787b6fd9819d5e30405181a6ed39423ac",
    "shortHash": "85b0d1d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-06T00:11:07+03:00",
    "subject": "Build Turkish into the browser instead of shipping an unsigned langpack",
    "body": "Release builds enforce signed langpacks, so the bundled Turkish XPI never\nloaded. CI now packages with mach package-multi-locale (HILAL_LOCALES,\ndefault tr), setup-locales fetches the firefox-l10n revision pinned for\nthis Firefox version, and the smoke test checks that tr is an available\nlocale. The langpack XPI, its builder and the prefs that tried to allow\nunsigned langpacks are removed.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/85b0d1d787b6fd9819d5e30405181a6ed39423ac"
  },
  {
    "hash": "5c55947d5c2dbd85340f6b17ba7afb5423f1b5ae",
    "shortHash": "5c55947",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-05T23:24:23+03:00",
    "subject": "Use io.github.VastSea0.Hilal as the Linux app ID",
    "body": "The gkdevstudio name is retired and there is no domain, so use the\nGitHub-based ID that Flathub verifies through the GitHub account. Also\nset the AppStream metadata license to CC0-1.0, since appstreamcli\nrejects MPL-2.0 there and that failed the Flatpak CI job.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c55947d5c2dbd85340f6b17ba7afb5423f1b5ae"
  },
  {
    "hash": "7e497d7fa4cf891e59cd414f886b065d00db7406",
    "shortHash": "7e497d7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-05T01:51:41+03:00",
    "subject": "Package distribution/ in every build so policies and uBlock ship",
    "body": "package-manifest.in only packaged distribution/ for Mozilla's own\nbuilds, so no Hilal package (tarball, DMG, zip, installer or Flatpak)\ncarried policies.json or the bundled add-ons: uBlock Origin never\ninstalled and the updater had no Hilal update URL. The CI UI smoke\ncaught it on all four platforms; local runs from the objdir hid it.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e497d7fa4cf891e59cd414f886b065d00db7406"
  },
  {
    "hash": "bbab627dda05734eb7a3b44543fd1fd66ddf065f",
    "shortHash": "bbab627",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-05T01:18:41+03:00",
    "subject": "Start each platform's tests as soon as its own build is done [skip ci]",
    "body": "The build matrix made every test wait for the slowest build (Windows).\nEach target is now its own call of build-target.yml.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbab627dda05734eb7a3b44543fd1fd66ddf065f"
  },
  {
    "hash": "a5a6967d5a9f9908abac9164c842896bbdda57d3",
    "shortHash": "a5a6967",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T22:58:06+03:00",
    "subject": "Let a running CI build finish instead of cancelling it on each push [skip ci]",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5a6967d5a9f9908abac9164c842896bbdda57d3"
  },
  {
    "hash": "5e831366499870943220dd639d0fab561ad98eb1",
    "shortHash": "5e83136",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T22:38:36+03:00",
    "subject": "Keep Android-only changes out of the desktop CI [skip ci]",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5e831366499870943220dd639d0fab561ad98eb1"
  },
  {
    "hash": "ba31e4555eb03e170bf94308d66787f5af4b0b92",
    "shortHash": "ba31e45",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T22:37:56+03:00",
    "subject": "Add signed live updates to the Android app",
    "body": "A signed bundle built from android/ota/ is published on the rolling\nandroid-ota GitHub release and checked by the app at start, on return to\nthe foreground and every six hours. It carries feature flags, start page\nnotices, search engines, bangs and site fixes, which the built-in Hilal\nLive extension registers as content scripts, plus the newest APK release\nso older apps offer the update. The app verifies an ECDSA P-256\nsignature against a compiled-in key and refuses older bundles. Live\nupdates can be turned off in settings.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ba31e4555eb03e170bf94308d66787f5af4b0b92"
  },
  {
    "hash": "c7267b4fef7c69c7d2c04da5f1ea8546af4c5caf",
    "shortHash": "c7267b4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T22:30:27+03:00",
    "subject": "Add workspaces to the Android app",
    "body": "Normal tabs belong to a workspace. The tab overview shows a workspace\nstrip to switch, create and edit them, and a long press on a tab card\nmoves it to another workspace. Like the desktop containers, a workspace\ncan keep its own cookies and logins through a Gecko session context,\nwhich is cleared when the workspace is deleted.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c7267b4fef7c69c7d2c04da5f1ea8546af4c5caf"
  },
  {
    "hash": "210cf3409c82b61bf615127da94edc627e7aa615",
    "shortHash": "210cf34",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:59:54+03:00",
    "subject": "Check bundled add-ons, policies, updates and Safe Browsing in the UI smoke [skip ci]",
    "body": "Runs the release checks against the running browser: uBlock Origin is\nactive, policies load, updates point at Hilal's server (or are off in the\nFlatpak) and whether a Safe Browsing key is built in. The Turkish\nlanguage pack check is reported as a known issue: release builds reject\nthe self-built, unsigned langpack, so the Turkish UI never loads.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/210cf3409c82b61bf615127da94edc627e7aa615"
  },
  {
    "hash": "af5dd8358be8fbc7dd15e7a82510a6d6c45740d4",
    "shortHash": "af5dd83",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:56:29+03:00",
    "subject": "List only installable files in the website download dialog",
    "body": "The dialog showed every release asset, labelling update MARs, checksums\nand the SBOM as Linux tarballs and hil.exe as the Windows installer. Also\nstop promising a universal DMG and .deb packages that are not built.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af5dd8358be8fbc7dd15e7a82510a6d6c45740d4"
  },
  {
    "hash": "2cb16cf8c5ad6ba3f15d295c3dec9845c17f31b4",
    "shortHash": "2cb16cf",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:55:27+03:00",
    "subject": "Make the Flatpak manifest buildable and test it in CI [skip ci]",
    "body": "The manifest expected an archive that was never in git, pointed at icon\npaths that do not exist and replaced Hilal's policies.json, dropping the\nbundled uBlock and langpack policies. It now repackages the tested Linux\nrelease tarball like Zen's Flathub app, merges DisableAppUpdate into the\nexisting policies and lets Flathub's external data checker pick up new\nreleases. CI builds it from the fresh tarball and runs the UI smoke\ninside the sandbox.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cb16cf8c5ad6ba3f15d295c3dec9845c17f31b4"
  },
  {
    "hash": "d72739ac2fe208401dc67b772fea64f13bee371b",
    "shortHash": "d72739a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:53:28+03:00",
    "subject": "Document the zero-cost rule and CI-as-test-lab for agents [skip ci]",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d72739ac2fe208401dc67b772fea64f13bee371b"
  },
  {
    "hash": "882acf72ad07ba2415338508c46b3e5398237822",
    "shortHash": "882acf7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:53:01+03:00",
    "subject": "Share one build ID across platforms, add Rust cross targets, allow release calls",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/882acf72ad07ba2415338508c46b3e5398237822"
  },
  {
    "hash": "471dee2a7cdc04f0f2beb8d47508c4dcfc90281c",
    "shortHash": "471dee2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:53:01+03:00",
    "subject": "Release through the CI pipeline with signed updates for every platform [skip ci]",
    "body": "release.yml now calls ci.yml, so a release is built and UI-tested\nexactly like main and is published only when all platforms pass. It\nthen attaches signed MARs for Linux, macOS and Windows and an update\nmanifest covering all three. MARs carry the Firefox app version, since\nthe updater refuses one lower than the installed version, and the macOS\nMAR is made from the ad-hoc signed bundle on the macOS runner.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/471dee2a7cdc04f0f2beb8d47508c4dcfc90281c"
  },
  {
    "hash": "c6e8546ba39220a8508b9af6a9b1652ce4620bf0",
    "shortHash": "c6e8546",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:47:55+03:00",
    "subject": "Fetch only the pinned Firefox commit in hil setup [skip ci]",
    "body": "A blob-less clone still downloads Firefox's whole commit history and\ntook over 15 minutes per CI job. A depth-1 fetch of the pinned commit is\nall apply and refresh need.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c6e8546ba39220a8508b9af6a9b1652ce4620bf0"
  },
  {
    "hash": "5dd9c3ccf11a583b8f8f5145c03f6e7c897c7314",
    "shortHash": "5dd9c3c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:47:04+03:00",
    "subject": "Build with a Google Safe Browsing key when one is configured [skip ci]",
    "body": "Without a key Firefox's phishing and malware protection does nothing.\nThe key is free for non-commercial use; CI reads it from the\nHILAL_SAFEBROWSING_API_KEY secret and warns when it is missing.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5dd9c3ccf11a583b8f8f5145c03f6e7c897c7314"
  },
  {
    "hash": "3f0b92cf060df68e1e7c70b5cb5fe4516f0a5c6f",
    "shortHash": "3f0b92c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:47:04+03:00",
    "subject": "Turn RLBox library sandboxing back on for shipped builds [skip ci]",
    "body": "It was switched off to save build time. Firefox sandboxes several\nthird-party libraries with it on every desktop platform; keep it off only\nfor HILAL_DEV_BUILD and the offline Flatpak build.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f0b92cf060df68e1e7c70b5cb5fe4516f0a5c6f"
  },
  {
    "hash": "53160b115fcfc5207846822fde07a6e1a7038f14",
    "shortHash": "53160b1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:46:02+03:00",
    "subject": "Make and verify a signed update MAR in every CI build [skip ci]",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53160b115fcfc5207846822fde07a6e1a7038f14"
  },
  {
    "hash": "fe95ac861f648afd48e9da5f1f42bd92443415d8",
    "shortHash": "fe95ac8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:46:02+03:00",
    "subject": "Sign updates with new keys through build-mar [skip ci]",
    "body": "The private keys behind the old updater certificates are gone, so no\nrelease could ever ship a signed update. Replace both certificates with\nnew RSA-4096 ones and sign MARs with Mozilla's build-mar and a PEM key,\nwhich works on Linux for cross-compiled macOS and Windows builds. The\nsigned MAR is verified against the certificate the updater ships with.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fe95ac861f648afd48e9da5f1f42bd92443415d8"
  },
  {
    "hash": "539a6c5ef55a1736dae03db3f01365feb201680f",
    "shortHash": "539a6c5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:38:44+03:00",
    "subject": "Build and UI-test every main push on free GitHub runners",
    "body": "Linux is built natively; macOS and Windows are cross-compiled on Linux\nlike Mozilla and Zen do, with the macOS SDK and Windows sysroot\nbootstrapped from Mozilla's public toolchain index. Each package is then\nlaunched on its own OS (Linux under X11 and Wayland) and checked through\nMarionette with a dependency-free script that also takes screenshots.\nPackages that pass are published as the rolling nightly pre-release.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/539a6c5ef55a1736dae03db3f01365feb201680f"
  },
  {
    "hash": "279b8b6b04cfaa3817d1e0773a063b27c2327f17",
    "shortHash": "279b8b6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-04T21:31:47+03:00",
    "subject": "Show the window buttons on Windows and Linux",
    "body": "The shell hid the titlebar button box everywhere except macOS. Keep the\ntraffic light sizing macOS-only, put the caption buttons at the end of\nthe top row (start when GTK places them on the left), and let upstream\nrules hide them when the system draws the titlebar.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/279b8b6b04cfaa3817d1e0773a063b27c2327f17"
  },
  {
    "hash": "80f3709086808338f669d114d87cdaa0d500b5c5",
    "shortHash": "80f3709",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-02T21:43:53+03:00",
    "subject": "Give the macOS release build the real rustc and cargo instead of rustup proxies",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/80f3709086808338f669d114d87cdaa0d500b5c5"
  },
  {
    "hash": "fd4217b9888ff57efb52cfce16b6e2e64977f767",
    "shortHash": "fd4217b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-02T20:47:12+03:00",
    "subject": "Pin Python 3.13 in the macOS release build so toolchain bootstrap works",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fd4217b9888ff57efb52cfce16b6e2e64977f767"
  },
  {
    "hash": "d8e67956c0889d5c0e41aeee6125772471f82fdc",
    "shortHash": "d8e6795",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-02T13:17:37+03:00",
    "subject": "Build an ad-hoc signed macOS DMG in CI when Apple signing secrets are missing",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8e67956c0889d5c0e41aeee6125772471f82fdc"
  },
  {
    "hash": "6b8ef221968f33c4a03e430a34401cb2d601fc90",
    "shortHash": "6b8ef22",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-02T00:11:24+03:00",
    "subject": "Name the Windows release assets after Hilal and skip the xpt archive",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b8ef221968f33c4a03e430a34401cb2d601fc90"
  },
  {
    "hash": "a235697b8da52fc939a29da0ef30fc316213ccfb",
    "shortHash": "a235697",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T20:12:52+03:00",
    "subject": "Bootstrap Mozilla's toolchains in CI release builds",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a235697b8da52fc939a29da0ef30fc316213ccfb"
  },
  {
    "hash": "71caba5cb7415aac0dae8ef58089fdcc9afbb2b5",
    "shortHash": "71caba5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T19:59:14+03:00",
    "subject": "Install cbindgen in the release builds",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/71caba5cb7415aac0dae8ef58089fdcc9afbb2b5"
  },
  {
    "hash": "cf5f0006013d3e1b78db2075c17333f5915fbbd9",
    "shortHash": "cf5f000",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T19:47:34+03:00",
    "subject": "Use current desktop screenshots in the Flatpak metainfo",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cf5f0006013d3e1b78db2075c17333f5915fbbd9"
  },
  {
    "hash": "76f5f33add45639bf032f367ff3c577cc365703e",
    "shortHash": "76f5f33",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T19:46:21+03:00",
    "subject": "Release v0.4.0-alpha.1",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/76f5f33add45639bf032f367ff3c577cc365703e"
  },
  {
    "hash": "6c936e145b58bfaf93524ee8d1243a240f460b44",
    "shortHash": "6c936e1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T19:46:21+03:00",
    "subject": "Ignore the local Vercel link and env files",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6c936e145b58bfaf93524ee8d1243a240f460b44"
  },
  {
    "hash": "eef8f4e00de976f84fedf29df0e9d1c92b538bfb",
    "shortHash": "eef8f4e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T17:40:02+03:00",
    "subject": "Add the launch film to the website's home page",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eef8f4e00de976f84fedf29df0e9d1c92b538bfb"
  },
  {
    "hash": "e4a7299904168c49ce2ab1c69e7362fe579e71dd",
    "shortHash": "e4a7299",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:58:45+03:00",
    "subject": "Fix the website description and stop loading the icon font twice",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e4a7299904168c49ce2ab1c69e7362fe579e71dd"
  },
  {
    "hash": "b603a3421790398d9ca3a99837c884586f8b5391",
    "shortHash": "b603a34",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:58:45+03:00",
    "subject": "Load the website's changelog, docs and privacy pages on demand",
    "body": "The commit history was part of the first download for every visitor.\nContributors now come from a small file of their own, and the other pages\nload when opened, cutting the main bundle from 729 KB to 444 KB.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b603a3421790398d9ca3a99837c884586f8b5391"
  },
  {
    "hash": "6f8cd6bf27806152fa07123be6b1e998e21df08e",
    "shortHash": "6f8cd6b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:58:45+03:00",
    "subject": "List every release on the website and pick a real download for each system",
    "body": "GitHub's REST release list leaves out releases made by the build workflow,\nso the site only saw five releases. The server now lists releases through\nGraphQL, the page loads them from /api/releases, each system gets the\nnewest release with a file for it, the hil tool is never offered as the\nbrowser, and the made-up fallback release with dead links is gone.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f8cd6bf27806152fa07123be6b1e998e21df08e"
  },
  {
    "hash": "f2377106c31fc93d1e6022053b36b5ad33067e78",
    "shortHash": "f237710",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:48:33+03:00",
    "subject": "Drop the unused react-icons package from the website",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f2377106c31fc93d1e6022053b36b5ad33067e78"
  },
  {
    "hash": "411da42de86596c32488066e0bf6ddfef58d0d92",
    "shortHash": "411da42",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:48:33+03:00",
    "subject": "List the open source projects Hilal uses and their licenses",
    "body": "Add THIRD_PARTY_NOTICES.md with what each project is used for, how it\nis included and its license, a README section, and a Hilal Browser\nComponents section in about:license with the MIT texts the bundled\nBeer CSS and M3E files require.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/411da42de86596c32488066e0bf6ddfef58d0d92"
  },
  {
    "hash": "d38fbb77e50d10b6decd0b083fae76080f0457a5",
    "shortHash": "d38fbb7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:43:26+03:00",
    "subject": "Rebuild the Turkish language pack with the new Boost editor strings",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d38fbb77e50d10b6decd0b083fae76080f0457a5"
  },
  {
    "hash": "5c49a1c30741399229bd9550c2f0af4b3d1c021b",
    "shortHash": "5c49a1c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:43:03+03:00",
    "subject": "Redesign the Boost editor in Material 3 Expressive",
    "body": "Replace Zen's layout with Hilal's own: a color wheel, a connected button\ngroup for invert, theme and adjust, inline sliders, font chips, a size\nstepper, a case segmented button and connected tiles for Zap, Focus and\nCustom CSS.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c49a1c30741399229bd9550c2f0af4b3d1c021b"
  },
  {
    "hash": "3e12f40ebec6561e47081eb12fcf95302311df84",
    "shortHash": "3e12f40",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:30:09+03:00",
    "subject": "Document how Boosts are built and how to enable sharing",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3e12f40ebec6561e47081eb12fcf95302311df84"
  },
  {
    "hash": "0e07e2e81eb4f1fe4db181b4fb737e899230f906",
    "shortHash": "0e07e2e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:29:00+03:00",
    "subject": "Keep the Boost editor's font card visible in dark mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0e07e2e81eb4f1fe4db181b4fb737e899230f906"
  },
  {
    "hash": "42c8ad269b3d92d40eec081da0fe182217fd53d0",
    "shortHash": "42c8ad2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:25:36+03:00",
    "subject": "Note the return of Boosts and compact mode in the changelog",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42c8ad269b3d92d40eec081da0fe182217fd53d0"
  },
  {
    "hash": "1d9c5a5d464d396f4296467f1f98df7cd5060ccd",
    "shortHash": "1d9c5a5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:25:10+03:00",
    "subject": "Rebuild the Turkish language pack with the Boosts strings",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d9c5a5d464d396f4296467f1f98df7cd5060ccd"
  },
  {
    "hash": "ad33f065a13fabfd069ba5a9fef661d1da27224e",
    "shortHash": "ad33f06",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:19:05+03:00",
    "subject": "Keep en-US out of the custom locale list",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ad33f065a13fabfd069ba5a9fef661d1da27224e"
  },
  {
    "hash": "64a18d422507addd48ab75cf34c8caa32b86fce3",
    "shortHash": "64a18d4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:18:27+03:00",
    "subject": "Add night-only Boosts that apply only while Hilal is dark",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64a18d422507addd48ab75cf34c8caa32b86fce3"
  },
  {
    "hash": "541ea6456e787fdbaabcb9792da0a2fc77c1fbcf",
    "shortHash": "541ea64",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:16:04+03:00",
    "subject": "Give the Boost share and receive dialogs the shell's colors and buttons",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/541ea6456e787fdbaabcb9792da0a2fc77c1fbcf"
  },
  {
    "hash": "ed14e7d6408e508515642902770a02f92a8efdad",
    "shortHash": "ed14e7d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:13:49+03:00",
    "subject": "Show the Zap bar as a floating Material toolbar",
    "body": "The browser window never defined the bar's element, so it rendered as an\nempty box; load its module on demand. Also put the code editor's back\narrow before its label.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed14e7d6408e508515642902770a02f92a8efdad"
  },
  {
    "hash": "a54b2bddda0ad5634365dcc8989f1a084543d410",
    "shortHash": "a54b2bd",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:09:55+03:00",
    "subject": "Theme the Boosts editor and dialogs with the shell's Material colors",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a54b2bddda0ad5634365dcc8989f1a084543d410"
  },
  {
    "hash": "b143ec02d7fb2ae1fecdeafaee28a1a6e88f0b27",
    "shortHash": "b143ec0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:06:21+03:00",
    "subject": "Add a Boost button and menu to the address bar",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b143ec02d7fb2ae1fecdeafaee28a1a6e88f0b27"
  },
  {
    "hash": "76e1ca9cbbc10e0bde6c9e8e32bd7837937af760",
    "shortHash": "76e1ca9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T16:06:21+03:00",
    "subject": "Port Zen's Boosts with its color backend",
    "body": "Per-site colors, fonts, text size and case, Zap, Focus, custom CSS and\nsharing, adapted from Zen Browser's MPL-2.0 Boosts for ESR 153.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/76e1ca9cbbc10e0bde6c9e8e32bd7837937af760"
  },
  {
    "hash": "c1348f870492f97099598369a5f6010f530ac2aa",
    "shortHash": "c1348f8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T15:41:46+03:00",
    "subject": "Host shared Boosts on the website",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1348f870492f97099598369a5f6010f530ac2aa"
  },
  {
    "hash": "aaee9792097809f46470d5e0f02f1df05ccc585d",
    "shortHash": "aaee979",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T02:02:44+03:00",
    "subject": "Show System Language in Hilal's language setting until one is chosen",
    "body": "Without an explicit choice Firefox reports the OS locale as requested,\nfor example en-TR, which the selector added as a raw code. Select the\nSystem Language entry instead, and show the native name for a chosen\nlocale that has no language pack.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aaee9792097809f46470d5e0f02f1df05ccc585d"
  },
  {
    "hash": "811ce38ff15cc89c1beec866e303e759490a135d",
    "shortHash": "811ce38",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T02:02:44+03:00",
    "subject": "Tidy the settings navigation, cards and theme picker",
    "body": "- The navigation buttons were 52px tall with Firefox's own 34px button\n  and accent bar inside, because the styles targeted a ::part the\n  component does not expose. Style the button through the variables\n  moz-page-nav-button reads and give the heading room from the list.\n- Firefox cards padded their host, article and content, so their titles\n  sat far inside the card. Leave the padding to moz-card itself, and\n  give Hilal's cards the same padding so both line up.\n- The icons in Hilal's card headers were never drawn: their svg tags had\n  no namespace, so the XHTML parser made them empty XUL elements that\n  still pushed the titles to the right.\n- Website appearance tiles were sized to their labels; make them equal.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/811ce38ff15cc89c1beec866e303e759490a135d"
  },
  {
    "hash": "b56a0a2dc4427669a242ea6362b4230a4d7086fe",
    "shortHash": "b56a0a2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:52:20+03:00",
    "subject": "Open the release notes and download dialog from the browser's links",
    "body": "Desktop builds point their update details at /releases and their manual\nupdate link at /download, but the site only knew /changelog and showed\nthe home page for both. Treat /releases as the release notes and open\nthe download dialog on /download.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b56a0a2dc4427669a242ea6362b4230a4d7086fe"
  },
  {
    "hash": "9448833f3a3474dba52674c0f2a27b2b29ac98ac",
    "shortHash": "9448833",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:48:16+03:00",
    "subject": "Animate the shell like the Android app",
    "body": "Closed tabs now shrink out of the vertical list and the horizontal strip\ninstead of vanishing, horizontal tabs grow in when opened, the address\nbar suggestions and the workspace, layout and theme menus scale in from\nwhere they open, and tabs and shell buttons tighten their corners and\nshrink a little while pressed. Workspace switches still swap the tab\nlist at once, and everything stays still with reduced motion.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9448833f3a3474dba52674c0f2a27b2b29ac98ac"
  },
  {
    "hash": "320886914c38277ed2f94ddc3ecb7334e08e104d",
    "shortHash": "3208869",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:45:19+03:00",
    "subject": "Bring compact mode back for the Material shell",
    "body": "Compact mode was dropped with the old interface, but its shortcuts\nstayed and did nothing. In the shell it now hides the sidebar, the top\nbar or both; moving the pointer to the left or top edge of the window\nslides them in over the page, and they slide out again when the pointer\nleaves. Both are switches in a new Compact mode card in Hilal's\nsettings and toggle with Cmd/Ctrl+Alt+M and Cmd/Ctrl+Alt+T. The top\nbar setting now uses the same pref name in the shell and in settings.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/320886914c38277ed2f94ddc3ecb7334e08e104d"
  },
  {
    "hash": "2c188127ff3bdbaf5a97ae1b4cd2bf3d806a0093",
    "shortHash": "2c18812",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:45:19+03:00",
    "subject": "Run each Hilal keyboard shortcut once per key press",
    "body": "The shortcut manager's init ran twice, so its command listener was\nadded twice and every Hilal shortcut fired two times: toggles such as\nCmd/Ctrl+Alt+E ended where they started and the next and previous\nworkspace shortcuts skipped a workspace. Initialize only once.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c188127ff3bdbaf5a97ae1b4cd2bf3d806a0093"
  },
  {
    "hash": "a8b5b75f7a86d8eb7a52047e193a80862686d2f9",
    "shortHash": "a8b5b75",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:39:10+03:00",
    "subject": "Flatten the settings page cards and drop Firefox-only extras",
    "body": "Each setting row inside a card was drawn as its own bordered box, and\nnested options added another box inside it, so cards held three or four\nlayers of borders. Show the rows as plain lines with dividers, like the\nHilal panes, unbox Firefox's cards when they sit inside a Hilal card,\nand stop setting-group from adding extra space between cards.\n\nAlso hide Mozilla's \"Same settings, new look!\" redesign banner and drop\nthe Firefox mascot from the default browser prompt.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a8b5b75f7a86d8eb7a52047e193a80862686d2f9"
  },
  {
    "hash": "75f26e535e07e4af5139fd8e59b847a21588b109",
    "shortHash": "75f26e5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:27:44+03:00",
    "subject": "Make custom keyboard shortcuts for Firefox commands take effect",
    "body": "Firefox's own key elements take their key and modifiers from Fluent, and\nthe shortcut manager re-inserts the keyset after applying overrides, so\nFluent translated them again and put the default keys back. Overrides\nonly ever worked for Hilal's own untranslated keys. Hold the\ndata-l10n-id aside while a key is overridden and restore it on reset.\n\nThe shell also caught Cmd/Ctrl+T and Cmd/Ctrl+L itself, so those kept\nworking after being reassigned. Firefox's commands already reach the\nshell's address bar through the redirected gURLBar.focus and select,\nso drop that handler.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/75f26e535e07e4af5139fd8e59b847a21588b109"
  },
  {
    "hash": "7ca3fb5f6b53d9b34efa2dc8e7ffe26e40ec9e79",
    "shortHash": "7ca3fb5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:22:52+03:00",
    "subject": "Lay out the shell's dropdown menus as vertical lists",
    "body": "The workspace, layout and theme menus are opened with an inline\ndisplay: flex, so their items ran in a row: in horizontal tab mode the\nworkspace menu showed the workspaces side by side with a vertical\nseparator and a wrapped \"New Workspace\". Give the menus a column\nlayout, their own surface and item styles, and localize the new\nworkspace entry.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7ca3fb5f6b53d9b34efa2dc8e7ffe26e40ec9e79"
  },
  {
    "hash": "5b067dc053bcf812b1f16d284b688ee1a2fea1f0",
    "shortHash": "5b067dc",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:22:52+03:00",
    "subject": "Size the shell from Beer's 16px root again",
    "body": "Beer CSS measures everything in rem and expects a 16px root. Its html\nrule used to give browser chrome that root; since scoping Beer to the\nshell, chrome kept its 11px root and every rem-based size in the shell\nshrank by 11/16, which made the suggestion details 8px tall and\nsqueezed the address bar. Resolve Beer's rem values to pixels when\ngenerating hilal-beer.css instead of changing Firefox's own root size.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5b067dc053bcf812b1f16d284b688ee1a2fea1f0"
  },
  {
    "hash": "ed5d300df8bd36547b3b362c7a29853c0a5a55d3",
    "shortHash": "ed5d300",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:17:34+03:00",
    "subject": "Stop clipping toolbar icons and drawing square hovers in the shell",
    "body": "Firefox pads the icon box of toolbar buttons, which pushed the 18px icons\noutside the shell's 32px buttons, and paints its own hover background\nand focus ring on that box. The buttons also kept appearance: auto, so\nmacOS drew its square toolbar bezel on hover. Reset both so the round\nbutton is the only hover and focus indicator.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed5d300df8bd36547b3b362c7a29853c0a5a55d3"
  },
  {
    "hash": "b48029db939f12aa546befafd2ed829a73d52113",
    "shortHash": "b48029d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:11:17+03:00",
    "subject": "Join the segments of settings' segmented buttons",
    "body": "The settings stylesheet padded each m3e-button-segment host, and since\nthe segment draws its outline inside its shadow root, the padding\nshowed up as gaps between the segments.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b48029db939f12aa546befafd2ed829a73d52113"
  },
  {
    "hash": "6b5a8208fb8a74f2c5688dd905b52097cf29bb09",
    "shortHash": "6b5a820",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T01:10:14+03:00",
    "subject": "Make the About dialog describe Hilal and link to working pages",
    "body": "The dialog listed \"Mozilla Firefox Official Build\" and\n\"mozilla-official - 1.0\" from Mozilla's distribution.ini, which the\nuBlock patch shipped unconditionally, plus a \"hilal - 1\" line from\nunused distribution prefs. Its text and donation, terms and privacy\nlinks were Mozilla's or pointed at the repository.\n\nStop shipping distribution.ini, drop the distribution prefs, describe\nHilal in its own words with links to the contributors, contribution\nguide, issue tracker, source code and privacy policy, and add Turkish\ntranslations. Also keep the wordmark's words together, shorten the\nversion line so it fits next to \"What's new\", and match the macOS\ntitle bar to the dark dialog.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b5a8208fb8a74f2c5688dd905b52097cf29bb09"
  },
  {
    "hash": "2d7c88fb429fa1ee506830af7a172ca87843a741",
    "shortHash": "2d7c88f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:48:39+03:00",
    "subject": "Show current desktop and Android screenshots in the README",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d7c88fb429fa1ee506830af7a172ca87843a741"
  },
  {
    "hash": "f22fa35ab9fb74bd4d0a958d921b1d9f2e769ad0",
    "shortHash": "f22fa35",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:48:14+03:00",
    "subject": "Present the website's screenshots in frames that follow the site theme",
    "body": "Every feature tab now has its own screenshot (layout, workspaces,\nprivacy, search shortcuts, add-ons) instead of two images repeated, in\nlight and dark versions that follow the site theme. Desktop shots sit\nin a window frame and Android shots in a phone frame. The hero pairs\nthe new tab page with the Android start page, and the Android section\nlets visitors pick a feature to see its screen.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f22fa35ab9fb74bd4d0a958d921b1d9f2e769ad0"
  },
  {
    "hash": "9c805eb1dfa027af4d4b192a5fa150590f1b049f",
    "shortHash": "9c805eb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:31:00+03:00",
    "subject": "Cover the settings page padding behind the sticky search field",
    "body": ".main-content has 24px of top padding, which a sticky top: 0 leaves\nopen, so settings scrolled past the search field stayed visible above\nit.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c805eb1dfa027af4d4b192a5fa150590f1b049f"
  },
  {
    "hash": "cbde70348bd284ca06ab2cefabe5bcf040f98b59",
    "shortHash": "cbde703",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:19:57+03:00",
    "subject": "Stop clipping the address bar suggestions in the shell",
    "body": "Scoping Beer CSS turned its body rule into a rule on every .beer root,\nso the shell header got overflow-x: hidden and cut off the suggestion\ndropdown that hangs below it. Carry over only the inherited text styles\nfrom Beer's html and body rules.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cbde70348bd284ca06ab2cefabe5bcf040f98b59"
  },
  {
    "hash": "9ac559f31493051e46119812f44c11a77c9dfb00",
    "shortHash": "9ac559f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:11:44+03:00",
    "subject": "Show current desktop and Android 2.0 screenshots on the website",
    "body": "Replace the pre-ESR desktop images, which showed compact mode and the\nold new tab page, with screenshots of the current shell, and add an\nAndroid section with screenshots of the 2.0 app.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9ac559f31493051e46119812f44c11a77c9dfb00"
  },
  {
    "hash": "573b281f2f696e29579563bae2c5685f2371e7b9",
    "shortHash": "573b281",
    "author": "Egehan KAHRAMAN",
    "date": "2026-11-01T00:10:13+03:00",
    "subject": "Redesign the new tab page and connect it to its window through an actor",
    "body": "The page sent search, navigation and theme requests over a\nBroadcastChannel that never reaches browser chrome from the content\nprocess, so searches went to a hardcoded DuckDuckGo, about: links did\nnothing and the page never followed the window's accent color. A\nHilalNewTab actor now carries those requests: searches go through the\nshell like the address bar (bangs, fixup, default engine), and the\ntheme updates live when the accent changes.\n\nThe new layout has a large clock and date card, a search field,\nshortcut tiles and quick links. Shortcut icons come from the large\nsite icons Firefox ships for its own new tab page or from the favicon\ncache, so the page no longer fetches favicons from the sites.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/573b281f2f696e29579563bae2c5685f2371e7b9"
  },
  {
    "hash": "8a01e9442e909b56d8365b5264137b5a5fe4424d",
    "shortHash": "8a01e94",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:47:55+03:00",
    "subject": "Keep Beer CSS from restyling Firefox's own menus and panels",
    "body": "Beer CSS was imported into browser.xhtml as is, so its page-level rules\n(html and body fonts, label font-size, a universal selector) also hit\nthe app menu and other panels: menu item labels shrank to zero height\nand disappeared. Generate hilal-beer.css, which wraps Beer in\n@scope (.beer) so only the shell's elements get it, and load that\ninstead.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8a01e9442e909b56d8365b5264137b5a5fe4424d"
  },
  {
    "hash": "796394c9d0af9f49a94c3b3eeac31ffc54496e16",
    "shortHash": "796394c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:37:48+03:00",
    "subject": "Drop an unused option and a redundant default from the macOS build script",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/796394c9d0af9f49a94c3b3eeac31ffc54496e16"
  },
  {
    "hash": "6f448ed0efecd37603ad02970d3c911936605cc9",
    "shortHash": "6f448ed",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:36:12+03:00",
    "subject": "Record the ESR move and shell changes in the changelog",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f448ed0efecd37603ad02970d3c911936605cc9"
  },
  {
    "hash": "ea9a57a9baefc26e4390915206b7745cae8c42ce",
    "shortHash": "ea9a57a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:35:58+03:00",
    "subject": "Rewrite the website's Android and upstream sync docs from the real code",
    "body": "The Android section described files, settings and a privacy model that\nthe app never had. Base it on docs/MOBILE.md instead, and describe\nmoving to the next ESR point release for upstream syncs.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea9a57a9baefc26e4390915206b7745cae8c42ce"
  },
  {
    "hash": "1ef7c980351df3660d835e2b9aa700765a2696fc",
    "shortHash": "1ef7c98",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:34:24+03:00",
    "subject": "Add contributing and security guides and describe the Android app in the README",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1ef7c980351df3660d835e2b9aa700765a2696fc"
  },
  {
    "hash": "4ff15586a0a979e5b22f997884ed1399302095b7",
    "shortHash": "4ff1558",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:33:45+03:00",
    "subject": "Remove the unused Fenix build path and update ESR version examples",
    "body": "The Android app lives in android/ and is built with Gradle against\nGeckoView from Maven, as docs/MOBILE.md describes. The old scripts and\nmozconfigs for building Fenix from engine/ were no longer used.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ff15586a0a979e5b22f997884ed1399302095b7"
  },
  {
    "hash": "a2d05ef4ffdb3d60e08813326ad8b0742b967a23",
    "shortHash": "a2d05ef",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:33:06+03:00",
    "subject": "Make the privacy policy and Play Store texts match what the Android app does",
    "body": "The policy and the Data safety guide claimed that the device model was\ncollected, that no camera, microphone or location permissions were\nrequested, and the store listing claimed zero telemetry. None of that\nmatched the code: the app sends an opt-out daily ping with a random\ninstallation ID, app and Android version, CPU architecture, language and\na few settings, and requests camera, microphone and location for sites.\n\nAlso point store links at the project site instead of a personal one,\ndrop the unused duplicate policy copies, and replace leftover\ninstructions that referred to another AI tool.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a2d05ef4ffdb3d60e08813326ad8b0742b967a23"
  },
  {
    "hash": "863d38951a2d9754d1e8f9df83cac92bb9435ccd",
    "shortHash": "863d389",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:29:53+03:00",
    "subject": "Add an opt-in dev build mode and drop a machine-specific PATH from the macOS build",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/863d38951a2d9754d1e8f9df83cac92bb9435ccd"
  },
  {
    "hash": "bd8fe052dc3791366540bc45e405f0359b14d47a",
    "shortHash": "bd8fe05",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:29:21+03:00",
    "subject": "Remove outdated screenshots of the pre-ESR and compact mode interfaces",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd8fe052dc3791366540bc45e405f0359b14d47a"
  },
  {
    "hash": "90f041f29caac777dab4ae2024d9d4056262de84",
    "shortHash": "90f041f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:29:08+03:00",
    "subject": "Describe the current Material shell on the website instead of removed features",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90f041f29caac777dab4ae2024d9d4056262de84"
  },
  {
    "hash": "3bc7e69f156f36cab6d847ce8d15d16da609fa30",
    "shortHash": "3bc7e69",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-31T20:28:06+03:00",
    "subject": "Drop the AI Studio scaffolding and unused packages from the website",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3bc7e69f156f36cab6d847ce8d15d16da609fa30"
  },
  {
    "hash": "90fe3bec8b2e901c824973d08380d7eda5135b82",
    "shortHash": "90fe3be",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T21:58:14+03:00",
    "subject": "Keep the mach state on the internal disk by default",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90fe3bec8b2e901c824973d08380d7eda5135b82"
  },
  {
    "hash": "20db3f62792e8c64c626ded5f1b7c6830edf0c51",
    "shortHash": "20db3f6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:28:31+03:00",
    "subject": "Keep the minified release APK from Android CI for testing",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/20db3f62792e8c64c626ded5f1b7c6830edf0c51"
  },
  {
    "hash": "bfcde7d06426d2fcd136b41b02b112e0480bc1e6",
    "shortHash": "bfcde7d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:23:19+03:00",
    "subject": "Let R8 ignore java.beans references from GeckoView's SnakeYAML",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bfcde7d06426d2fcd136b41b02b112e0480bc1e6"
  },
  {
    "hash": "8fa36f1f9718cb59664d86f24703f47c1a13d4fe",
    "shortHash": "8fa36f1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:17:51+03:00",
    "subject": "Show typed addresses as addresses, not searches, in the editor",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fa36f1f9718cb59664d86f24703f47c1a13d4fe"
  },
  {
    "hash": "90c6fc084f6c2c63969210ff310863743ffe3535",
    "shortHash": "90c6fc0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:11:59+03:00",
    "subject": "Build the minified release variant on Android CI too",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90c6fc084f6c2c63969210ff310863743ffe3535"
  },
  {
    "hash": "7fc96d508c5d03304ccf418b5f9ea48230ceb934",
    "shortHash": "7fc96d5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:07:20+03:00",
    "subject": "Fix Android compile errors found by CI",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7fc96d508c5d03304ccf418b5f9ea48230ceb934"
  },
  {
    "hash": "951b6c135e08f6bc0e85b5e79f5d468fe7fd0642",
    "shortHash": "951b6c1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:03:55+03:00",
    "subject": "Move GeckoProvider out of the ignored engine/ path",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/951b6c135e08f6bc0e85b5e79f5d468fe7fd0642"
  },
  {
    "hash": "02e89d3b7423ed5c1ee5bc8accb47b5217f3980e",
    "shortHash": "02e89d3",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T04:00:55+03:00",
    "subject": "Build Android with AGP 9.5 and compile SDK 37",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/02e89d3b7423ed5c1ee5bc8accb47b5217f3980e"
  },
  {
    "hash": "7e64b462b31fb9564f25931dd818d71e9466cd6d",
    "shortHash": "7e64b46",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:58:27+03:00",
    "subject": "Use the runner's Android SDK instead of setup-android",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e64b462b31fb9564f25931dd818d71e9466cd6d"
  },
  {
    "hash": "c0244ef8f60b7b0700c09f38db4d7ff3f5c39997",
    "shortHash": "c0244ef",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:57:27+03:00",
    "subject": "Build Android on CI and publish signed releases from android-v tags",
    "body": "Every push touching android/ builds a debug APK. Tags android-vX.Y.Z\nbuild a release APK and AAB signed with the upload key from repository\nsecrets, refuse to publish a debug-signed APK, and attach the APK and\nits SHA-256 to a GitHub release. The old workflow signed each release\nwith the runner's throwaway debug key, so installed apps could not\nupdate.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c0244ef8f60b7b0700c09f38db4d7ff3f5c39997"
  },
  {
    "hash": "aba5db58d60ebbc08bae764a125699fa2d54546f",
    "shortHash": "aba5db5",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:57:27+03:00",
    "subject": "Rewrite the Android app on Material 3 Expressive",
    "body": "The old interface imitated Material 3 Expressive with custom shapes and\nanimations, vibrated on every tap, kept history and bookmarks only in\nmemory, and auto-accepted every add-on permission. Replace it with:\n\n- the real expressive components and MotionScheme from material3 1.5;\n- a bottom address bar whose pill carries all gestures: tap to edit,\n  swipe sideways to switch tabs with the page following the finger,\n  swipe up for the tab overview, long press for quick actions;\n- haptics only when a drag crosses its commit point or on long press;\n- Room-backed history, bookmarks and downloads, and a saved tab session;\n- page dialogs, site permissions, context menus, find in page;\n- add-on permission prompts, with only the bundled uBlock auto-accepted;\n- downloads streamed from Gecko's own response into MediaStore.\n\nSettings keep their SharedPreferences keys, so the search engine and the\ntelemetry choice survive the upgrade. The signing password is no longer\nhardcoded in the build file.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aba5db58d60ebbc08bae764a125699fa2d54546f"
  },
  {
    "hash": "99845221cdb59a9f3a805c6d3bf93f30044c7b71",
    "shortHash": "9984522",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:57:27+03:00",
    "subject": "Keep Android releases out of the desktop updater and offer APKs on Android",
    "body": "Android and desktop releases share the repository, so the newest release\ncould be either. The desktop updater now skips android- and mobile- tags,\nthe download button picks the newest APK release on Android and the\nnewest desktop release elsewhere, and /android/latest.apk redirects to\nthe current APK.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/99845221cdb59a9f3a805c6d3bf93f30044c7b71"
  },
  {
    "hash": "53a5ad8c8f617cb71242c0b24fac03b452fc96c8",
    "shortHash": "53a5ad8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:11:07+03:00",
    "subject": "Keep only Lepton's icon rules and turn them on",
    "body": "Hilal shipped all of Firefox-UI-Fix behind hilal.uifix.enabled, which\nnothing set, so none of its 31k lines ran. Replace it with Lepton's Icons\nsection (menus, context menus, panels, library) from upstream d800e21,\nenable it with upstream's recommended userChrome.icon.* prefs, and ship\nexactly the SVGs it references: 17 were missing, 58 were unused.\n\nscripts/sync-lepton-icons.sh regenerates the stylesheet and icons from\nupstream's compiled CSS. The Lepton overrides file and its settings\nstrings go away with the rest.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53a5ad8c8f617cb71242c0b24fac03b452fc96c8"
  },
  {
    "hash": "ea967c6b8501137e01d9072c93cdfb9c0ea63df5",
    "shortHash": "ea967c6",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:11:07+03:00",
    "subject": "Remove the Tahoe theme and leftover compact mode styles",
    "body": "The Tahoe glass theme was off by default and its actor was already gone.\nDrop hilal-tahoe.css, its pref, the shell's message to the missing\nHilalTahoe actor, the compact mode and Safari sidebar CSS in sidebar.css\nthat nothing turned on any more, and their settings strings.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea967c6b8501137e01d9072c93cdfb9c0ea63df5"
  },
  {
    "hash": "eade111cc7d7f06fc4f4c3df15a2ad7c1c6e8c56",
    "shortHash": "eade111",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-30T03:10:51+03:00",
    "subject": "Ignore the local intro video project",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eade111cc7d7f06fc4f4c3df15a2ad7c1c6e8c56"
  },
  {
    "hash": "8f71711578da4f6db14e532557eaf4e06591bbc3",
    "shortHash": "8f71711",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:25:02+03:00",
    "subject": "Open the tab context menu at the pointer",
    "body": "The shell opened tabContextMenu anchored below the tab row; Firefox\nopens its context menus at the pointer. Mouse invocations now use\nopenPopupAtScreen with the event's coordinates, and keyboard\ninvocations, which have none, keep the row anchor. On macOS the menu\nis native, so its final position could only be checked through the\ncall arguments, not by measuring the popup.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f71711578da4f6db14e532557eaf4e06591bbc3"
  },
  {
    "hash": "2589c1bac86264ae8007a705cc3b9c608c8d4fa8",
    "shortHash": "2589c1b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:21:39+03:00",
    "subject": "Localize the shell's labels and tooltips",
    "body": "The shell hardcoded its suggestion labels (\"Results\", \"SWITCH TO TAB\",\n\"Search with ...\"), layout menu entries and several tooltips in\nEnglish. Back and reload pointed at Firefox ids that do not exist on\nESR, and the close button used a menu item string that never reaches\nan HTML title. All of these now use Hilal Fluent messages, with Turkish\ntranslations, including the toolbar tooltips that had none. Messages on\nicon buttons carry only attributes so Fluent leaves the icon in place.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2589c1bac86264ae8007a705cc3b9c608c8d4fa8"
  },
  {
    "hash": "ee5fd87fa6ebbb539f08ff46386dd14789edc4f0",
    "shortHash": "ee5fd87",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:17:42+03:00",
    "subject": "Remove dead Boosts hooks from the shell",
    "body": "Boosts is not part of the Material shell build, so gHilalBoosts never\nexists; the theme menu item, page action handler and accent-color branch\nthat referred to it could never run.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee5fd87fa6ebbb539f08ff46386dd14789edc4f0"
  },
  {
    "hash": "c18efb8703ec9ef6f5a4bc1d7065789d73fc312a",
    "shortHash": "c18efb8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:14:43+03:00",
    "subject": "Mark private windows in the shell and keep their address bar empty",
    "body": "The shell's chrome looked identical in private and normal windows; once\na site replaced about:privatebrowsing nothing showed that the window\nwas private. The top bar now carries Firefox's private browsing\nindicator and label. The address bar also showed \"about:privatebrowsing\"\ninstead of staying empty; blank pages are now detected with Firefox's\nisBlankPageURL.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c18efb8703ec9ef6f5a4bc1d7065789d73fc312a"
  },
  {
    "hash": "81f401a13b138f1bb5a4498d469bc198cf389e12",
    "shortHash": "81f401a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:11:47+03:00",
    "subject": "Hide the shell during video and other DOM fullscreen",
    "body": "Firefox hides its toolbars when a page goes fullscreen, but the shell's\ntop bar, sidebar and the padded, rounded content frame stayed, so\nfullscreen video was boxed into 1012x768 of a 1280x830 window. The\nshell is now hidden and the frame removed while inDOMFullscreen is set.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/81f401a13b138f1bb5a4498d469bc198cf389e12"
  },
  {
    "hash": "9aeaab0404bcd963bcab4c7f2ce5ebed86aa043b",
    "shortHash": "9aeaab0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T01:07:15+03:00",
    "subject": "Send urlbar focus to the shell and fix pinned extension sync on ESR",
    "body": "Firefox focuses its own urlbar for new windows, new tabs and commands\nsuch as File > Open Location, but that urlbar sits in the hidden\ntoolbar, so the focus was lost and typed text went nowhere. Those calls\nnow focus the shell's address bar, and the initial focus decision for\na new window is repeated once the shell exists.\n\nPinned extension buttons were never moved into the shell because\nCustomizableUI.getWidgetNode is not public on ESR; the exception also\naborted the rest of the sync. The public getWidget().forWindow() API is\nused instead.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9aeaab0404bcd963bcab4c7f2ce5ebed86aa043b"
  },
  {
    "hash": "d4f84d9d22640989c0b58790062d68e7f743b312",
    "shortHash": "d4f84d9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T00:58:11+03:00",
    "subject": "Leave tab and reload shortcuts to Firefox's own commands",
    "body": "The shell handled Accel+T/W/R itself by key letter only, so\nAccel+Shift+T opened a blank tab instead of reopening the closed one,\nAccel+Shift+W closed a tab instead of the window, Accel+Shift+R did a\nnormal reload, and closing skipped Firefox's multi-tab warning and\nlast-tab handling. Only shortcuts that would otherwise focus the\nhidden native urlbar are taken over now: Accel+L, Alt+D on Windows and\nLinux, and Accel+T so the new tab focuses the shell's address bar.\n\nAddresses sent from the Hilal new tab page now go through the same\nnavigation path as the address bar instead of a system-principal load.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d4f84d9d22640989c0b58790062d68e7f743b312"
  },
  {
    "hash": "12d92185635e84c5f732c33015ac6df2f73c26c3",
    "shortHash": "12d9218",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T00:54:47+03:00",
    "subject": "Show the downloads button and main menu in the shell toolbar",
    "body": "The shell hid Firefox's toolbar without carrying over the main menu\nbutton, so on Windows and Linux, which have no menu bar by default,\nprint, find, history, add-ons and new private window were unreachable\nfrom the UI. Downloads also gave no feedback because the downloads\nbutton lived in the hidden toolbar. Both native buttons now sit at the\nend of the shell's top bar, so their panels anchor there and the\ndownloads button keeps Firefox's show-when-needed behaviour.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/12d92185635e84c5f732c33015ac6df2f73c26c3"
  },
  {
    "hash": "5c32eb4955b20b59a4ede2c8bb34ece106837c90",
    "shortHash": "5c32eb4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T00:51:28+03:00",
    "subject": "Anchor site info and permission prompts to the shell's address bar",
    "body": "The shell hides Firefox's urlbar, so every doorhanger (location, camera,\npassword saving, add-on installs) lost its anchor and opened at the\nwindow's top-left corner. PopupNotifications now falls back to the\nshell's security icon when Firefox's own fallbacks are hidden.\n\nThat icon could not be clicked, leaving no way to see a site's\ncertificate or permissions; it now opens the identity panel and is\nreachable by keyboard. It also showed a lock for any https URL; it now\nfollows Firefox's identity state, so mixed content, certificate errors\nand overrides are not presented as secure.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c32eb4955b20b59a4ede2c8bb34ece106837c90"
  },
  {
    "hash": "718f2e01f1379fbf0814844abb0bd60b0ed9ae7a",
    "shortHash": "718f2e0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-21T00:45:21+03:00",
    "subject": "Make the shell address bar follow Firefox's loading and privacy rules",
    "body": "The shell's own address bar loaded every typed address with the system\nprincipal through gBrowser.loadURI, guessed addresses with a\n\"has a dot and no space\" rule (so localhost:8000 became a search and\nfile.txt became https://file.txt) and fell back to Google when no\nengine was found. It now resolves input with Services.uriFixup, loads\nthrough openTrustedLinkIn like the address bar, and refuses typed\njavascript: URLs.\n\nLive search suggestions were fetched on every keystroke regardless of\nbrowser.search.suggest.enabled, which Hilal's privacy levels turn off,\nand in private windows, with a hardcoded Google endpoint as fallback.\nThey now honour those prefs and the private-window rule.\n\nFocusing an empty address bar no longer opens a list of open tabs, and\nthe current tab is not offered as a \"switch to tab\" result.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/718f2e01f1379fbf0814844abb0bd60b0ed9ae7a"
  },
  {
    "hash": "7b9325fb1e2546e8cc8ba552748a8fbf53b569e5",
    "shortHash": "7b9325f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T23:43:33+03:00",
    "subject": "Rewrite the welcome screen as a short, plain setup flow",
    "body": "The previous screen stacked badges, glows, pills and a summary card over\nfour crowded steps, shipped a 730 KB stylesheet, and maximized the\nwindow when it closed. It is replaced by an intro and three steps:\ntheme and tab layout, privacy level and search engine, then optional\nstarter workspaces, default browser and import. Accent colors and\npinned sites stay in Settings.\n\nThe privacy descriptions now match what each level sets. Balanced was\ndescribed as enabling fingerprinting resistance, disabling WebGL and\nclearing cookies on close; it does none of these.\n\nThe markup avoids header/main/footer and resets Beer's global button\nstyles, which otherwise turned the overlay into a page grid and drew\na full-window ripple ellipse. Search engines come from SearchService,\nsince Services.search does not exist on ESR. The window buttons are\nstill borrowed for the header and restored on close, and the unused\nwelcome screenshots are dropped from the jar.",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b9325fb1e2546e8cc8ba552748a8fbf53b569e5"
  },
  {
    "hash": "eca090e8894baa199089353b55e1da9209f18b71",
    "shortHash": "eca090e",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T23:25:10+03:00",
    "subject": "Adopt the Material 3 Expressive shell on Firefox ESR 153",
    "body": "Port the shell from feature/material3-expressive-ui onto the ESR base.\nOnly the Material work itself was carried over: the branch's stale\ncopies of upstream files (including 627 lines reverted in updater.cpp),\nthe Mach port IPC hack, the statfs patch and the sandbox/GPU-process\nprefs were left out.\n\nAs on the branch, the shell replaces Boosts, Tahoe, the sidebar\nredesign, compact mode and the Lepton prefs, so their patches and the\nBoosts layout backend are gone.\n\nFixes found while testing the build:\n- Welcome: lost the macOS window buttons and the menubar copy of them\n  when the overlay closed; set sidebar.revamp=true, which would bring\n  back the native sidebar next to the shell's; wrote the tab layout to\n  a pref the shell does not read; showed the old 10-step copy because\n  Fluent strings overrode the 4-step headings; offered Boosts as an\n  accent mode; rendered the GitHub tile invisible.\n- Shell borrowed the #TabsToolbar window buttons that AIWindow anchors\n  on (TypeError at startup); it now takes the #nav-bar copy.\n- Settings: the M3E component bundle was never packaged, so no switch\n  rendered; Material buttons listened for XUL \"command\" events and\n  did nothing; upstream pane stylesheets were dropped; Boosts, compact\n  mode and native sidebar controls were wired to nothing; titles and\n  buttons fell back to hardcoded Turkish; the Bangs form used the\n  removed XUL grid and overflowed.\n\nEvery upstream file is now owned by exactly one patch, so patches no\nlonger depend on each other's context. The applied tree matches the\nbuild that was tested.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eca090e8894baa199089353b55e1da9209f18b71"
  },
  {
    "hash": "ed1022a0c99606bcba5180df80d45f6ade4a8f6a",
    "shortHash": "ed1022a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T21:22:01+03:00",
    "subject": "Support an engine/ symlinked to an external disk on macOS",
    "body": "Ignore engine when it is a symlink, include mozconfigs/base from the\nrepository rather than $topsrcdir/.., and drop the objdir name\nhardcoded to a Darwin 25.5 host so mach picks the default.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed1022a0c99606bcba5180df80d45f6ade4a8f6a"
  },
  {
    "hash": "c567dc487d59c7d2e36f77a5b166332574532f26",
    "shortHash": "c567dc4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T21:22:01+03:00",
    "subject": "hil: move an existing engine to a new pin instead of recloning",
    "body": "setup recloned all of Firefox when upstream.lock changed, and apply\nonly created upstream-base when it was missing, so 'apply --force'\nafter a pin bump reset the tree to the old base. setup now fetches the\nnew commit into the existing checkout (keeping ignored build\ndirectories and refusing to discard local edits), and apply refuses to\nrun when upstream-base does not match the lock.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c567dc487d59c7d2e36f77a5b166332574532f26"
  },
  {
    "hash": "7678eb46e0b0ac32f683338c0f9ada5d2ce40308",
    "shortHash": "7678eb4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:45:04+03:00",
    "subject": "Bring the Material 3 Expressive website redesign to main",
    "body": "Ports the www/ changes from feature/material3-expressive-ui (Beer CSS,\nMaterial Symbols, redesigned download dialog, changelog build fixes for\nshallow clones) on top of main, keeping what main added after the\nbranch diverged: the Android download entries, mobile docs, privacy\npolicy page, telemetry endpoint and the keystore/secret ignore rules.\n\nThe branch copy claimed \"no telemetry\" outright. The Android app sends\nopt-out anonymous statistics, so the hero, privacy story and FAQ now say\nthat only the desktop browser sends no telemetry.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7678eb46e0b0ac32f683338c0f9ada5d2ce40308"
  },
  {
    "hash": "cf72ac0257a0ea453c2f7f03825e55a764da7f38",
    "shortHash": "cf72ac0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:37:41+03:00",
    "subject": "Rebase onto Firefox ESR 153.5.1",
    "body": "Hilal now tracks the Extended Support Release instead of a Nightly\nsnapshot. The patches were written for 153.0a1, the base ESR 153 was\nbranched from, so the rebase was small; ESR receives security and\nstability fixes for a year without feature churn.\n\nConflicts resolved: Hilal version display, the Hilal userContext rules\nin urlbar-searchbar.css, appended prefs in firefox.js, and the Boosts\nfields in nsPresContext.h and SVGImageContext.h, which now coexist with\nthe StyleLinkParameters members added on ESR.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cf72ac0257a0ea453c2f7f03825e55a764da7f38"
  },
  {
    "hash": "277925d47e25e11542bae6b4cf55cab2b3bf263d",
    "shortHash": "277925d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:29:00+03:00",
    "subject": "Strip whitespace-only changes from patches",
    "body": "compact-mode-preferences.patch reindented 337 unrelated lines of\nfirefox.js, and several other patches carried similar noise. These hunks\nconflict with every upstream change nearby. Indentation-sensitive files\n(moz.build, Python, YAML, Fluent, jar manifests) were left untouched.\nIgnoring whitespace, the applied tree is unchanged.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/277925d47e25e11542bae6b4cf55cab2b3bf263d"
  },
  {
    "hash": "a37db220121da00651f1e5f9fff7862f06025be2",
    "shortHash": "a37db22",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:05:08+03:00",
    "subject": "Remove transparent macOS chrome",
    "body": "The patch forced every top-level window non-opaque regardless of the\npref and modified WebRender, nsCocoaWindow and StaticPrefList, which\nmade it a crash source and a rebase burden. macOS now uses the same\nopaque surfaces as the other platforms.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a37db220121da00651f1e5f9fff7862f06025be2"
  },
  {
    "hash": "fe8b4fc3b3cfdecb69d82fd9b87292780820afbb",
    "shortHash": "fe8b4fc",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:01:34+03:00",
    "subject": "Keep only Hilal signing certificates in the updater overlay",
    "body": "The other 55 files were unchanged upstream copies, and the moz.build\nchange is already carried by secure-update-signatures.patch.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fe8b4fc3b3cfdecb69d82fd9b87292780820afbb"
  },
  {
    "hash": "c78fd407d55434a56a99873c76c365151e14cdd6",
    "shortHash": "c78fd40",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:00:17+03:00",
    "subject": "Replace themes/shared snapshot with Hilal-only overlay and a patch",
    "body": "The overlay shipped 455 copies of upstream files, 448 of them unchanged.\nOn any newer base they silently reverted upstream fixes. The 7 files\nHilal actually modifies are now a patch, so upstream changes surface as\nconflicts. The applied tree on 153.0a1 is byte-identical.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c78fd407d55434a56a99873c76c365151e14cdd6"
  },
  {
    "hash": "954bb0d79a8056380c08cbc170883dc65f200712",
    "shortHash": "954bb0d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-10-20T20:00:17+03:00",
    "subject": "Restore upstream pin to 153.0a1, the base the patch stack targets",
    "body": "The pin was moved to 157.0a1 in 565690b, but the rebased patches only\nlanded on the Material 3 Expressive branch, leaving 23 of 31 patches\nfailing to apply on main.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/954bb0d79a8056380c08cbc170883dc65f200712"
  },
  {
    "hash": "bbfc33118f3f78ff0c39498cf7ff6c5040ce71cd",
    "shortHash": "bbfc331",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-21T20:21:19+03:00",
    "subject": "Fix desktop profile initialization by setting MOZ_APP_PROFILE to Hilal",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbfc33118f3f78ff0c39498cf7ff6c5040ce71cd"
  },
  {
    "hash": "9c7432cc0b7d01ecc4a73268e844b35324588374",
    "shortHash": "9c7432c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-20T01:30:55+03:00",
    "subject": "chore(android): bump version to 1.1.0 (versionCode 3)",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c7432cc0b7d01ecc4a73268e844b35324588374"
  },
  {
    "hash": "96b2fbc57de29387663e358bb218b211f186508a",
    "shortHash": "96b2fbc",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-20T00:24:53+03:00",
    "subject": "feat(android): support deep linking and external application intents",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/96b2fbc57de29387663e358bb218b211f186508a"
  },
  {
    "hash": "7c1a098264867c2763fd882c3c85e017f2093a2e",
    "shortHash": "7c1a098",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-20T00:09:12+03:00",
    "subject": "fix(android): resolve content cut-off under docked Omnibox and bottom bar",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c1a098264867c2763fd882c3c85e017f2093a2e"
  },
  {
    "hash": "1f3ca960f82dee0504bf2c2b55e9c11efe207878",
    "shortHash": "1f3ca96",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-20T00:04:27+03:00",
    "subject": "fix(android): resolve share crash in OptionsBottomSheet",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f3ca960f82dee0504bf2c2b55e9c11efe207878"
  },
  {
    "hash": "4cf3d61e80770734687aa88df51a125fda81a907",
    "shortHash": "4cf3d61",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-20T00:01:03+03:00",
    "subject": "fix(android): resolve share crash and streamline Omnibox editing UX",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4cf3d61e80770734687aa88df51a125fda81a907"
  },
  {
    "hash": "a5cbc0d12d08560d2a36420f90340a98771d6bb6",
    "shortHash": "a5cbc0d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-19T23:56:08+03:00",
    "subject": "android: redesign Omnibox with site identity badge, syntax highlighting, smart paste, and action parking",
    "body": "- Site identity chip: display live high-res favicon with HTTPS lock badge\n  on web pages, private incognito badge in private tabs, and search engine\n  badge in edit mode\n- URL syntax highlighting: bold prominent domain with muted path/query\n- Action parking: contextual animated Stop button when loading, Share and\n  Refresh actions when idle\n- Smart clipboard paste: automatically suggest clipboard URL in edit mode\n- onStop hook: wire up GeckoSession.stop() to cancel loading immediately",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5cbc0d12d08560d2a36420f90340a98771d6bb6"
  },
  {
    "hash": "67a352c8f427bdca2557a2e1c70b6d070c573baf",
    "shortHash": "67a352c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-19T23:43:19+03:00",
    "subject": "android: add tab previews, addon icons, download manager notifications, and new tab customization",
    "body": "- Tab previews: capture GeckoView pixels as scaled bitmap thumbnails on page\n  finish and tray open; display in TabsTray with live website favicons\n- Addon management: display official AMO icons for featured and installed\n  extensions; add progress spinner and toast/haptic feedback on install\n- Download manager: implement onExternalResponse with Android DownloadManager,\n  providing native download tray notifications and progress tracking\n- New tab customization: replace letter placeholders with high-res domain\n  favicons; add wallpaper theme palette selector with smooth gradients",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67a352c8f427bdca2557a2e1c70b6d070c573baf"
  },
  {
    "hash": "70fbe927f4c6c84f00e61dacfcbf108f1b2d78ec",
    "shortHash": "70fbe92",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-19T23:05:10+03:00",
    "subject": "android: replace fake animations with genuine spring physics",
    "body": "- BouncyModifier: Animatable spring loop replaces animateFloatAsState,\n  press/release use separate tuned springs (dampingRatio 0.52 / MediumBouncy)\n- BrowserBottomBar: per-button Animatable weights, pressed expands, siblings\n  compress, all spring back concurrently; removes delay(220) hack\n- TabsTray: tab card tilt/scale driven by animateFloatAsState spring instead\n  of hardcoded 0.98/1.02; animateItem() on LazyVerticalGrid for enter/exit\n- MainActivity: TabsTray wrapped in AnimatedVisibility with slideInVertically\n  spring + fadeIn; bar hide uses EaseInQuart tween, bar reveal uses\n  LowBouncy spring (asymmetric)\n- Omnibox: floating pill gets animateContentSize spring, animated border\n  color and elevation on focus",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/70fbe927f4c6c84f00e61dacfcbf108f1b2d78ec"
  },
  {
    "hash": "84a558143f3c44fdcd20519d9a0767e18df64165",
    "shortHash": "84a5581",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-13T12:30:24+03:00",
    "subject": "security: enforce strict TELEMETRY_ADMIN_SECRET without hardcoded fallback",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/84a558143f3c44fdcd20519d9a0767e18df64165"
  },
  {
    "hash": "395b8d02b62ed30f2863026e31824cb9b0244eea",
    "shortHash": "395b8d0",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-13T12:27:12+03:00",
    "subject": "fix(telemetry): restrict telemetry stats behind admin secret key",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/395b8d02b62ed30f2863026e31824cb9b0244eea"
  },
  {
    "hash": "6ebbb0b7fdd42b6bdc08455000701ef0275761c1",
    "shortHash": "6ebbb0b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-13T12:20:14+03:00",
    "subject": "feat: add first run installation tracking, anonymous installation ID, and live stats",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ebbb0b7fdd42b6bdc08455000701ef0275761c1"
  },
  {
    "hash": "29b0d6203848ecf8d5d57bcdfc117eff5c5f1426",
    "shortHash": "29b0d62",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-13T12:09:21+03:00",
    "subject": "feat: add zero-sdk anonymous telemetry endpoint and privacy opt-out toggle",
    "body": "- Add TelemetryManager in Android with pure Kotlin HttpURLConnection and 24h throttling\n- Add user-facing Anonymous Usage Reports toggle in SettingsScreen under Privacy & Security\n- Add /api/telemetry serverless endpoint in Vercel to sanitize Zero-PII and forward to Firestore /hilal-browser collection\n- Add rewrite rule in vercel.json for /api/telemetry",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29b0d6203848ecf8d5d57bcdfc117eff5c5f1426"
  },
  {
    "hash": "5c0f76f0519e29ef17de82d9de6519aef43ae8b9",
    "shortHash": "5c0f76f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-12T21:22:00+03:00",
    "subject": "feat(android): add default ublock origin, add-ons manager, tab vault, and customizable new tab",
    "body": "- Bundle uBlock Origin extension by default and auto-enable on launch\n- Add Firefox WebExtensions management screen with AMO link and custom XPI installer\n- Redesign minimal new tab page with customizable shortcuts grid and workspace badge\n- Implement Candy Browser-style Tab Vault with coverflow depth transforms and spring dismiss\n- Decouple top and bottom toolbar scroll-hide behaviors and fix floating omnibox layout\n- Add custom search engine management with %s query parameter formatting",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c0f76f0519e29ef17de82d9de6519aef43ae8b9"
  },
  {
    "hash": "9c3e3349132b319e059e9e44bd83786dc399ce0a",
    "shortHash": "9c3e334",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-12T21:00:39+03:00",
    "subject": "feat(android): implement tactile haptics and pixelplayer-style bouncy spring motion",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c3e3349132b319e059e9e44bd83786dc399ce0a"
  },
  {
    "hash": "434a74f3ca2e821e9af6d3320bd2fe182e629530",
    "shortHash": "434a74f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-12T20:51:06+03:00",
    "subject": "feat(android): rewrite ui and ux with material 3 expressive design",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/434a74f3ca2e821e9af6d3320bd2fe182e629530"
  },
  {
    "hash": "2c2309390e868d22009c93a243b09aeab9d5a118",
    "shortHash": "2c23093",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T22:53:09+03:00",
    "subject": "refactor(www): restore full docs page layout and integrate mobile architecture subcategory",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c2309390e868d22009c93a243b09aeab9d5a118"
  },
  {
    "hash": "06eece43011c31afa08e43a085428645cd0da154",
    "shortHash": "06eece4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T22:40:03+03:00",
    "subject": "fix(ci): handle shallow clones and missing tags gracefully in changelog builder",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/06eece43011c31afa08e43a085428645cd0da154"
  },
  {
    "hash": "a12776cc6c11d5e8647fe2d46e874a1a7290c05b",
    "shortHash": "a12776c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T22:37:11+03:00",
    "subject": "feat(www): add mobile developer docs, privacy policy, and android release support",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a12776cc6c11d5e8647fe2d46e874a1a7290c05b"
  },
  {
    "hash": "a6ea631c553502a349ca09aa8ca395d76e1e278b",
    "shortHash": "a6ea631",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T22:36:51+03:00",
    "subject": "docs(android): add play store metadata, graphics, and mobile architecture docs",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a6ea631c553502a349ca09aa8ca395d76e1e278b"
  },
  {
    "hash": "accb406e836cb18102319372a5a34c800d0bb09b",
    "shortHash": "accb406",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T20:24:58+03:00",
    "subject": "feat(android): bump compileSdk and targetSdk to 36, increment versionCode to 2",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/accb406e836cb18102319372a5a34c800d0bb09b"
  },
  {
    "hash": "fb16875c8605f79aa211a2e85a42e7a8da7fc188",
    "shortHash": "fb16875",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T19:56:04+03:00",
    "subject": "feat(android): configure release signing with upload keystore and ignore keystores",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb16875c8605f79aa211a2e85a42e7a8da7fc188"
  },
  {
    "hash": "d55a101101e4cbcaab7117cf0922f2334e3402ea",
    "shortHash": "d55a101",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:26:11+03:00",
    "subject": "Merge pull request #36 from VastSea0/feat/android-browser",
    "body": "feat(android): introduce Hilal Browser for Android with GeckoView and M3E",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d55a101101e4cbcaab7117cf0922f2334e3402ea"
  },
  {
    "hash": "5620c6730ab7610fd61e0c8769ce3eea9749c43a",
    "shortHash": "5620c67",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:24:50+03:00",
    "subject": "feat(android): add private browsing mode, Google Play developer link, release workflow, and version 1.0.0",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5620c6730ab7610fd61e0c8769ce3eea9749c43a"
  },
  {
    "hash": "21c895810bcef6d8425e2e40c58f8cbe53823387",
    "shortHash": "21c8958",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:03:31+03:00",
    "subject": "feat(android): add Compose Previews for all screens and components in light and dark modes",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/21c895810bcef6d8425e2e40c58f8cbe53823387"
  },
  {
    "hash": "cecab3cfdce65dcb89fb9f0f5720ce3ce4a7fd14",
    "shortHash": "cecab3c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:00:13+03:00",
    "subject": "feat(android): redesign Settings screen with M3E grouped rows, fullscreen webview, and typography upgrades",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cecab3cfdce65dcb89fb9f0f5720ce3ce4a7fd14"
  },
  {
    "hash": "ed861e9730c15b3a8b104c7c3326f8b544e5cb0d",
    "shortHash": "ed861e9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:00:11+03:00",
    "subject": "feat(android): update TabsTray with workspace emojis, swipe-to-dismiss, and options sheet actions",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed861e9730c15b3a8b104c7c3326f8b544e5cb0d"
  },
  {
    "hash": "f8fc0de63615f81cecd993f111bba960478fff46",
    "shortHash": "f8fc0de",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T08:00:02+03:00",
    "subject": "feat(android): add BangsScreen, HistoryScreen, and BookmarksScreen with swipe actions",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f8fc0de63615f81cecd993f111bba960478fff46"
  },
  {
    "hash": "09f4dc88ff5fa60246acd5d35f93f4808601c6f3",
    "shortHash": "09f4dc8",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T07:59:03+03:00",
    "subject": "feat(android): add models for bookmarks, history, and workspace emoji",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/09f4dc88ff5fa60246acd5d35f93f4808601c6f3"
  },
  {
    "hash": "e8bd28a23f4329f0d317271b13a532e721251e2b",
    "shortHash": "e8bd28a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T07:28:45+03:00",
    "subject": "feat(android): add dark theme toggle, GeckoView content blocking and full localization",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e8bd28a23f4329f0d317271b13a532e721251e2b"
  },
  {
    "hash": "82eaeaf86296f9bfb99d98741aec4974f3c150b1",
    "shortHash": "82eaeaf",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T07:28:40+03:00",
    "subject": "feat(android): implement M3 Expressive morphing loading indicator and genuine shortcut icons",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/82eaeaf86296f9bfb99d98741aec4974f3c150b1"
  },
  {
    "hash": "cb60d505d01ead30c88fbad576e3b50f4990c9e9",
    "shortHash": "cb60d50",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T07:28:34+03:00",
    "subject": "feat(android): add Turkish and English string resources for UI localization",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb60d505d01ead30c88fbad576e3b50f4990c9e9"
  },
  {
    "hash": "2bf0edb71ce2365f8d6a33a11917ab3ba6fb933d",
    "shortHash": "2bf0edb",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-09T07:16:13+03:00",
    "subject": "feat(android): introduce Hilal Browser for Android with GeckoView and M3E",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2bf0edb71ce2365f8d6a33a11917ab3ba6fb933d"
  },
  {
    "hash": "565690bd3672f36035f8a1c2dfd8680f75145014",
    "shortHash": "565690b",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T07:13:23+03:00",
    "subject": "chore: update Firefox upstream version to 157.0a1",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/565690bd3672f36035f8a1c2dfd8680f75145014"
  },
  {
    "hash": "1f1d74fdbef8c7e81a8d313927d62e5f3ba87df8",
    "shortHash": "1f1d74f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T07:12:08+03:00",
    "subject": "remove obsolete project documentation",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f1d74fdbef8c7e81a8d313927d62e5f3ba87df8"
  },
  {
    "hash": "56915631df94bf7e1dc81d51a6f50e8a92a39eaf",
    "shortHash": "5691563",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T07:00:55+03:00",
    "subject": "docs(www): rewrite copy across landing page to be direct, natural, and authentic",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/56915631df94bf7e1dc81d51a6f50e8a92a39eaf"
  },
  {
    "hash": "cbd8f3274531afad949586733cf2ccf9242bcaca",
    "shortHash": "cbd8f32",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:58:08+03:00",
    "subject": "feat(www): fetch and display real repository contributors on landing and changelog pages",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cbd8f3274531afad949586733cf2ccf9242bcaca"
  },
  {
    "hash": "c1af69a30ce04d32c338d97d09b0dfd3ca4ddcd0",
    "shortHash": "c1af69a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:56:18+03:00",
    "subject": "docs(www): emphasize customizable interface over Tahoe theme",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1af69a30ce04d32c338d97d09b0dfd3ca4ddcd0"
  },
  {
    "hash": "6e26f957cad9ad932487cac3fcd382a6ce7dd9a0",
    "shortHash": "6e26f95",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:55:15+03:00",
    "subject": "refactor(www): remove redundant nested card wrappers around screenshots",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6e26f957cad9ad932487cac3fcd382a6ce7dd9a0"
  },
  {
    "hash": "ed4a1390a4129f40c2c0bdb82ab52c674f048121",
    "shortHash": "ed4a139",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:53:40+03:00",
    "subject": "refactor(www): streamline floating navbar and harmonize changelog page styling",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed4a1390a4129f40c2c0bdb82ab52c674f048121"
  },
  {
    "hash": "de4bdb4c4a96e96b4cb9c235e2680bff4c85860f",
    "shortHash": "de4bdb4",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:52:44+03:00",
    "subject": "chore: update changelog data with latest feature commit and increment commit count",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de4bdb4c4a96e96b4cb9c235e2680bff4c85860f"
  },
  {
    "hash": "4611aae44c4ef4a5340e4ed4ab2591d13e16d995",
    "shortHash": "4611aae",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:52:27+03:00",
    "subject": "feat: implement automated changelog generation and display page for web documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4611aae44c4ef4a5340e4ed4ab2591d13e16d995"
  },
  {
    "hash": "b454a46a46e4a871a66c7e33267d80983ba6f15e",
    "shortHash": "b454a46",
    "author": "Egehan KAHRAMAN",
    "date": "2026-09-06T06:42:13+03:00",
    "subject": "Update application update channels and URLs to hilal-browser.vercel.app",
    "body": "Migrate update policy URL, branding download/release endpoints, about dialog links, smoke tests, and documentation from the expired gkdevstudio.org domain to hilal-browser.vercel.app.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b454a46a46e4a871a66c7e33267d80983ba6f15e"
  },
  {
    "hash": "936f28ac9520540e952f13129144aacc956b4ab0",
    "shortHash": "936f28a",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T17:02:00+03:00",
    "subject": "feat(tahoe): restore dual tabstrip for Tahoe Safari mode and mark as experimental",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/936f28ac9520540e952f13129144aacc956b4ab0"
  },
  {
    "hash": "4d3bb801eafb00acb0e4094e022c2fbc65813b1f",
    "shortHash": "4d3bb80",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:55:43+03:00",
    "subject": "chore: update hero chip text and localize key highlights section label",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4d3bb801eafb00acb0e4094e022c2fbc65813b1f"
  },
  {
    "hash": "5c0997298f857ed70631dfff01aa73f3d58bcd57",
    "shortHash": "5c09972",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:55:32+03:00",
    "subject": "fix(ui): hide tab labels in vertical pinned tab grid to display only icons",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c0997298f857ed70631dfff01aa73f3d58bcd57"
  },
  {
    "hash": "48b9aef721ca8634c5bf97458bc588f167ee2917",
    "shortHash": "48b9aef",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:54:47+03:00",
    "subject": "refactor: migrate DownloadModal to Material Design 3 and update copy",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/48b9aef721ca8634c5bf97458bc588f167ee2917"
  },
  {
    "hash": "fc0b74367b8ab17af4eaae9bb210334a9113cbb8",
    "shortHash": "fc0b743",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:53:03+03:00",
    "subject": "refactor: overhaul landing page with modernized UI, optimized asset loading, and expanded feature documentation",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fc0b74367b8ab17af4eaae9bb210334a9113cbb8"
  },
  {
    "hash": "c5bafe95647627369a8506854c5fb45a61d6764d",
    "shortHash": "c5bafe9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:47:06+03:00",
    "subject": "fix(ui): disable horizontal tabs in branding prefs and enforce single-line vertical tabs",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c5bafe95647627369a8506854c5fb45a61d6764d"
  },
  {
    "hash": "e07e4ee13612f5b6d29d813cb9825b021d5f7a09",
    "shortHash": "e07e4ee",
    "author": "Egehan KAHRAMAN",
    "date": "2026-08-30T16:35:04+03:00",
    "subject": "feat: isolate Tahoe Safari shell and restore standard Hilal UI as primary",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e07e4ee13612f5b6d29d813cb9825b021d5f7a09"
  },
  {
    "hash": "fc3bacd6032f1495193e815b09421bf604bb9966",
    "shortHash": "fc3bacd",
    "author": "VastSea0",
    "date": "2026-06-24T16:09:35+03:00",
    "subject": "feat: add build and doctor commands to hil CLI and update Windows build documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fc3bacd6032f1495193e815b09421bf604bb9966"
  },
  {
    "hash": "7a6d266d6cb58875bfb61e8d3d4fae639e3a0108",
    "shortHash": "7a6d266",
    "author": "VastSea0",
    "date": "2026-06-22T16:13:14+03:00",
    "subject": "ci: optimize Windows and Linux build caching and parallelism",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7a6d266d6cb58875bfb61e8d3d4fae639e3a0108"
  },
  {
    "hash": "2b96b8f140b920ebfd1e6fea173908be6d954d2f",
    "shortHash": "2b96b8f",
    "author": "VastSea0",
    "date": "2026-06-21T22:12:52+03:00",
    "subject": "release: bump version to v0.3.0-alpha.6",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b96b8f140b920ebfd1e6fea173908be6d954d2f"
  },
  {
    "hash": "7de60df7b6377cdd4c4f8fe3f5bf8733e6f461e7",
    "shortHash": "7de60df",
    "author": "VastSea0",
    "date": "2026-06-21T17:00:28+03:00",
    "subject": "feat: implement dynamic Tahoe scroll reflection and page background synchronization with zoom-aware updates",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7de60df7b6377cdd4c4f8fe3f5bf8733e6f461e7"
  },
  {
    "hash": "b22bed38ebf1ad24a3d700100b85d5c4b78ff502",
    "shortHash": "b22bed3",
    "author": "VastSea0",
    "date": "2026-06-20T05:56:58+03:00",
    "subject": "update readme",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b22bed38ebf1ad24a3d700100b85d5c4b78ff502"
  },
  {
    "hash": "f87050b9a23d050c08ee16d328f900dc36234ee7",
    "shortHash": "f87050b",
    "author": "VastSea0",
    "date": "2026-06-20T05:53:20+03:00",
    "subject": "Simplify README",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f87050b9a23d050c08ee16d328f900dc36234ee7"
  },
  {
    "hash": "b3d92e0b8b40ac85f44c0c5d7397ea9b698eb478",
    "shortHash": "b3d92e0",
    "author": "VastSea0",
    "date": "2026-06-20T05:51:42+03:00",
    "subject": "fix(ci): stabilize Linux and Windows builds",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b3d92e0b8b40ac85f44c0c5d7397ea9b698eb478"
  },
  {
    "hash": "d4ea95117c3e709bcfb1b73ca55d0f7136062cf2",
    "shortHash": "d4ea951",
    "author": "VastSea0",
    "date": "2026-06-18T00:29:36+03:00",
    "subject": "fix(ci): fix persistent build failures",
    "body": "- Remove engine source cache: 3-4 GB was hitting eviction limits and\n  hil setup would delete it anyway on a commit mismatch; clone is\n  now unconditional and consistent.\n\n- Fix sccache cache key: was using github.run_id (unique per run) so\n  the primary key never matched. New key is scoped to upstream.lock\n  hash so sccache restores across builds at the same Firefox revision.\n  Added v2 prefix to bust stale keys from prior failed runs.\n\n- Enable SCCACHE_GHA_ENABLED on the build step so mach build actually\n  uses the sccache server started in the setup step.\n\n- Extend Linux timeout from 180 to 360 minutes. A cold Firefox build\n  takes 180-300+ minutes; the old limit guaranteed timeouts.\n\n- Add job limit to mozconfigs/linux (-j3). Unconstrained parallelism\n  on 4-core/16 GB runners OOMs during linking.\n\n- Expand Linux disk cleanup to free an additional 5-8 GB (CodeQL,\n  Ruby, PyPy, CUDA, Miniconda, Docker images).",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d4ea95117c3e709bcfb1b73ca55d0f7136062cf2"
  },
  {
    "hash": "4523a3e88eaa60bc577203adc4bf096748614d84",
    "shortHash": "4523a3e",
    "author": "VastSea0",
    "date": "2026-06-16T22:12:27+03:00",
    "subject": "fix(release): resolve build workflow issues and bump version to v0.3.0-alpha.5",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4523a3e88eaa60bc577203adc4bf096748614d84"
  },
  {
    "hash": "24c23d360a7ec25190964f7bc3992a5660701f78",
    "shortHash": "24c23d3",
    "author": "VastSea0",
    "date": "2026-06-16T22:03:58+03:00",
    "subject": "docs: rebrand Huma Browser to Hilal Browser and overhaul README documentation",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/24c23d360a7ec25190964f7bc3992a5660701f78"
  },
  {
    "hash": "614b89a653901250e55034f79e7079b37591f1e6",
    "shortHash": "614b89a",
    "author": "VastSea0",
    "date": "2026-06-16T21:58:38+03:00",
    "subject": "refactor: standardize color picker geometry and update arc rendering to use cubic bezier curves",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/614b89a653901250e55034f79e7079b37591f1e6"
  },
  {
    "hash": "3693bf4b4d6c151994ce2507b82f83077d979c59",
    "shortHash": "3693bf4",
    "author": "VastSea0",
    "date": "2026-06-16T21:57:57+03:00",
    "subject": "feat: implement visual feedback, scroll reflection, and Oklab color blending with refactored Hilal color picker logic",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3693bf4b4d6c151994ce2507b82f83077d979c59"
  },
  {
    "hash": "dc44bc32eb25d8177c5cbe22574f5b6d7b26b2c0",
    "shortHash": "dc44bc3",
    "author": "VastSea0",
    "date": "2026-06-16T21:53:17+03:00",
    "subject": "refactor: implement advanced Oklab-based color blending for Hilal page boosts",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dc44bc32eb25d8177c5cbe22574f5b6d7b26b2c0"
  },
  {
    "hash": "73a76e3c6a8d0f541899b8495d6ffc19bae83698",
    "shortHash": "73a76e3",
    "author": "VastSea0",
    "date": "2026-06-16T03:23:31+03:00",
    "subject": "feat: implement dynamic Tahoe page background boosting based on site accent colors",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73a76e3c6a8d0f541899b8495d6ffc19bae83698"
  },
  {
    "hash": "f65ed7b016bc27758f0828f6670476e9b7956d0b",
    "shortHash": "f65ed7b",
    "author": "VastSea0",
    "date": "2026-06-16T02:58:02+03:00",
    "subject": "style: replace content frame rotation animation with clean scale pulse in site customizer",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f65ed7b016bc27758f0828f6670476e9b7956d0b"
  },
  {
    "hash": "08040ca78754d28e766689ba57bba4fc2a362016",
    "shortHash": "08040ca",
    "author": "VastSea0",
    "date": "2026-06-16T02:51:28+03:00",
    "subject": "style: increase opacity of urlbar dropdown background for improved readability",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/08040ca78754d28e766689ba57bba4fc2a362016"
  },
  {
    "hash": "3fa4dcffad3952f5bc5fa096b29f239c85c26c0a",
    "shortHash": "3fa4dcf",
    "author": "VastSea0",
    "date": "2026-06-16T02:46:09+03:00",
    "subject": "feat: hide workspace name in urlbar by default and tab colored lines globally",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3fa4dcffad3952f5bc5fa096b29f239c85c26c0a"
  },
  {
    "hash": "022cd7931e5310693bc0abf814dca3283d01cd05",
    "shortHash": "022cd79",
    "author": "VastSea0",
    "date": "2026-06-16T02:35:10+03:00",
    "subject": "Bump version to 0.3.0-alpha.4",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/022cd7931e5310693bc0abf814dca3283d01cd05"
  },
  {
    "hash": "a0d31fd6562ca4353bab8ee44bc9bc53b4e24f8d",
    "shortHash": "a0d31fd",
    "author": "Egehan KAHRAMAN",
    "date": "2026-06-16T02:21:39+03:00",
    "subject": "video file",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a0d31fd6562ca4353bab8ee44bc9bc53b4e24f8d"
  },
  {
    "hash": "915dcf624427f116a4a608b9d76e1d4775231320",
    "shortHash": "915dcf6",
    "author": "VastSea0",
    "date": "2026-06-16T02:06:28+03:00",
    "subject": "feat: implement dynamic scroll reflection background and refine Tahoe Safari UI visual styles",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/915dcf624427f116a4a608b9d76e1d4775231320"
  },
  {
    "hash": "ee251ca593659a393d179bf731e8414eb61de3e0",
    "shortHash": "ee251ca",
    "author": "VastSea0",
    "date": "2026-06-15T23:10:48+03:00",
    "subject": "refactor: constrain scroll reflection canvas to tabbox dimensions and simplify draw logic",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee251ca593659a393d179bf731e8414eb61de3e0"
  },
  {
    "hash": "f5c9245fe7a6e66417d9c88a0adc1414ff1f4320",
    "shortHash": "f5c9245",
    "author": "VastSea0",
    "date": "2026-06-15T16:52:58+03:00",
    "subject": "revert: replace WebGL liquid glass with standard CSS frosted-glass for suggestions dropdown",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f5c9245fe7a6e66417d9c88a0adc1414ff1f4320"
  },
  {
    "hash": "fb1158ca4bebf3ce9c54ba02e1c262071c7bc7c4",
    "shortHash": "fb1158c",
    "author": "VastSea0",
    "date": "2026-06-15T15:04:39+03:00",
    "subject": "feat: WebGL-based liquid glass effect for suggestions dropdown",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb1158ca4bebf3ce9c54ba02e1c262071c7bc7c4"
  },
  {
    "hash": "be341e65a5f60b94cc1bfc94596ea2f9d4ed3782",
    "shortHash": "be341e6",
    "author": "VastSea0",
    "date": "2026-06-15T13:35:16+03:00",
    "subject": "style: update mask and transform properties for hilal-tahoe theme overlay",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/be341e65a5f60b94cc1bfc94596ea2f9d4ed3782"
  },
  {
    "hash": "3b4b1cd8bcbee338821ad7bc16bd931d6da0e2a9",
    "shortHash": "3b4b1cd",
    "author": "VastSea0",
    "date": "2026-06-15T13:26:53+03:00",
    "subject": "feat: add support for right-aligned compact sidebar and improve scroll reflection rendering in Tahoe mode",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3b4b1cd8bcbee338821ad7bc16bd931d6da0e2a9"
  },
  {
    "hash": "1f205c2f920c1ee37f9067589db031691e910184",
    "shortHash": "1f205c2",
    "author": "VastSea0",
    "date": "2026-06-15T13:16:49+03:00",
    "subject": "feat: add blur, saturation, and scaling effects to scroll reflection for smoother visual transition",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f205c2f920c1ee37f9067589db031691e910184"
  },
  {
    "hash": "67254ae6a56099a748f451512411b9756d14f999",
    "shortHash": "67254ae",
    "author": "VastSea0",
    "date": "2026-06-15T13:10:07+03:00",
    "subject": "feat: implement scroll reflection for Hilal Tahoe layout using WindowActor and canvas snapshotting",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67254ae6a56099a748f451512411b9756d14f999"
  },
  {
    "hash": "f186575b50042fca021781d328da9a954579cbba",
    "shortHash": "f186575",
    "author": "VastSea0",
    "date": "2026-06-15T10:36:10+03:00",
    "subject": "feat: use tab element as drag feedback image in Tahoe horizontal tabs",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f186575b50042fca021781d328da9a954579cbba"
  },
  {
    "hash": "e5db985080cd03c43a6f7ed9ccaba6b8adfe4c98",
    "shortHash": "e5db985",
    "author": "VastSea0",
    "date": "2026-06-15T02:41:09+03:00",
    "subject": "Fix overlay file patch conflicts in tahoe-safari-shell.patch",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e5db985080cd03c43a6f7ed9ccaba6b8adfe4c98"
  },
  {
    "hash": "e6bbd60312af55db55588a0e70d9baaebd36aafc",
    "shortHash": "e6bbd60",
    "author": "VastSea0",
    "date": "2026-06-15T02:17:30+03:00",
    "subject": "Fix Tahoe address bar suggestions dropdown background selector and overlays",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e6bbd60312af55db55588a0e70d9baaebd36aafc"
  },
  {
    "hash": "d7c4802a3e01ccb5c25f109404756936290c6362",
    "shortHash": "d7c4802",
    "author": "VastSea0",
    "date": "2026-06-15T02:00:36+03:00",
    "subject": "feat: implement liquid glass styling for horizontal tab drag and drop operations",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d7c4802a3e01ccb5c25f109404756936290c6362"
  },
  {
    "hash": "d26a79f520afbdd7f8afc3448dea348a9ab92745",
    "shortHash": "d26a79f",
    "author": "VastSea0",
    "date": "2026-06-15T01:51:36+03:00",
    "subject": "feat: implement drag-and-drop support for safari sidebar tabs with visual feedback",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d26a79f520afbdd7f8afc3448dea348a9ab92745"
  },
  {
    "hash": "b0e7d67b71d77e4ea7eb733dae7c8485b9cc4a6f",
    "shortHash": "b0e7d67",
    "author": "VastSea0",
    "date": "2026-06-15T01:34:58+03:00",
    "subject": "refactor: update hilal-tahoe theme layout for sidebar positioning and tab bar styling",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0e7d67b71d77e4ea7eb733dae7c8485b9cc4a6f"
  },
  {
    "hash": "5488c2845bdccf13d47864940c4ef5a051f7e2e7",
    "shortHash": "5488c28",
    "author": "VastSea0",
    "date": "2026-06-15T01:18:38+03:00",
    "subject": "fix: stretch Tahoe sidebar panel to window bounds",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5488c2845bdccf13d47864940c4ef5a051f7e2e7"
  },
  {
    "hash": "98b43f970b15f37bf7e29cdd06429d44a2d4edd5",
    "shortHash": "98b43f9",
    "author": "VastSea0",
    "date": "2026-06-15T01:07:46+03:00",
    "subject": "fix: measure Tahoe content geometry dynamically",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/98b43f970b15f37bf7e29cdd06429d44a2d4edd5"
  },
  {
    "hash": "be064fe2c61ea44e52929f48743c5de1127c8e4f",
    "shortHash": "be064fe",
    "author": "VastSea0",
    "date": "2026-06-15T00:54:49+03:00",
    "subject": "fix: flatten Tahoe webview frame in sidebar mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/be064fe2c61ea44e52929f48743c5de1127c8e4f"
  },
  {
    "hash": "687034bcdb536e3092f41d91f4d23c9607fa34c4",
    "shortHash": "687034b",
    "author": "VastSea0",
    "date": "2026-06-15T00:39:13+03:00",
    "subject": "fix: constrain Tahoe page bleed to content area",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/687034bcdb536e3092f41d91f4d23c9607fa34c4"
  },
  {
    "hash": "78b9219acb3fa33f1b97eb165657fcd4bb13556d",
    "shortHash": "78b9219",
    "author": "VastSea0",
    "date": "2026-06-15T00:30:05+03:00",
    "subject": "fix: align Tahoe sidebar bleed with webview edge",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b9219acb3fa33f1b97eb165657fcd4bb13556d"
  },
  {
    "hash": "9bed404db35a5dce6425b7bb95e52d2e947cae0f",
    "shortHash": "9bed404",
    "author": "VastSea0",
    "date": "2026-06-15T00:26:57+03:00",
    "subject": "refactor: migrate HilalTahoe messaging to per-page background color updates and implement tab drag-and-drop visuals",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9bed404db35a5dce6425b7bb95e52d2e947cae0f"
  },
  {
    "hash": "af9bbd4d143154729908fcddd106d8813053cdf6",
    "shortHash": "af9bbd4",
    "author": "VastSea0",
    "date": "2026-06-14T23:37:30+03:00",
    "subject": "feat: add HilalTahoe JSWindowActor to synchronize sidebar-aware browser underlap offsets",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af9bbd4d143154729908fcddd106d8813053cdf6"
  },
  {
    "hash": "b91e41b51bd0b1362d7a587c174aaa2f7f97fc88",
    "shortHash": "b91e41b",
    "author": "VastSea0",
    "date": "2026-06-14T17:34:38+03:00",
    "subject": "feat: implement horizontal tab strip mode in Hilal browser with dynamic toolbar widget management",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b91e41b51bd0b1362d7a587c174aaa2f7f97fc88"
  },
  {
    "hash": "a4820ffb19af7074ad97b22f14b32f1fe01779de",
    "shortHash": "a4820ff",
    "author": "VastSea0",
    "date": "2026-06-14T16:55:58+03:00",
    "subject": "feat: enhance hilal-tahoe theme styling and urlbar layout for side-sidebar mode",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4820ffb19af7074ad97b22f14b32f1fe01779de"
  },
  {
    "hash": "993a1a5b1b6965a9c791181a27c0d9d1d00d3a76",
    "shortHash": "993a1a5",
    "author": "VastSea0",
    "date": "2026-06-14T16:36:09+03:00",
    "subject": "refactor: redesign Tahoe Safari shell with improved sidebar controls and tab layout styling",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/993a1a5b1b6965a9c791181a27c0d9d1d00d3a76"
  },
  {
    "hash": "ac98643b153e791f89989e4ff4743081328717b4",
    "shortHash": "ac98643",
    "author": "VastSea0",
    "date": "2026-06-14T16:19:49+03:00",
    "subject": "Fix tabstrip layout and observer registration when toggling horizontal tabs in vertical tabs mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ac98643b153e791f89989e4ff4743081328717b4"
  },
  {
    "hash": "14aaaede5136eaa8da76914316a766b5819e8fae",
    "shortHash": "14aaaed",
    "author": "VastSea0",
    "date": "2026-06-14T04:51:51+03:00",
    "subject": "style: position normal sidebar to enclose traffic lights and fix empty compact mode sidebar layout",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14aaaede5136eaa8da76914316a766b5819e8fae"
  },
  {
    "hash": "b1288f18732da0201bfd5b94ed9ae90f37741e9c",
    "shortHash": "b1288f1",
    "author": "VastSea0",
    "date": "2026-06-14T04:47:16+03:00",
    "subject": "refactor: update sidebar and navigator-toolbox to implement V2 classic slide-up layout styles",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b1288f18732da0201bfd5b94ed9ae90f37741e9c"
  },
  {
    "hash": "ef73e638de01872a84c883c10fba75aa91601679",
    "shortHash": "ef73e63",
    "author": "VastSea0",
    "date": "2026-06-14T04:34:14+03:00",
    "subject": "feat: implement compact mode toggle and adjust safari shell sidebar layout dimensions",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef73e638de01872a84c883c10fba75aa91601679"
  },
  {
    "hash": "e89710d015b69f9e39fb554c8a26dd830b6048b9",
    "shortHash": "e89710d",
    "author": "VastSea0",
    "date": "2026-06-14T04:32:05+03:00",
    "subject": "feat: implement Safari-style sidebar shell and layout components with Tahoe theme support",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e89710d015b69f9e39fb554c8a26dd830b6048b9"
  },
  {
    "hash": "37b5578630ce0672d4cfc3276c42535144123705",
    "shortHash": "37b5578",
    "author": "VastSea0",
    "date": "2026-06-14T04:23:07+03:00",
    "subject": "feat: implement Safari-style browser shell with floating toolbar and sidebar adjustments",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/37b5578630ce0672d4cfc3276c42535144123705"
  },
  {
    "hash": "4ff38367b559beaa05ba90557fd4638f29abe84c",
    "shortHash": "4ff3836",
    "author": "VastSea0",
    "date": "2026-06-14T03:21:58+03:00",
    "subject": "Style vertical tabs sidebar to match Safari layout and neutral highlights in Tahoe mode",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ff38367b559beaa05ba90557fd4638f29abe84c"
  },
  {
    "hash": "2203592453ca94762d97a25f43b566a5fdedb6d2",
    "shortHash": "2203592",
    "author": "VastSea0",
    "date": "2026-06-14T03:15:23+03:00",
    "subject": "Fix macOS native vibrancy blur and compact toolbar overlap under Tahoe mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2203592453ca94762d97a25f43b566a5fdedb6d2"
  },
  {
    "hash": "4b575eb710da06a8619deb00d6cf7a4b07703c23",
    "shortHash": "4b575eb",
    "author": "VastSea0",
    "date": "2026-06-14T03:04:30+03:00",
    "subject": "Implement Tahoe Safari-inspired shell and fix glass transparency issues",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4b575eb710da06a8619deb00d6cf7a4b07703c23"
  },
  {
    "hash": "369a251356f7e363cbfa671993ff77b1c9d718dd",
    "shortHash": "369a251",
    "author": "VastSea0",
    "date": "2026-06-13T02:03:55+03:00",
    "subject": "fix compact mode layout heights and absolute traffic lights offset",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/369a251356f7e363cbfa671993ff77b1c9d718dd"
  },
  {
    "hash": "a9b93a74c318d10473497e66262d8a04da71f090",
    "shortHash": "a9b93a7",
    "author": "VastSea0",
    "date": "2026-06-13T01:53:19+03:00",
    "subject": "fix compact mode traffic lights fixed positioning and sidebar top padding spacing",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a9b93a74c318d10473497e66262d8a04da71f090"
  },
  {
    "hash": "a382d38b836a359e489fd1516bef04740f21115a",
    "shortHash": "a382d38",
    "author": "VastSea0",
    "date": "2026-06-13T01:44:51+03:00",
    "subject": "fix compact mode overlaps and traffic lights persistence",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a382d38b836a359e489fd1516bef04740f21115a"
  },
  {
    "hash": "b93699297ffaeee704ed3faf6d4f7e3a84f80cc5",
    "shortHash": "b936992",
    "author": "VastSea0",
    "date": "2026-06-13T01:34:11+03:00",
    "subject": "feat: absolute position macOS traffic lights in compact mode to ignore nav-bar padding",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b93699297ffaeee704ed3faf6d4f7e3a84f80cc5"
  },
  {
    "hash": "ee58fd366071094ba322aa2bc20a3f1b58f0c663",
    "shortHash": "ee58fd3",
    "author": "VastSea0",
    "date": "2026-06-13T01:32:22+03:00",
    "subject": "refactor: implement V2 Classic Slide-Up Toolbar with full-width layout and centered navigation controls",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee58fd366071094ba322aa2bc20a3f1b58f0c663"
  },
  {
    "hash": "1d82647689bb5f805040b1d56d7371213100da2f",
    "shortHash": "1d82647",
    "author": "VastSea0",
    "date": "2026-06-13T00:43:38+03:00",
    "subject": "feat: refine sidebar layout with improved sizing, drag handling, and optimized toolbar interaction styling",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d82647689bb5f805040b1d56d7371213100da2f"
  },
  {
    "hash": "29112f0e14dc9b6706ab9de6460b15052818f95f",
    "shortHash": "29112f0",
    "author": "VastSea0",
    "date": "2026-06-13T00:28:32+03:00",
    "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29112f0e14dc9b6706ab9de6460b15052818f95f"
  },
  {
    "hash": "4ab1989e21f99c295d81980bcceb2fed2fb489e4",
    "shortHash": "4ab1989",
    "author": "VastSea0",
    "date": "2026-06-12T20:09:30+03:00",
    "subject": "Update sidebar layout and styling with glassmorphism and compact width",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ab1989e21f99c295d81980bcceb2fed2fb489e4"
  },
  {
    "hash": "9c141613a81c95e45618f3b8cc9e8978bdf0fd04",
    "shortHash": "9c14161",
    "author": "VastSea0",
    "date": "2026-06-12T13:48:54+03:00",
    "subject": "Keep traffic lights visible inside compact sidebar when toolbar is hidden",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c141613a81c95e45618f3b8cc9e8978bdf0fd04"
  },
  {
    "hash": "dff91bdddccc0807819580ebcc25ae80daeaaf93",
    "shortHash": "dff91bd",
    "author": "VastSea0",
    "date": "2026-06-12T13:48:54+03:00",
    "subject": "Keep traffic lights visible inside compact sidebar when toolbar is hidden",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dff91bdddccc0807819580ebcc25ae80daeaaf93"
  },
  {
    "hash": "593e290ba82b8610a7a4092f30ec6248c58ff450",
    "shortHash": "593e290",
    "author": "VastSea0",
    "date": "2026-06-12T13:41:00+03:00",
    "subject": "Move traffic lights into sidebar card when both sidebar and toolbar are visible",
    "body": "When the compact toolbar is shifted right (starts after the sidebar),\n#titlebar moves right with it, placing the traffic lights in the toolbar\ncard instead of the sidebar.\n\nFix: use position:absolute on #titlebar with a negative inset-inline-start\nequal to the toolbar's shift amount. This pulls #titlebar back to window\nx=0 (inside the sidebar card area) while taking it out of the toolbar's\nflex flow so #nav-bar continues to start cleanly at the toolbar card edge.\n\n#titlebar is transparent on macOS — only the native AppKit NSView traffic\nlight buttons are visible. The toolbox has overflow:visible when shown, so\n#titlebar can paint outside the toolbar card to the left. The\n.titlebar-buttonbox-container gets pointer-events:auto so traffic lights\nremain fully clickable.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/593e290ba82b8610a7a4092f30ec6248c58ff450"
  },
  {
    "hash": "aca430af61658536ce585dacc3b633c4df0bd9f6",
    "shortHash": "aca430a",
    "author": "VastSea0",
    "date": "2026-06-12T13:36:12+03:00",
    "subject": "Rework compact sidebar+toolbar co-existence layout",
    "body": "Previous approach: push sidebar top down by 64px when toolbar is visible.\nThis blocked the macOS traffic lights and looked unnatural.\n\nNew approach: keep sidebar at top:0 (traffic lights render naturally at the\ntop of the sidebar card on macOS), and instead shift the toolbar's left\nedge to start after the sidebar width so the two never overlap.\n\nA CSS custom property --hilal-compact-sidebar-width (52px icon-only,\n280px vertical-tabs) drives the toolbar offset calculation so there is\na single rule that works for both sidebar configurations:\n\n  left: calc(sidebar-width + 12px)\n  width: calc(100vw - sidebar-width - 24px)\n\nFor the right-side sidebar variant, only the width is reduced from the\nright; left stays at 12px.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aca430af61658536ce585dacc3b633c4df0bd9f6"
  },
  {
    "hash": "2047454ecf749515e89949d54f28da42f77ed913",
    "shortHash": "2047454",
    "author": "VastSea0",
    "date": "2026-06-12T13:27:54+03:00",
    "subject": "Fix URL bar ghost: target nav-bar and urlbar directly in compact hide state",
    "body": "The URL bar in Nova-mode Firefox is a <panel popover> element rendered\nin the browser top layer. Top-layer elements are completely immune to\nancestor transform, clip-path, overflow and opacity — they always render\nat their layout position, bypassing the toolbox slide entirely.\n\nclip-path: inset(0) and overflow: hidden on the toolbox ancestor have\nno effect on the URL bar for this reason.\n\nFix: use #navigator-toolbox:not(.hilal-compact-visible) to directly\nset opacity:0 and visibility:hidden on #nav-bar and .urlbar themselves.\nThe 0.15s transition is shorter than the 0.3s toolbox slide so content\nfully fades out before the toolbox finishes moving, with no ghost frame.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2047454ecf749515e89949d54f28da42f77ed913"
  },
  {
    "hash": "82795088aa30ca0b0856d51f0273655eaad2e6ca",
    "shortHash": "8279508",
    "author": "VastSea0",
    "date": "2026-06-12T13:23:00+03:00",
    "subject": "Fix URL bar text/icon glitch during compact toolbar hide animation",
    "body": "The URL bar has  which promotes it to its own\nGPU compositing layer.  on a transformed parent cannot\nclip promoted child compositor layers - the URL bar content lingered\non screen as a ghost after the toolbox started sliding upward.\n\n creates a compositor-level mask that correctly\nclips ALL child layers including the URL bar's promoted layer, so text,\nicons and the URL bar background disappear in sync with the toolbox slide.\n\n is cleared to  in the visible state so URL bar\nautocomplete dropdowns are not cut off when the toolbar is shown.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/82795088aa30ca0b0856d51f0273655eaad2e6ca"
  },
  {
    "hash": "9a37ca8db01268a48302b9e4329a9c8f4c0e06f4",
    "shortHash": "9a37ca8",
    "author": "VastSea0",
    "date": "2026-06-12T03:24:25+03:00",
    "subject": "Fix compact mode toolbar/sidebar overlap and URL bar content bleed",
    "body": "- overflow:hidden on the hidden toolbox clips URL bar icons and text\n  that would bleed outside the sliding element during the hide animation.\n  overflow:visible is restored when the toolbox is shown so autocomplete\n  dropdowns from the URL bar still appear normally.\n\n- CSS :has() rule offsets the compact sidebar top by 64px when the\n  floating toolbar is also visible, preventing both elements from\n  occupying the same top-corner and blocking the macOS traffic lights.\n  The top offset animates back to 0 when the toolbar hides.\n\n- Co-schedule sidebar and toolbar hides inside the same setTimeout\n  callback so both animate out in the exact same frame rather than\n  potentially staggering by one frame when the mouse leaves the\n  shared hover zone.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9a37ca8db01268a48302b9e4329a9c8f4c0e06f4"
  },
  {
    "hash": "c018b5395310ff46fb2bc4a29a817fcfde401567",
    "shortHash": "c018b53",
    "author": "VastSea0",
    "date": "2026-06-12T03:03:53+03:00",
    "subject": "Ensure regular unpinned vertical tab backgrounds fill 100% size after layout toggling",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c018b5395310ff46fb2bc4a29a817fcfde401567"
  },
  {
    "hash": "c56a95adfcdbb8c6efa23759bb30896dc89520bf",
    "shortHash": "c56a95a",
    "author": "VastSea0",
    "date": "2026-06-12T03:00:15+03:00",
    "subject": "Ensure vertical pinned tab backgrounds fill 100% card size after layout toggling",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c56a95adfcdbb8c6efa23759bb30896dc89520bf"
  },
  {
    "hash": "bf37007ca11df52d2f342ec03b2cdc0cd713e09e",
    "shortHash": "bf37007",
    "author": "VastSea0",
    "date": "2026-06-12T02:54:42+03:00",
    "subject": "Fix duplicate pinned tab creation by checking pinned tabs cache on onboarding finish",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf37007ca11df52d2f342ec03b2cdc0cd713e09e"
  },
  {
    "hash": "f5b9a318306702c75dafacd830ef4696087409c7",
    "shortHash": "f5b9a31",
    "author": "VastSea0",
    "date": "2026-06-12T02:54:11+03:00",
    "subject": "Fix vertical pinned tab backgrounds being vertically squished in sidebar",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f5b9a318306702c75dafacd830ef4696087409c7"
  },
  {
    "hash": "8d0e72145bcc23699ff79de03f3c54f2b517069a",
    "shortHash": "8d0e721",
    "author": "VastSea0",
    "date": "2026-06-12T02:49:39+03:00",
    "subject": "refactor: update pinned site lookup and implement sidebar compact mode logic",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d0e72145bcc23699ff79de03f3c54f2b517069a"
  },
  {
    "hash": "200e68fdcdb7b0679f5392045eee2c4c58f98c61",
    "shortHash": "200e68f",
    "author": "VastSea0",
    "date": "2026-06-12T02:41:55+03:00",
    "subject": "feat: improve HilalWelcome UI stability, persist site pinning, and adjust compact mode logic",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/200e68fdcdb7b0679f5392045eee2c4c58f98c61"
  },
  {
    "hash": "7959f225f6bbc4164413f8bf1f9a8cc4ff60ae62",
    "shortHash": "7959f22",
    "author": "VastSea0",
    "date": "2026-06-12T02:28:13+03:00",
    "subject": "feat: persist preference selections in HilalWelcome and update UI transparency and sidebar visibility state",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7959f225f6bbc4164413f8bf1f9a8cc4ff60ae62"
  },
  {
    "hash": "991734dea99d9b30e9657f778c5ecdc4fe889b4f",
    "shortHash": "991734d",
    "author": "VastSea0",
    "date": "2026-06-12T02:16:39+03:00",
    "subject": "feat: introduce welcome stage awareness and refined compact mode toggle logic in HilalCompactMode",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/991734dea99d9b30e9657f778c5ecdc4fe889b4f"
  },
  {
    "hash": "381efba06d2389f8b76b6f9f89333b5d29ebc725",
    "shortHash": "381efba",
    "author": "VastSea0",
    "date": "2026-06-12T00:51:55+03:00",
    "subject": "refactor: remove browser chrome hiding logic and redesign HilalWelcome UI components",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/381efba06d2389f8b76b6f9f89333b5d29ebc725"
  },
  {
    "hash": "36ed74be6671114f349c693d36ac6ed347cd894d",
    "shortHash": "36ed74b",
    "author": "VastSea0",
    "date": "2026-06-11T10:11:24+03:00",
    "subject": "ci: move --enable-linker=lld to linux-only mozconfig, fixing windows build configure crash",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/36ed74be6671114f349c693d36ac6ed347cd894d"
  },
  {
    "hash": "86040b1af9807958c0ff05da0958a7289a4c4907",
    "shortHash": "86040b1",
    "author": "VastSea0",
    "date": "2026-06-10T23:55:40+03:00",
    "subject": "ci: remove sccache GHA backend and cache local sccache directories instead",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/86040b1af9807958c0ff05da0958a7289a4c4907"
  },
  {
    "hash": "ef3549b9e7182629796a9173b80386d99959f363",
    "shortHash": "ef3549b",
    "author": "VastSea0",
    "date": "2026-06-10T18:51:30+03:00",
    "subject": "ci: fix release authentication by explicitly passing GITHUB_TOKEN and add AUTOCLOBBER to base mozconfig",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef3549b9e7182629796a9173b80386d99959f363"
  },
  {
    "hash": "92bdf9ab8203661ac253cc7f78246ee4d9200306",
    "shortHash": "92bdf9a",
    "author": "VastSea0",
    "date": "2026-06-10T17:57:55+03:00",
    "subject": "refactor: simplify pinned site rendering logic and improve code formatting in HilalWelcome.js",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92bdf9ab8203661ac253cc7f78246ee4d9200306"
  },
  {
    "hash": "f3281bedd5267c4da40ba7e5105a8f274a741920",
    "shortHash": "f3281be",
    "author": "VastSea0",
    "date": "2026-06-10T12:14:15+03:00",
    "subject": "feat: enable pinned workspaces by default and add pinned site builder to welcome UI",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f3281bedd5267c4da40ba7e5105a8f274a741920"
  },
  {
    "hash": "03a0db57b7f2932cd4abac6042509775dc8d690f",
    "shortHash": "03a0db5",
    "author": "VastSea0",
    "date": "2026-06-10T12:03:31+03:00",
    "subject": "ci: optimize builds with lld, disable lto, enable release, and make windows sccache setup robust",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/03a0db57b7f2932cd4abac6042509775dc8d690f"
  },
  {
    "hash": "d079e03743488d8fd912c469fd3d6454d8bc9b26",
    "shortHash": "d079e03",
    "author": "VastSea0",
    "date": "2026-06-10T11:45:22+03:00",
    "subject": "ci: platform selection, proper sccache setup, resilient artifact uploads",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d079e03743488d8fd912c469fd3d6454d8bc9b26"
  },
  {
    "hash": "238ddd3c15aef1c16e28601b2cd726c52e00e80e",
    "shortHash": "238ddd3",
    "author": "VastSea0",
    "date": "2026-06-10T11:03:12+03:00",
    "subject": "ci: fix linux sccache failure, fix windows OOM, upload all binaries immediately",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/238ddd3c15aef1c16e28601b2cd726c52e00e80e"
  },
  {
    "hash": "f50bc40791d17cac20fbf54784f03e13dae08fba",
    "shortHash": "f50bc40",
    "author": "VastSea0",
    "date": "2026-06-09T16:37:02+03:00",
    "subject": "ci: fix windows artifact paths and add immediate upload for binaries",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f50bc40791d17cac20fbf54784f03e13dae08fba"
  },
  {
    "hash": "aba9af9e8a5332ae0f52e7c0fdad4463f96b7ac3",
    "shortHash": "aba9af9",
    "author": "VastSea0",
    "date": "2026-06-09T13:21:08+03:00",
    "subject": "Update documentation to include instructions for compiling hil patch manager from source",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aba9af9e8a5332ae0f52e7c0fdad4463f96b7ac3"
  },
  {
    "hash": "52d08fcc1d017aaf38bd159e1384221e23c88a02",
    "shortHash": "52d08fc",
    "author": "VastSea0",
    "date": "2026-06-09T12:54:42+03:00",
    "subject": "Bump version to 0.3.0-alpha.3",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/52d08fcc1d017aaf38bd159e1384221e23c88a02"
  },
  {
    "hash": "71e334eaccc534ee62d198e680b6a0dd5d60948b",
    "shortHash": "71e334e",
    "author": "VastSea0",
    "date": "2026-06-09T12:28:53+03:00",
    "subject": "Fix Windows build NSIS path lookup and enable sccache caching",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/71e334eaccc534ee62d198e680b6a0dd5d60948b"
  },
  {
    "hash": "7526c9a9e4c87da03261e40cdc887f120eeb4d41",
    "shortHash": "7526c9a",
    "author": "VastSea0",
    "date": "2026-06-09T09:11:22+03:00",
    "subject": "fix: add NSIS to PATH for Windows builder",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7526c9a9e4c87da03261e40cdc887f120eeb4d41"
  },
  {
    "hash": "5be0ffcb3912fdb81103d269261cb5d69168b43c",
    "shortHash": "5be0ffc",
    "author": "VastSea0",
    "date": "2026-06-09T01:20:58+03:00",
    "subject": "release: bump version to 0.3.0-alpha.2",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5be0ffcb3912fdb81103d269261cb5d69168b43c"
  },
  {
    "hash": "99a1703df1b017b3bdeea8524fa0594d790c34e6",
    "shortHash": "99a1703",
    "author": "VastSea0",
    "date": "2026-06-08T16:17:18+03:00",
    "subject": "docs: remove AI-generated marketing language throughout",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/99a1703df1b017b3bdeea8524fa0594d790c34e6"
  },
  {
    "hash": "da3d4d6e6a278287ce487c1c9f721f819e0a9495",
    "shortHash": "da3d4d6",
    "author": "VastSea0",
    "date": "2026-06-08T05:45:46+03:00",
    "subject": "test: add integration test for theme-color extraction and auto accent",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da3d4d6e6a278287ce487c1c9f721f819e0a9495"
  },
  {
    "hash": "709a6b7bc55a64a3f3a69a389b9dab917cf5b58e",
    "shortHash": "709a6b7",
    "author": "VastSea0",
    "date": "2026-06-08T04:50:39+03:00",
    "subject": "fix: harden HilalBoosts state handling",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/709a6b7bc55a64a3f3a69a389b9dab917cf5b58e"
  },
  {
    "hash": "b09534d39b5b5d77539842edbacde16efd3fdfb6",
    "shortHash": "b09534d",
    "author": "VastSea0",
    "date": "2026-06-08T02:45:25+03:00",
    "subject": "refactor: update patches for automated color extraction and preference controls",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b09534d39b5b5d77539842edbacde16efd3fdfb6"
  },
  {
    "hash": "ed7f47b608e02a4ac4e4a9a5844671bc34465b23",
    "shortHash": "ed7f47b",
    "author": "VastSea0",
    "date": "2026-06-08T02:13:08+03:00",
    "subject": "feat: implement automated theme color extraction and UI palette generation for HilalBoosts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed7f47b608e02a4ac4e4a9a5844671bc34465b23"
  },
  {
    "hash": "8dc25c33cc8028fa704dc95d3c69f4501200d02e",
    "shortHash": "8dc25c3",
    "author": "VastSea0",
    "date": "2026-06-08T02:07:45+03:00",
    "subject": "feat: add preferences and UI checkboxes for site customizer and dynamic tinting features",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8dc25c33cc8028fa704dc95d3c69f4501200d02e"
  },
  {
    "hash": "c20dbdb4ebefc407e069c99d703727254e14b8ab",
    "shortHash": "c20dbdb",
    "author": "VastSea0",
    "date": "2026-06-08T00:10:41+03:00",
    "subject": "fix: remove background styling for toolbars on macOS when in custom window mode",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c20dbdb4ebefc407e069c99d703727254e14b8ab"
  },
  {
    "hash": "ce7369adbb96831a3972716f925aa91799f8ef85",
    "shortHash": "ce7369a",
    "author": "VastSea0",
    "date": "2026-06-08T00:05:00+03:00",
    "subject": "refactor: migrate color-mix color space to oklch and add URL bar styling to Hilal UI overrides",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ce7369adbb96831a3972716f925aa91799f8ef85"
  },
  {
    "hash": "7b546e4c92cfdc9c0e6dfd37e988a192620df82e",
    "shortHash": "7b546e4",
    "author": "VastSea0",
    "date": "2026-06-07T23:56:03+03:00",
    "subject": "feat: implement dynamic browser UI coloring and add toggle controls to Hilal Boosts interface",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b546e4c92cfdc9c0e6dfd37e988a192620df82e"
  },
  {
    "hash": "c4971188ceec1a48bce881fd7a779eb25e691ca2",
    "shortHash": "c497118",
    "author": "VastSea0",
    "date": "2026-06-07T23:43:10+03:00",
    "subject": "feat: overhaul HilalBoosts UI with custom color picker panel and integrate domain-based host retrieval",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c4971188ceec1a48bce881fd7a779eb25e691ca2"
  },
  {
    "hash": "912239b8afc9727f55b80c40cbbec8b0c89dc33a",
    "shortHash": "912239b",
    "author": "VastSea0",
    "date": "2026-06-07T23:22:21+03:00",
    "subject": "feat: register actor events and implement document-based initialization throttling for HilalBoosts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/912239b8afc9727f55b80c40cbbec8b0c89dc33a"
  },
  {
    "hash": "2c686249e64ac64fb347f51e503e589c50b88512",
    "shortHash": "2c68624",
    "author": "VastSea0",
    "date": "2026-06-07T23:17:31+03:00",
    "subject": "refactor: simplify domain resolution logic in HilalBoosts by traversing parent documents instead of browsing contexts",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c686249e64ac64fb347f51e503e589c50b88512"
  },
  {
    "hash": "c9e7849b4fc230d47c7856f2e35510aadff01ec3",
    "shortHash": "c9e7849",
    "author": "VastSea0",
    "date": "2026-06-07T23:09:47+03:00",
    "subject": "refactor: key Hilal boosts by domain instead of browsing context ID for cross-tab persistence",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c9e7849b4fc230d47c7856f2e35510aadff01ec3"
  },
  {
    "hash": "8f946bf94c60b1ec10d65b1e2b99f470e71d22fe",
    "shortHash": "8f946bf",
    "author": "VastSea0",
    "date": "2026-06-07T23:04:56+03:00",
    "subject": "refactor: replace CSS filter-based boosts with backend-driven layout-level color processing via messaging actors",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f946bf94c60b1ec10d65b1e2b99f470e71d22fe"
  },
  {
    "hash": "23918968a979820c50e269898f1fbcf490cfa69c",
    "shortHash": "2391896",
    "author": "VastSea0",
    "date": "2026-06-07T22:34:03+03:00",
    "subject": "refactor: implement GPU-accelerated CSS filter-based page styling and enhance color picker interactivity with dynamic arc overlays",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23918968a979820c50e269898f1fbcf490cfa69c"
  },
  {
    "hash": "bf13c9837ddf9e079c4e4efc046311f9cc68d6ea",
    "shortHash": "bf13c98",
    "author": "VastSea0",
    "date": "2026-06-07T22:04:18+03:00",
    "subject": "feat: implement enhanced site customizer panel for Hilal Boosts with advanced color selection and gradient controls",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf13c9837ddf9e079c4e4efc046311f9cc68d6ea"
  },
  {
    "hash": "0fe2ebd0730a47d379bffea9dfd25533aca37f0e",
    "shortHash": "0fe2ebd",
    "author": "VastSea0",
    "date": "2026-06-07T19:45:07+03:00",
    "subject": "Enhance HilalBoosts initialization and preferences reading safety",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0fe2ebd0730a47d379bffea9dfd25533aca37f0e"
  },
  {
    "hash": "5f222d7e28413b94c882e25771c8266605058653",
    "shortHash": "5f222d7",
    "author": "VastSea0",
    "date": "2026-06-07T19:43:14+03:00",
    "subject": "Fix JSWindowActor event listener registration in HilalBoosts.js",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5f222d7e28413b94c882e25771c8266605058653"
  },
  {
    "hash": "11bbe45f55b1c7d69276f877e4fbe86ae24d6f4a",
    "shortHash": "11bbe45",
    "author": "VastSea0",
    "date": "2026-06-07T19:41:44+03:00",
    "subject": "Implement Hilal Boosts (Site Customizer and Element Zapper)",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/11bbe45f55b1c7d69276f877e4fbe86ae24d6f4a"
  },
  {
    "hash": "31d4df2e51bbf04b3d8c77b0e8647f3f426b273c",
    "shortHash": "31d4df2",
    "author": "VastSea0",
    "date": "2026-06-07T19:20:06+03:00",
    "subject": "Add workspace drag-and-drop sorting and tab-to-workspace drop support in redesigned sidebar",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/31d4df2e51bbf04b3d8c77b0e8647f3f426b273c"
  },
  {
    "hash": "2bd38b198a064beed0d14e04a5050301fec24a8f",
    "shortHash": "2bd38b1",
    "author": "VastSea0",
    "date": "2026-06-07T19:14:44+03:00",
    "subject": "Implement drag-and-drop and context menu reordering for workspaces",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2bd38b198a064beed0d14e04a5050301fec24a8f"
  },
  {
    "hash": "6bbf2525214bf4a21cb3e1038404bc63129ac113",
    "shortHash": "6bbf252",
    "author": "VastSea0",
    "date": "2026-06-07T19:10:52+03:00",
    "subject": "feat: prevent compact mode elements from auto-hiding while popups are active",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6bbf2525214bf4a21cb3e1038404bc63129ac113"
  },
  {
    "hash": "4df2deb8c37fe008b7b1fa43d2e5f5b91c481334",
    "shortHash": "4df2deb",
    "author": "VastSea0",
    "date": "2026-06-07T17:36:46+03:00",
    "subject": "refactor: modernize keyboard shortcut preferences UI and update default modifier keys to alt",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4df2deb8c37fe008b7b1fa43d2e5f5b91c481334"
  },
  {
    "hash": "063c4e489be2901b6c595c6779400900d953ecf8",
    "shortHash": "063c4e4",
    "author": "VastSea0",
    "date": "2026-06-07T01:57:17+03:00",
    "subject": "feat: replace JSON file-based shortcut overrides with preference-based storage and expand workspace-related keyboard commands",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/063c4e489be2901b6c595c6779400900d953ecf8"
  },
  {
    "hash": "26d16fa3261eac4a79354529145aa189563f568c",
    "shortHash": "26d16fa",
    "author": "VastSea0",
    "date": "2026-06-07T01:42:11+03:00",
    "subject": "refactor: rename shortcut reset button and structure shortcut list with a table element",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/26d16fa3261eac4a79354529145aa189563f568c"
  },
  {
    "hash": "106d50f2c34f605d5e6ad86a00417239df9275b3",
    "shortHash": "106d50f",
    "author": "VastSea0",
    "date": "2026-06-07T01:11:02+03:00",
    "subject": "docs: add star history chart to README",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/106d50f2c34f605d5e6ad86a00417239df9275b3"
  },
  {
    "hash": "31770a907588224a7979d1646ad168dbded1ad5f",
    "shortHash": "31770a9",
    "author": "VastSea0",
    "date": "2026-06-07T01:08:33+03:00",
    "subject": "feat: implement customizable keyboard shortcuts management and UI integration",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/31770a907588224a7979d1646ad168dbded1ad5f"
  },
  {
    "hash": "cc50fd1c4c544781519f4f9b0e864f3af479ab8d",
    "shortHash": "cc50fd1",
    "author": "VastSea0",
    "date": "2026-06-07T00:32:57+03:00",
    "subject": "feat: implement custom keyboard shortcuts management system with preferences UI",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc50fd1c4c544781519f4f9b0e864f3af479ab8d"
  },
  {
    "hash": "b30fdcae6940b02a14a1432024e438082ab8ddcc",
    "shortHash": "b30fdca",
    "author": "VastSea0",
    "date": "2026-06-06T23:18:22+03:00",
    "subject": "feat: add browser chrome test scenarios for Hilal workspace and compact mode functionality",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b30fdcae6940b02a14a1432024e438082ab8ddcc"
  },
  {
    "hash": "9824da07b3780cfdc505e7bbb236441f5cc7070d",
    "shortHash": "9824da0",
    "author": "VastSea0",
    "date": "2026-06-06T22:47:02+03:00",
    "subject": "feat: implement keyboard-navigable command palette style download modal with improved UX",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9824da07b3780cfdc505e7bbb236441f5cc7070d"
  },
  {
    "hash": "4743e650b1ffd48e20e25a8330e1c2c61e019f6b",
    "shortHash": "4743e65",
    "author": "VastSea0",
    "date": "2026-06-06T22:35:26+03:00",
    "subject": "feat: enable multi-locale support and add localization management utilities",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4743e650b1ffd48e20e25a8330e1c2c61e019f6b"
  },
  {
    "hash": "7d586701f3c5f8549deacee457c56b7bba0b1272",
    "shortHash": "7d58670",
    "author": "VastSea0",
    "date": "2026-06-06T22:32:14+03:00",
    "subject": "Rewrite download modal from scratch to enforce single-trigger download",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d586701f3c5f8549deacee457c56b7bba0b1272"
  },
  {
    "hash": "539ede22fa18e6b6eb53272e29f5f1e862956636",
    "shortHash": "539ede2",
    "author": "VastSea0",
    "date": "2026-06-06T22:30:36+03:00",
    "subject": "Redesign download modal with premium glassmorphism and animated progress flows",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/539ede22fa18e6b6eb53272e29f5f1e862956636"
  },
  {
    "hash": "57a4546f9e0501c66f415671d89a334d722004b3",
    "shortHash": "57a4546",
    "author": "VastSea0",
    "date": "2026-06-06T22:28:49+03:00",
    "subject": "Change navbar wrapper to fixed positioning to always track scrolling",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/57a4546f9e0501c66f415671d89a334d722004b3"
  },
  {
    "hash": "b0450346cbee15fa5c1df5612675cd5732bdaca6",
    "shortHash": "b045034",
    "author": "VastSea0",
    "date": "2026-06-06T22:27:24+03:00",
    "subject": "Make navbar dynamically float on scroll and add card stagger animations",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0450346cbee15fa5c1df5612675cd5732bdaca6"
  },
  {
    "hash": "b672ef3c269ff46c073cd598225d54d4356b144c",
    "shortHash": "b672ef3",
    "author": "VastSea0",
    "date": "2026-06-06T22:24:43+03:00",
    "subject": "Redesign website landing page matching Arc visual language guidelines",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b672ef3c269ff46c073cd598225d54d4356b144c"
  },
  {
    "hash": "0ce44f8d15eb966321de3a3296cba55cf844e61d",
    "shortHash": "0ce44f8",
    "author": "VastSea0",
    "date": "2026-06-06T22:05:52+03:00",
    "subject": "feat: implement floating capsule navigation bar and add mesh/noise background visual styles",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ce44f8d15eb966321de3a3296cba55cf844e61d"
  },
  {
    "hash": "4de79d10fd35540a5f8bf4eee3256760f89dee18",
    "shortHash": "4de79d1",
    "author": "VastSea0",
    "date": "2026-06-06T21:54:59+03:00",
    "subject": "feat: add support for tarball/zip build artifacts and implement mesh backgrounds with noise overlays",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4de79d10fd35540a5f8bf4eee3256760f89dee18"
  },
  {
    "hash": "c3aa4f82cfd368d729b3ac2f8af6f9b81e87885c",
    "shortHash": "c3aa4f8",
    "author": "VastSea0",
    "date": "2026-06-05T13:16:20+03:00",
    "subject": "Fix branding icon search path in build-appimage.sh",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c3aa4f82cfd368d729b3ac2f8af6f9b81e87885c"
  },
  {
    "hash": "53325cb548edc74254b3254ae92b68932e1c01d8",
    "shortHash": "53325cb",
    "author": "VastSea0",
    "date": "2026-06-05T10:38:10+03:00",
    "subject": "Free up disk space on Linux runner before compilation",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53325cb548edc74254b3254ae92b68932e1c01d8"
  },
  {
    "hash": "624fc8b0a007ea2bf318a7618e49c730088c0142",
    "shortHash": "624fc8b",
    "author": "VastSea0",
    "date": "2026-06-05T10:09:03+03:00",
    "subject": "Fix Linux build job to trigger full build before packaging",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/624fc8b0a007ea2bf318a7618e49c730088c0142"
  },
  {
    "hash": "0da197dce5fcb1b5569fd08b0b5cf11bf69ec11d",
    "shortHash": "0da197d",
    "author": "VastSea0",
    "date": "2026-06-05T01:10:09+03:00",
    "subject": "Optimize patch manager performance and release workflow caching",
    "body": "",
    "category": "perf",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0da197dce5fcb1b5569fd08b0b5cf11bf69ec11d"
  },
  {
    "hash": "f78784102aa934f22a704ba5b5792cb016a52804",
    "shortHash": "f787841",
    "author": "VastSea0",
    "date": "2026-06-05T00:33:36+03:00",
    "subject": "fix: update MozillaBuild setup link to Latest",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f78784102aa934f22a704ba5b5792cb016a52804"
  },
  {
    "hash": "2d42ef3a22280ea913e33224d025a69ab62a3ec8",
    "shortHash": "2d42ef3",
    "author": "VastSea0",
    "date": "2026-06-05T00:29:30+03:00",
    "subject": "fix: update MozillaBuild setup to download and install silently in Windows job",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d42ef3a22280ea913e33224d025a69ab62a3ec8"
  },
  {
    "hash": "069fe89e4c82221e00e2c442ed8623f3a252a6c5",
    "shortHash": "069fe89",
    "author": "VastSea0",
    "date": "2026-06-05T00:13:37+03:00",
    "subject": "release: update Flatpak source tag to v0.3.0-alpha.1",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/069fe89e4c82221e00e2c442ed8623f3a252a6c5"
  },
  {
    "hash": "005fa2acece00fd4686ec7f621289952c70e04cd",
    "shortHash": "005fa2a",
    "author": "VastSea0",
    "date": "2026-06-05T00:10:13+03:00",
    "subject": "release: bump version to 0.3.0-alpha.1",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/005fa2acece00fd4686ec7f621289952c70e04cd"
  },
  {
    "hash": "7e0cc1ed6ec6065e9f27de6fd72f8a198ce81152",
    "shortHash": "7e0cc1e",
    "author": "VastSea0",
    "date": "2026-06-05T00:06:24+03:00",
    "subject": "feat: add Linux and Windows release build workflows to GitHub Actions and remove obsolete audit documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e0cc1ed6ec6065e9f27de6fd72f8a198ce81152"
  },
  {
    "hash": "b866b52117e91487790db73380d5f72b33806902",
    "shortHash": "b866b52",
    "author": "VastSea0",
    "date": "2026-06-04T22:57:37+03:00",
    "subject": "feat: update language selection logic to use Services.locale and add macOS distribution documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b866b52117e91487790db73380d5f72b33806902"
  },
  {
    "hash": "f1fe8cd10cea3eb5a6b2b4ddbf8cb52a15b18b21",
    "shortHash": "f1fe8cd",
    "author": "VastSea0",
    "date": "2026-06-04T21:29:03+03:00",
    "subject": "fix: clarify development readiness checks",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f1fe8cd10cea3eb5a6b2b4ddbf8cb52a15b18b21"
  },
  {
    "hash": "9671f2b940549ce106380b9ec1a3a18e90e53962",
    "shortHash": "9671f2b",
    "author": "VastSea0",
    "date": "2026-06-04T20:38:18+03:00",
    "subject": "feat: replace browser preview component with interactive screenshot cards in HilalWelcome",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9671f2b940549ce106380b9ec1a3a18e90e53962"
  },
  {
    "hash": "6988a274269ac0b201dbf43aaab2debe3a9db238",
    "shortHash": "6988a27",
    "author": "VastSea0",
    "date": "2026-06-04T20:04:39+03:00",
    "subject": "fix: enforce release metadata chain",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6988a274269ac0b201dbf43aaab2debe3a9db238"
  },
  {
    "hash": "8fe1a8e4fbc63bead481db5da50fc3fb56690f82",
    "shortHash": "8fe1a8e",
    "author": "VastSea0",
    "date": "2026-06-04T15:04:35+03:00",
    "subject": "fix: update hil setup comment after removing legacy fallback",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fe1a8e4fbc63bead481db5da50fc3fb56690f82"
  },
  {
    "hash": "b6bb7a7587f2b80f29d17a2361429de2c02ec64b",
    "shortHash": "b6bb7a7",
    "author": "VastSea0",
    "date": "2026-06-04T15:02:29+03:00",
    "subject": "test: update smoke test to use custom HTML, set window size, and improve screenshot validation",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b6bb7a7587f2b80f29d17a2361429de2c02ec64b"
  },
  {
    "hash": "5f7045fbee2a3c11abfe86fd9ce5d16cc300f922",
    "shortHash": "5f7045f",
    "author": "VastSea0",
    "date": "2026-06-04T15:02:10+03:00",
    "subject": "feat: add validate command to hil to check manifest integrity and update release metadata checks",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5f7045fbee2a3c11abfe86fd9ce5d16cc300f922"
  },
  {
    "hash": "c12a2e7492f0e423eedd14a37bfd7abe9d0d8f0a",
    "shortHash": "c12a2e7",
    "author": "VastSea0",
    "date": "2026-06-04T15:00:29+03:00",
    "subject": "feat: add smoke test script for browser release verification and introduce stable readiness documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c12a2e7492f0e423eedd14a37bfd7abe9d0d8f0a"
  },
  {
    "hash": "03a3ff6c5859b393f5446453d4615014baaff298",
    "shortHash": "03a3ff6",
    "author": "VastSea0",
    "date": "2026-06-04T14:56:47+03:00",
    "subject": "docs: add reference screenshots for compact layout mode configurations",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/03a3ff6c5859b393f5446453d4615014baaff298"
  },
  {
    "hash": "bf74d3d26620f2ee05bf4a6cda6ecec4b19b3dd9",
    "shortHash": "bf74d3d",
    "author": "VastSea0",
    "date": "2026-06-04T13:34:46+03:00",
    "subject": "fix: make welcome layout previews realistic",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf74d3d26620f2ee05bf4a6cda6ecec4b19b3dd9"
  },
  {
    "hash": "431230f2bedd25b844be03f3974ff9d95cbff40a",
    "shortHash": "431230f",
    "author": "VastSea0",
    "date": "2026-06-04T13:24:20+03:00",
    "subject": "feat: add welcome layout personalization",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/431230f2bedd25b844be03f3974ff9d95cbff40a"
  },
  {
    "hash": "c1a2c77a5bd0bf4a121d65110922d1d7676f4752",
    "shortHash": "c1a2c77",
    "author": "VastSea0",
    "date": "2026-06-04T02:26:44+03:00",
    "subject": "fix: enable aboutwelcome page in browser branding preferences",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1a2c77a5bd0bf4a121d65110922d1d7676f4752"
  },
  {
    "hash": "3bd81ae0f96f5671ae1e87123e7a5f4f60637bd3",
    "shortHash": "3bd81ae",
    "author": "VastSea0",
    "date": "2026-06-04T02:20:56+03:00",
    "subject": "Update compact-mode-preferences.patch to default-enable compact mode",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3bd81ae0f96f5671ae1e87123e7a5f4f60637bd3"
  },
  {
    "hash": "6b32531a0da444feaf06a386533984648094e0c8",
    "shortHash": "6b32531",
    "author": "VastSea0",
    "date": "2026-06-04T02:12:48+03:00",
    "subject": "feat: implement auto-hiding floating top toolbar and refine compact sidebar tab aesthetics.",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b32531a0da444feaf06a386533984648094e0c8"
  },
  {
    "hash": "1bf0cce5509cc74693e37297d1584910ead09bfa",
    "shortHash": "1bf0cce",
    "author": "VastSea0",
    "date": "2026-06-04T01:42:07+03:00",
    "subject": "Update l10n strings and compact-mode defaults",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1bf0cce5509cc74693e37297d1584910ead09bfa"
  },
  {
    "hash": "8c90e7352d99f85f30dcb19243fe8071d1383c04",
    "shortHash": "8c90e73",
    "author": "VastSea0",
    "date": "2026-06-04T01:40:32+03:00",
    "subject": "feat: enable compact mode by default and hide toolbox in preferences",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c90e7352d99f85f30dcb19243fe8071d1383c04"
  },
  {
    "hash": "91967caeb437a8836bacd94a7c6d094d9dde26d1",
    "shortHash": "91967ca",
    "author": "VastSea0",
    "date": "2026-06-04T01:36:45+03:00",
    "subject": "feat: add uBlock Origin extension and update certificate configuration for release channels",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91967caeb437a8836bacd94a7c6d094d9dde26d1"
  },
  {
    "hash": "761b5dfe71264b482a54abd4ff0e7fd857e92167",
    "shortHash": "761b5df",
    "author": "VastSea0",
    "date": "2026-06-04T01:36:34+03:00",
    "subject": "feat: include uBlock Origin and update update channel certificate logic",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/761b5dfe71264b482a54abd4ff0e7fd857e92167"
  },
  {
    "hash": "0d62345ed4998e04046f8f937385503649f176bf",
    "shortHash": "0d62345",
    "author": "VastSea0",
    "date": "2026-06-04T01:28:58+03:00",
    "subject": "Refresh patches: fix sidebar redesign context, reset-toolbar fix, l10n strings",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d62345ed4998e04046f8f937385503649f176bf"
  },
  {
    "hash": "7b49d772df452e2fb2617b5aabbd59fd49325325",
    "shortHash": "7b49d77",
    "author": "VastSea0",
    "date": "2026-06-04T01:22:16+03:00",
    "subject": "Fix sidebar redesign: apply patch inline, add missing compact/language l10n strings",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b49d772df452e2fb2617b5aabbd59fd49325325"
  },
  {
    "hash": "7dbe84fa107f256a29d868a2126bc46b93e396d7",
    "shortHash": "7dbe84f",
    "author": "VastSea0",
    "date": "2026-06-04T01:22:00+03:00",
    "subject": "feat: add sidebar configuration prefs",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7dbe84fa107f256a29d868a2126bc46b93e396d7"
  },
  {
    "hash": "d9018e5cd403cf75d899fbe2d67f1cb17ccba06c",
    "shortHash": "d9018e5",
    "author": "VastSea0",
    "date": "2026-06-04T01:10:53+03:00",
    "subject": "refactor: update welcome flow copy and terminology across English and Turkish locales",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d9018e5cd403cf75d899fbe2d67f1cb17ccba06c"
  },
  {
    "hash": "59050d10e1a6c0f219f03a7901b320658ce8b9b5",
    "shortHash": "59050d1",
    "author": "VastSea0",
    "date": "2026-06-04T01:10:53+03:00",
    "subject": "refactor: update welcome flow copy and terminology across English and Turkish locales",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/59050d10e1a6c0f219f03a7901b320658ce8b9b5"
  },
  {
    "hash": "ef9d607c33079d4160a7990c368a6298d542c4ce",
    "shortHash": "ef9d607",
    "author": "VastSea0",
    "date": "2026-06-04T01:10:45+03:00",
    "subject": "feat: add shared theme assets and icons for browser UI components and app marketplace",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef9d607c33079d4160a7990c368a6298d542c4ce"
  },
  {
    "hash": "eb41353730f9e2e08be5fba2268010044f47229c",
    "shortHash": "eb41353",
    "author": "VastSea0",
    "date": "2026-06-04T01:10:02+03:00",
    "subject": "feat: update HilalWelcome integration",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eb41353730f9e2e08be5fba2268010044f47229c"
  },
  {
    "hash": "fb3222361e9a3d7f864c1797e62c00ab1bb5be07",
    "shortHash": "fb32223",
    "author": "VastSea0",
    "date": "2026-06-04T01:04:03+03:00",
    "subject": "feat: add UI assets, styling tokens, and core themes for browser redesign",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb3222361e9a3d7f864c1797e62c00ab1bb5be07"
  },
  {
    "hash": "d014d04ad23b6a0256396b4dda038dce8aab862d",
    "shortHash": "d014d04",
    "author": "VastSea0",
    "date": "2026-06-04T01:03:54+03:00",
    "subject": "feat: add comprehensive browser theme assets, CSS styles, and icon resources",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d014d04ad23b6a0256396b4dda038dce8aab862d"
  },
  {
    "hash": "ab399b605d0f8265387fb82cdaf690ec11ebbcd9",
    "shortHash": "ab399b6",
    "author": "VastSea0",
    "date": "2026-06-04T00:44:58+03:00",
    "subject": "Fix toolbar reset: move initialization before async addon callback",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ab399b605d0f8265387fb82cdaf690ec11ebbcd9"
  },
  {
    "hash": "ef1c80fbfab18c547f40374e963f9bb18f248370",
    "shortHash": "ef1c80f",
    "author": "VastSea0",
    "date": "2026-06-04T00:38:43+03:00",
    "subject": "fix(toolbar): defer toolbar reset until theme database is ready",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef1c80fbfab18c547f40374e963f9bb18f248370"
  },
  {
    "hash": "727fa2c79c8e0e9f1f15e4eb1b3b7776eeade457",
    "shortHash": "727fa2c",
    "author": "VastSea0",
    "date": "2026-06-04T00:32:46+03:00",
    "subject": "Fix AsyncTabSwitcher and Tabbrowser errors during tab switching",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/727fa2c79c8e0e9f1f15e4eb1b3b7776eeade457"
  },
  {
    "hash": "bae098c6d2c11745b81ab602634b713193072205",
    "shortHash": "bae098c",
    "author": "VastSea0",
    "date": "2026-06-04T00:24:21+03:00",
    "subject": "Reset toolbar layout to defaults on first run",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bae098c6d2c11745b81ab602634b713193072205"
  },
  {
    "hash": "43c70c00a207900d7817e70580af5a429d0f4989",
    "shortHash": "43c70c0",
    "author": "VastSea0",
    "date": "2026-06-03T23:41:54+03:00",
    "subject": "Add browser/components/preferences/hilal.inc.xhtml to manifest.toml",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/43c70c00a207900d7817e70580af5a429d0f4989"
  },
  {
    "hash": "c6e410d145f6c0222e6884d8117b3536081ce2b6",
    "shortHash": "c6e410d",
    "author": "VastSea0",
    "date": "2026-06-03T22:48:05+03:00",
    "subject": "ci: add release metadata guardrails",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c6e410d145f6c0222e6884d8117b3536081ce2b6"
  },
  {
    "hash": "478aab8539a0f405431a63fafd1d484a19c81f20",
    "shortHash": "478aab8",
    "author": "VastSea0",
    "date": "2026-06-03T22:48:01+03:00",
    "subject": "docs: refresh Hilal browser audit report",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/478aab8539a0f405431a63fafd1d484a19c81f20"
  },
  {
    "hash": "9340bd7bb12fcf8afed22edb4649505b363a5d29",
    "shortHash": "9340bd7",
    "author": "VastSea0",
    "date": "2026-06-03T22:30:15+03:00",
    "subject": "chore: register Hilal distribution components and UI overrides in manifest.toml and update audit report",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9340bd7bb12fcf8afed22edb4649505b363a5d29"
  },
  {
    "hash": "e8d9074a5d5fa2bb94028ccf164d4d62ac1ed7aa",
    "shortHash": "e8d9074",
    "author": "VastSea0",
    "date": "2026-06-03T22:21:28+03:00",
    "subject": "Merge branch 'main' of github.com:VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e8d9074a5d5fa2bb94028ccf164d4d62ac1ed7aa"
  },
  {
    "hash": "c539f40106fff87161b0122eafe9a4ef0f4a77e6",
    "shortHash": "c539f40",
    "author": "VastSea0",
    "date": "2026-06-03T22:17:13+03:00",
    "subject": "feat: add state tracking to prevent redundant patch application unless forced",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c539f40106fff87161b0122eafe9a4ef0f4a77e6"
  },
  {
    "hash": "d8779258921e2fce8b11e69372599005831a1ab9",
    "shortHash": "d877925",
    "author": "VastSea0",
    "date": "2026-06-03T22:17:07+03:00",
    "subject": "chore: update CSS dependencies and refine localization documentation",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8779258921e2fce8b11e69372599005831a1ab9"
  },
  {
    "hash": "57a8769f510ee293d5003843c54ea653b71f6784",
    "shortHash": "57a8769",
    "author": "Egehan KAHRAMAN",
    "date": "2026-06-03T22:05:38+03:00",
    "subject": "Merge pull request #33 from VastSea0/feat/rust-patch-manager",
    "body": "Implement Rust-based hil Patch Manager CLI",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/57a8769f510ee293d5003843c54ea653b71f6784"
  },
  {
    "hash": "5df096a001b955721f5973a806b20ef841fe46fd",
    "shortHash": "5df096a",
    "author": "VastSea0",
    "date": "2026-06-03T22:04:40+03:00",
    "subject": "Update documentation and PR template for the new hil patch manager architecture",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5df096a001b955721f5973a806b20ef841fe46fd"
  },
  {
    "hash": "df76843740073941fdbd84d23d874b977fc0d069",
    "shortHash": "df76843",
    "author": "VastSea0",
    "date": "2026-06-03T21:41:24+03:00",
    "subject": "Update gitignore rules and include architectural report to finalize hil patch manager workflow (closes #32)",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/df76843740073941fdbd84d23d874b977fc0d069"
  },
  {
    "hash": "d73a83b5540a6f168d18ca8e4f213111e074685e",
    "shortHash": "d73a83b",
    "author": "VastSea0",
    "date": "2026-06-03T21:41:21+03:00",
    "subject": "Update workspace developer documentation for the hil tool workflow",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d73a83b5540a6f168d18ca8e4f213111e074685e"
  },
  {
    "hash": "4362a60e6f56c445ce6bd76c972cb61ba424bcfa",
    "shortHash": "4362a60",
    "author": "VastSea0",
    "date": "2026-06-03T21:41:18+03:00",
    "subject": "Update CI workflows to compile and execute the hil patch manager",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4362a60e6f56c445ce6bd76c972cb61ba424bcfa"
  },
  {
    "hash": "b41ad7e2526b4752b89507d88c142045dd0a86a5",
    "shortHash": "b41ad7e",
    "author": "VastSea0",
    "date": "2026-06-03T21:41:16+03:00",
    "subject": "Update platform build and helper scripts to use the hil tool",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b41ad7e2526b4752b89507d88c142045dd0a86a5"
  },
  {
    "hash": "49cc50aeef363e680d1fc29522602b7e8ed49b3e",
    "shortHash": "49cc50a",
    "author": "VastSea0",
    "date": "2026-06-03T21:40:51+03:00",
    "subject": "Deprecate and remove legacy shell scripts",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/49cc50aeef363e680d1fc29522602b7e8ed49b3e"
  },
  {
    "hash": "c290d6d3d26760511da3cd7e5128a5b7c4087bd5",
    "shortHash": "c290d6d",
    "author": "VastSea0",
    "date": "2026-06-03T21:40:47+03:00",
    "subject": "Implement Rust-based hil patch manager CLI",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c290d6d3d26760511da3cd7e5128a5b7c4087bd5"
  },
  {
    "hash": "871be22d9bdb9ea951c0adf6a746b36a0de8a848",
    "shortHash": "871be22",
    "author": "VastSea0",
    "date": "2026-06-03T21:40:44+03:00",
    "subject": "Migrate all patches, branding, and preference assets to unified changes/ tree",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/871be22d9bdb9ea951c0adf6a746b36a0de8a848"
  },
  {
    "hash": "163682ad8cbf51225bf341893674897737aeb804",
    "shortHash": "163682a",
    "author": "VastSea0",
    "date": "2026-06-03T21:40:29+03:00",
    "subject": "Add declarative manifest.toml and upstream.lock configurations",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/163682ad8cbf51225bf341893674897737aeb804"
  },
  {
    "hash": "64e4bec146af4b864ea189c0218e807146778132",
    "shortHash": "64e4bec",
    "author": "VastSea0",
    "date": "2026-06-03T00:43:18+03:00",
    "subject": "fix compact mode sidebar spacing and visibility logic",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64e4bec146af4b864ea189c0218e807146778132"
  },
  {
    "hash": "572642a940982073bdd9f3f891f9c7ebb59a0045",
    "shortHash": "572642a",
    "author": "VastSea0",
    "date": "2026-06-03T00:40:28+03:00",
    "subject": "feat: enhance compact sidebar functionality, update release workflow with SBOM and checksum generation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/572642a940982073bdd9f3f891f9c7ebb59a0045"
  },
  {
    "hash": "7cf587ce0a0e013cc6fda11d30745defdb438502",
    "shortHash": "7cf587c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-06-03T00:38:43+03:00",
    "subject": "Merge pull request #15 from mmapro12/main",
    "body": "Enhance Firefox setup script with fast clone option",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7cf587ce0a0e013cc6fda11d30745defdb438502"
  },
  {
    "hash": "e1d512868131891e1a119aaefb4ef9978a73a9da",
    "shortHash": "e1d5128",
    "author": "Egehan KAHRAMAN",
    "date": "2026-06-03T00:37:33+03:00",
    "subject": "Merge branch 'main' into main",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e1d512868131891e1a119aaefb4ef9978a73a9da"
  },
  {
    "hash": "5550fc57594eeec56194fa911ca1ad14c8c3a201",
    "shortHash": "5550fc5",
    "author": "VastSea0",
    "date": "2026-06-03T00:23:59+03:00",
    "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5550fc57594eeec56194fa911ca1ad14c8c3a201"
  },
  {
    "hash": "f16a09b731adb07df0c27e6f09e177e5dbef697b",
    "shortHash": "f16a09b",
    "author": "VastSea0",
    "date": "2026-06-03T00:23:11+03:00",
    "subject": "fix: regenerate high-resolution Windows icon assets",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f16a09b731adb07df0c27e6f09e177e5dbef697b"
  },
  {
    "hash": "a5d048a4e10e102735c77ec4698bca21e3817f61",
    "shortHash": "a5d048a",
    "author": "VastSea0",
    "date": "2026-06-03T00:21:49+03:00",
    "subject": "refactor: update Hilal source patches and refresh asset generation script",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5d048a4e10e102735c77ec4698bca21e3817f61"
  },
  {
    "hash": "1b06353b1406e875cc23c007ebecff172f7edff9",
    "shortHash": "1b06353",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-31T22:17:54+03:00",
    "subject": "Merge pull request #31 from GreenKod/feature/packaging-pipeline",
    "body": "Feature/packaging pipeline",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1b06353b1406e875cc23c007ebecff172f7edff9"
  },
  {
    "hash": "2399d58b9656ab3ef6ec38e9cb8a812d5c2ef47b",
    "shortHash": "2399d58",
    "author": "greenkod",
    "date": "2026-05-31T20:09:09+03:00",
    "subject": "refactor: update build-flatpak.sh script comments and error messages to English",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2399d58b9656ab3ef6ec38e9cb8a812d5c2ef47b"
  },
  {
    "hash": "ff24cc01257cc2aaa1fab4fe7e525312226fd925",
    "shortHash": "ff24cc0",
    "author": "greenkod",
    "date": "2026-05-31T19:59:47+03:00",
    "subject": "fix: update metadata license to MPL-2.0 in metainfo.xml",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ff24cc01257cc2aaa1fab4fe7e525312226fd925"
  },
  {
    "hash": "500f939a23dcaa2754b6e41e7a220014faa6e385",
    "shortHash": "500f939",
    "author": "GreenKod",
    "date": "2026-05-31T19:55:02+03:00",
    "subject": "Add secrets check to release workflow",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/500f939a23dcaa2754b6e41e7a220014faa6e385"
  },
  {
    "hash": "449aad67813c28a7ff5f957dbb2daa079700534e",
    "shortHash": "449aad6",
    "author": "GreenKod",
    "date": "2026-05-31T19:53:04+03:00",
    "subject": "Refactor code signing secrets checks in release.yml",
    "body": "Updated the conditional checks for code signing secrets in the release workflow.",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/449aad67813c28a7ff5f957dbb2daa079700534e"
  },
  {
    "hash": "e38d6186f8e1ea699e20755517261b833340779b",
    "shortHash": "e38d618",
    "author": "GreenKod",
    "date": "2026-05-31T19:50:14+03:00",
    "subject": "Refactor macOS signing workflow in release.yml",
    "body": "Refactor macOS signing workflow to use environment variables for secrets and streamline steps.",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e38d6186f8e1ea699e20755517261b833340779b"
  },
  {
    "hash": "8c5589091c35686e32c40e28d2524c63952e8627",
    "shortHash": "8c55890",
    "author": "GreenKod",
    "date": "2026-05-31T19:46:53+03:00",
    "subject": "ci(release): introduce draft-based multi-stage release pipeline",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c5589091c35686e32c40e28d2524c63952e8627"
  },
  {
    "hash": "da9426034b9d34b055d7d66ef95fa4a89f28b903",
    "shortHash": "da94260",
    "author": "GreenKod",
    "date": "2026-05-31T19:32:47+03:00",
    "subject": "Merge branch 'VastSea0:main' into feature/packaging-pipeline",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da9426034b9d34b055d7d66ef95fa4a89f28b903"
  },
  {
    "hash": "226eabcac220a0ed4d529ff22048684023bac273",
    "shortHash": "226eabc",
    "author": "greenkod",
    "date": "2026-05-31T19:29:43+03:00",
    "subject": "feat: add unified packaging pipeline for Flatpak and AppImage",
    "body": "Introduce a unified and automated packaging workflow for Hilal, supporting both Flatpak and AppImage distributions.\n\n- Extend build-linux.sh with dedicated commands for Flatpak and AppImage build/install workflows.\n- Add AppImage automation script (build-appimage.sh) for reproducible portable packaging.\n- Introduce Flatpak manifest (org.gkdevstudio.Hilal.json) to enable sandboxed desktop distribution.\n- Add config.yml for persistent build state tracking (build counter).\n- Add test.sh to validate packaging pipeline and improve build reliability.\n- Improve validation and user feedback across build scripts to reduce silent failures.\n\nThis improves consistency between packaging formats and simplifies release automation.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/226eabcac220a0ed4d529ff22048684023bac273"
  },
  {
    "hash": "bd5045df2458fbdae63334b1722fdff404ea7018",
    "shortHash": "bd5045d",
    "author": "VastSea0",
    "date": "2026-05-31T01:21:56+03:00",
    "subject": "Add gif",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd5045df2458fbdae63334b1722fdff404ea7018"
  },
  {
    "hash": "aada7336a8a8c37165dad73d8c63ede76f24985f",
    "shortHash": "aada733",
    "author": "VastSea0",
    "date": "2026-05-31T00:07:23+03:00",
    "subject": "fix: restore sidebar background to system color on macOS, revert Gemini AI integration",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aada7336a8a8c37165dad73d8c63ede76f24985f"
  },
  {
    "hash": "119f8ac946f801164fe96903d5c6810913536027",
    "shortHash": "119f8ac",
    "author": "VastSea0",
    "date": "2026-05-30T23:42:52+03:00",
    "subject": "fix: deobfuscate host mapping at runtime in autocomplete muxer (Issue #23)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/119f8ac946f801164fe96903d5c6810913536027"
  },
  {
    "hash": "8d24cb58d7d1d1c7a9930df40284f9d5223060ff",
    "shortHash": "8d24cb5",
    "author": "VastSea0",
    "date": "2026-05-30T23:42:46+03:00",
    "subject": "fix: initialize clean new tabs in active workspace container (Issue #26)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d24cb58d7d1d1c7a9930df40284f9d5223060ff"
  },
  {
    "hash": "6d38816d8dacaf761994fcc1b186448c2a318417",
    "shortHash": "6d38816",
    "author": "VastSea0",
    "date": "2026-05-30T23:42:41+03:00",
    "subject": "fix: prevent search intent leak on unknown bangs (Issue #25)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d38816d8dacaf761994fcc1b186448c2a318417"
  },
  {
    "hash": "09da01a71da6f6f8918c7fa35b51cd336b206c34",
    "shortHash": "09da01a",
    "author": "VastSea0",
    "date": "2026-05-30T23:26:08+03:00",
    "subject": "fix: resolve UI layout issues and insecure content warnings in Hilal UI overrides",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/09da01a71da6f6f8918c7fa35b51cd336b206c34"
  },
  {
    "hash": "2c8265afb03e69d205686d906d05e73b91e0818b",
    "shortHash": "2c8265a",
    "author": "greenkod",
    "date": "2026-05-30T19:26:17+03:00",
    "subject": "refactor: improve script documentation and enhance parameter handling in build-linux.sh",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c8265afb03e69d205686d906d05e73b91e0818b"
  },
  {
    "hash": "3b121b229c44f161fb20676b10a2efd545fd5a28",
    "shortHash": "3b121b2",
    "author": "greenkod",
    "date": "2026-05-30T17:33:19+03:00",
    "subject": "feat: add no-lag option to build script for optimized CPU usage",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3b121b229c44f161fb20676b10a2efd545fd5a28"
  },
  {
    "hash": "07dc6f22eb7d083221b1b2406df587e2ddbc178f",
    "shortHash": "07dc6f2",
    "author": "greenkod",
    "date": "2026-05-30T16:40:20+03:00",
    "subject": "feat: enable sccache for compiler caching in Linux mozconfigs",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/07dc6f22eb7d083221b1b2406df587e2ddbc178f"
  },
  {
    "hash": "8c0abbe034b94e5d919c6e4408e27419dcda421f",
    "shortHash": "8c0abbe",
    "author": "VastSea0",
    "date": "2026-05-29T17:26:36+03:00",
    "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c0abbe034b94e5d919c6e4408e27419dcda421f"
  },
  {
    "hash": "d47b78522ff521f8a0eb604799191cbbf6255445",
    "shortHash": "d47b785",
    "author": "VastSea0",
    "date": "2026-05-29T17:26:26+03:00",
    "subject": "chore: initialize local git repository and update flathub configuration files",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d47b78522ff521f8a0eb604799191cbbf6255445"
  },
  {
    "hash": "740499b9918dc5ef041e0b4865d2ad4682db4d4d",
    "shortHash": "740499b",
    "author": "VastSea0",
    "date": "2026-05-29T17:26:00+03:00",
    "subject": "chore: project screenshots",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/740499b9918dc5ef041e0b4865d2ad4682db4d4d"
  },
  {
    "hash": "10664a717478854d06b768d471bf4137d10ef49a",
    "shortHash": "10664a7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T12:28:56Z",
    "subject": "fix: install taskcluster Python package for Flatpak build",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/10664a717478854d06b768d471bf4137d10ef49a"
  },
  {
    "hash": "7eeb837c93f40f8365c9d4efdc00d14a74e0d1e1",
    "shortHash": "7eeb837",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T12:24:57Z",
    "subject": "fix: add --enable-bootstrap=no-update for Flatpak builds",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7eeb837c93f40f8365c9d4efdc00d14a74e0d1e1"
  },
  {
    "hash": "aa92fb23ece965a2c9636dcceee6594d5eb56f5b",
    "shortHash": "aa92fb2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T12:20:37Z",
    "subject": "fix: chain Flatpak build commands to persist BUILD_DIR env",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aa92fb23ece965a2c9636dcceee6594d5eb56f5b"
  },
  {
    "hash": "aca673dec4097c6f817a6a5e4962b9c364529c69",
    "shortHash": "aca673d",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T12:20:16Z",
    "subject": "fix: install cbindgen to writable D:\\hilal-browser/.cargo in Flatpak",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aca673dec4097c6f817a6a5e4962b9c364529c69"
  },
  {
    "hash": "95b9d739f7b5c1554e12b011e47ddb1bb384f28f",
    "shortHash": "95b9d73",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T12:18:43Z",
    "subject": "fix: add cbindgen and network access for Flatpak build",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/95b9d739f7b5c1554e12b011e47ddb1bb384f28f"
  },
  {
    "hash": "0ff478870ba9a3a9480d8e321183ed48afe4ed96",
    "shortHash": "0ff4788",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T11:55:19Z",
    "subject": "fix: correct YAML indentation and tag commit in Flatpak manifest",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ff478870ba9a3a9480d8e321183ed48afe4ed96"
  },
  {
    "hash": "b497cad592030a25ee4a659d008f4b794b970b75",
    "shortHash": "b497cad",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T11:50:31Z",
    "subject": "chore: update Flatpak manifest to v0.2.0-alpha.5 tag and Firefox commit",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b497cad592030a25ee4a659d008f4b794b970b75"
  },
  {
    "hash": "5cd04b8a3a0ecfec057e4e2327e3421b2a921a5c",
    "shortHash": "5cd04b8",
    "author": "VastSea0",
    "date": "2026-05-29T04:37:30+03:00",
    "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5cd04b8a3a0ecfec057e4e2327e3421b2a921a5c"
  },
  {
    "hash": "13cf4b2ff009cc5fdc73821816b862161d5dc77a",
    "shortHash": "13cf4b2",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-29T01:23:38Z",
    "subject": "chore: bump version to v0.2.0-alpha.5 and update changelog",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13cf4b2ff009cc5fdc73821816b862161d5dc77a"
  },
  {
    "hash": "877e7793ccf08113d6a1b360e5756cf1c6f70a7a",
    "shortHash": "877e779",
    "author": "VastSea0",
    "date": "2026-05-29T03:30:21+03:00",
    "subject": "feat: harden privacy features, implement workspace host obfuscation, improve sidebar UI initialization, and add automated MAR signing for release builds.",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/877e7793ccf08113d6a1b360e5756cf1c6f70a7a"
  },
  {
    "hash": "29d66380e90a6ed0f25fe001a9633936896c44e6",
    "shortHash": "29d6638",
    "author": "VastSea0",
    "date": "2026-05-29T03:17:56+03:00",
    "subject": "feat: customize Help and Feedback dialog links and preferences for Hilal Browser",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29d66380e90a6ed0f25fe001a9633936896c44e6"
  },
  {
    "hash": "42e5d50c72074d579f3cae93a2c13ee6b8a299bc",
    "shortHash": "42e5d50",
    "author": "VastSea0",
    "date": "2026-05-29T03:11:08+03:00",
    "subject": "feat: update About Dialog links to point to Hilal project resources",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42e5d50c72074d579f3cae93a2c13ee6b8a299bc"
  },
  {
    "hash": "0a1c3b494bece136b0ef7989d64160522a4cbf8e",
    "shortHash": "0a1c3b4",
    "author": "VastSea0",
    "date": "2026-05-29T03:06:47+03:00",
    "subject": "docs: update production signing documentation with detailed NSS setup, key rotation, and CI secret integration procedures",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0a1c3b494bece136b0ef7989d64160522a4cbf8e"
  },
  {
    "hash": "933966afe37f4159b3eaa8937d5ce3d9f1f7aa13",
    "shortHash": "933966a",
    "author": "VastSea0",
    "date": "2026-05-29T03:05:35+03:00",
    "subject": "feat: implement secure update signature verification for Hilal channels and allow unsigned MARs for development",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/933966afe37f4159b3eaa8937d5ce3d9f1f7aa13"
  },
  {
    "hash": "797fa99edbfaf2333f95dd826a378373cf695abe",
    "shortHash": "797fa99",
    "author": "VastSea0",
    "date": "2026-05-29T00:48:27+03:00",
    "subject": "Add macOS code signing, notarization, and CI integration",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/797fa99edbfaf2333f95dd826a378373cf695abe"
  },
  {
    "hash": "214bfd51f53d6163ba6dfef071c1c561f1ead64e",
    "shortHash": "214bfd5",
    "author": "VastSea0",
    "date": "2026-05-29T00:38:15+03:00",
    "subject": "feat: implement sidebar footer and custom shortcut preferences for Hilal Browser",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/214bfd51f53d6163ba6dfef071c1c561f1ead64e"
  },
  {
    "hash": "3df0d4c692d521f2fdf4470b14d6626489c3f3fb",
    "shortHash": "3df0d4c",
    "author": "VastSea0",
    "date": "2026-05-29T00:27:56+03:00",
    "subject": "ci: align verify-patches workflow with README badge and PR template",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df0d4c692d521f2fdf4470b14d6626489c3f3fb"
  },
  {
    "hash": "37855f0c8c47b35c7e38fff6454df62393fd97aa",
    "shortHash": "37855f0",
    "author": "VastSea0",
    "date": "2026-05-29T00:19:58+03:00",
    "subject": "feat: integrate external Firefox UI fixes with management scripts and CSS overrides",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/37855f0c8c47b35c7e38fff6454df62393fd97aa"
  },
  {
    "hash": "d68db2f12187d4598897f494b86e692ce837d5ba",
    "shortHash": "d68db2f",
    "author": "VastSea0",
    "date": "2026-05-29T00:06:49+03:00",
    "subject": "ci: add workflow to verify patch application against Firefox source tree",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d68db2f12187d4598897f494b86e692ce837d5ba"
  },
  {
    "hash": "06fb55e5f08f10874d592768f3731a7a6d824c5f",
    "shortHash": "06fb55e",
    "author": "VastSea0",
    "date": "2026-05-28T23:41:58+03:00",
    "subject": "refactor: optimize workspace initial page handling and add compact mode support for sidebar footer items",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/06fb55e5f08f10874d592768f3731a7a6d824c5f"
  },
  {
    "hash": "8c2601ab2e621df939cb218c1986b36467cdb437",
    "shortHash": "8c2601a",
    "author": "VastSea0",
    "date": "2026-05-28T22:48:51+03:00",
    "subject": "style: refine vertical pinned tabs to 3x3 perfect-square grid layout with 22px icons",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c2601ab2e621df939cb218c1986b36467cdb437"
  },
  {
    "hash": "f89fc007d00765065e6588aa12280eddc34df065",
    "shortHash": "f89fc00",
    "author": "VastSea0",
    "date": "2026-05-28T22:10:35+03:00",
    "subject": "refactor: improve sanitization, robust state handling, and add interactive confirmation for force-apply scripts",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f89fc007d00765065e6588aa12280eddc34df065"
  },
  {
    "hash": "42bf2cadd3e769667d6c7d8a34876aedd9bfad17",
    "shortHash": "42bf2ca",
    "author": "VastSea0",
    "date": "2026-05-28T21:35:00+03:00",
    "subject": "refactor: improve workspace tab state synchronization by updating or appending entries instead of overwriting them",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42bf2cadd3e769667d6c7d8a34876aedd9bfad17"
  },
  {
    "hash": "d847f038cef988bf04b018b206162baba4a3f977",
    "shortHash": "d847f03",
    "author": "VastSea0",
    "date": "2026-05-28T21:16:47+03:00",
    "subject": "style: refine compact sidebar tab sizing, spacing, and border-radius metrics",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d847f038cef988bf04b018b206162baba4a3f977"
  },
  {
    "hash": "39df002fe3b57bac3c692c0bde440dfb8e9401a9",
    "shortHash": "39df002",
    "author": "VastSea0",
    "date": "2026-05-28T21:09:54+03:00",
    "subject": "refactor: update container retargeting to support URI context and adjust sidebar tab aspect ratio and constraints",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/39df002fe3b57bac3c692c0bde440dfb8e9401a9"
  },
  {
    "hash": "6b330748d65f595d993d9ab220154af8cdb08dc8",
    "shortHash": "6b33074",
    "author": "VastSea0",
    "date": "2026-05-28T20:59:10+03:00",
    "subject": "style: update compact sidebar pinned tabs grid layout and sizing for improved visibility",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b330748d65f595d993d9ab220154af8cdb08dc8"
  },
  {
    "hash": "607dc72be03e5ce04d207a82e45e65e2e13b0d69",
    "shortHash": "607dc72",
    "author": "VastSea0",
    "date": "2026-05-28T20:54:49+03:00",
    "subject": "refactor: update vertical pinned tab grid layout and reset default UI preference settings",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/607dc72be03e5ce04d207a82e45e65e2e13b0d69"
  },
  {
    "hash": "bc0fb5091cc01b0311bcaf86897adbb2b4d2dac2",
    "shortHash": "bc0fb50",
    "author": "VastSea0",
    "date": "2026-05-28T20:47:29+03:00",
    "subject": "style: overhaul vertical sidebar UI with improved tab styling, grid-based pinned tabs, and refined session state handling for real URL loading",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bc0fb5091cc01b0311bcaf86897adbb2b4d2dac2"
  },
  {
    "hash": "8c538ed816defd5af76067f0a52f249f687c2c64",
    "shortHash": "8c538ed",
    "author": "VastSea0",
    "date": "2026-05-28T17:06:22+03:00",
    "subject": "style: override vertical tab styles to match hilal premium theme",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c538ed816defd5af76067f0a52f249f687c2c64"
  },
  {
    "hash": "a2a33a515a2930c57864fca6a93f4ac3f275ca61",
    "shortHash": "a2a33a5",
    "author": "VastSea0",
    "date": "2026-05-28T16:54:44+03:00",
    "subject": "refactor: integrate native slotted tabstrip inside workspaces sidebar panel",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a2a33a515a2930c57864fca6a93f4ac3f275ca61"
  },
  {
    "hash": "e40862a7dcbff849dd6a36565db6ba2d9feb51c2",
    "shortHash": "e40862a",
    "author": "VastSea0",
    "date": "2026-05-28T16:41:19+03:00",
    "subject": "fix: enforce CSS visibility and transform properties for compact mode toolbar transitions",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e40862a7dcbff849dd6a36565db6ba2d9feb51c2"
  },
  {
    "hash": "655104250072defa0d5a4b36aefb5c2f53c40e6e",
    "shortHash": "6551042",
    "author": "VastSea0",
    "date": "2026-05-28T15:56:35+03:00",
    "subject": "feat: add preference to auto-hide top toolbar in compact mode with glassmorphic hover reveal animation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/655104250072defa0d5a4b36aefb5c2f53c40e6e"
  },
  {
    "hash": "77f7c17c4ac8bfd4b957a21828904fe01419ba1d",
    "shortHash": "77f7c17",
    "author": "VastSea0",
    "date": "2026-05-28T15:47:34+03:00",
    "subject": "refactor: update compact mode hover zone height and refine sidebar overlay transform logic",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/77f7c17c4ac8bfd4b957a21828904fe01419ba1d"
  },
  {
    "hash": "601a659c843093ca25c215ac7a47943429736223",
    "shortHash": "601a659",
    "author": "VastSea0",
    "date": "2026-05-28T15:38:02+03:00",
    "subject": "feat: add compact mode preference to control sidebar and toolbox visibility behavior",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/601a659c843093ca25c215ac7a47943429736223"
  },
  {
    "hash": "b2373c1005de743e04a478ee1c1216c84eb31a47",
    "shortHash": "b2373c1",
    "author": "VastSea0",
    "date": "2026-05-28T03:54:16+03:00",
    "subject": "fix(sidebar): resolve compact mode button opening history panel",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b2373c1005de743e04a478ee1c1216c84eb31a47"
  },
  {
    "hash": "1db3f4ce0ef862fb4451985ea3713807d4f6bf2b",
    "shortHash": "1db3f4c",
    "author": "VastSea0",
    "date": "2026-05-28T03:46:10+03:00",
    "subject": "feat: implement compact sidebar mode with auto-hide functionality and support for workspaces",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1db3f4ce0ef862fb4451985ea3713807d4f6bf2b"
  },
  {
    "hash": "2e2ea0038ca70422c62f3025af39f69f4658830a",
    "shortHash": "2e2ea00",
    "author": "VastSea0",
    "date": "2026-05-28T03:27:39+03:00",
    "subject": "feat: implement compact hover-triggered sidebar with floating overlay support for left and right positions",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e2ea0038ca70422c62f3025af39f69f4658830a"
  },
  {
    "hash": "2107481c84670f4403066389d06521bc97e8c163",
    "shortHash": "2107481",
    "author": "VastSea0",
    "date": "2026-05-28T03:27:30+03:00",
    "subject": "feat: integrate Hilal browser configuration, workspace bookmarks, and UI customization preferences",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2107481c84670f4403066389d06521bc97e8c163"
  },
  {
    "hash": "13ddfa7e9c7aca1ac44aa995f3c5f6aeacb80333",
    "shortHash": "13ddfa7",
    "author": "VastSea0",
    "date": "2026-05-28T03:14:10+03:00",
    "subject": "Refine sidebar hover behavior: adjust hover zone dimensions and delay timings",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13ddfa7e9c7aca1ac44aa995f3c5f6aeacb80333"
  },
  {
    "hash": "dfb8bb5ff56daf8d31f8c7c3144ad22e447c1a28",
    "shortHash": "dfb8bb5",
    "author": "VastSea0",
    "date": "2026-05-28T02:50:44+03:00",
    "subject": "Implement hover-triggered sidebar visibility for Hilal compact mode",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dfb8bb5ff56daf8d31f8c7c3144ad22e447c1a28"
  },
  {
    "hash": "cd6b4855169e5a472d2454461dbd352948c4a803",
    "shortHash": "cd6b485",
    "author": "VastSea0",
    "date": "2026-05-28T02:11:06+03:00",
    "subject": "Add language selection feature: enable dynamic UI localization and prompt for restart",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cd6b4855169e5a472d2454461dbd352948c4a803"
  },
  {
    "hash": "a89295498d0761251d649e0dfea873425941c576",
    "shortHash": "a892954",
    "author": "VastSea0",
    "date": "2026-05-28T00:51:03+03:00",
    "subject": "Enhance Hilal compact mode: improve sidebar visibility and hover behavior",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a89295498d0761251d649e0dfea873425941c576"
  },
  {
    "hash": "559d54e64c3c7a1b8cd09aa6ab0407748828cd9d",
    "shortHash": "559d54e",
    "author": "VastSea0",
    "date": "2026-05-28T00:17:43+03:00",
    "subject": "Add Hilal compact mode: toolbar button hides sidebar, hover to reveal",
    "body": "The toolbar sidebar button now toggles compact mode (hilal.compact.enabled\npref). In compact mode the sidebar slides off-screen and web content\nexpands to full width. Hovering near the left edge slides the sidebar\nback in as a floating overlay, matching Zen Browser compact mode UX.\n\n- Add HilalCompactMode controller to browser-sidebar.js: manages the\n  hilal-compact-mode attribute on <html>, syncs toolbar button checked\n  state, and persists via pref observer.\n- Call HilalCompactMode.init() at end of SidebarController.init().\n- CustomizableWidgets: sidebar-button onCommand now calls\n  HilalCompactMode.toggle() instead of SidebarController internals.\n- browser-sets.js: toggleSidebarKb shortcut calls HilalCompactMode.toggle().\n- sidebar.css: compact mode CSS - fixed position sidebar slides off-screen,\n  hover reveals it with opacity + transform transition and drop shadow.\n  Splitter hidden, tabbox gets full width.\n- firefox.js: add hilal.compact.enabled default pref (false).",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/559d54e64c3c7a1b8cd09aa6ab0407748828cd9d"
  },
  {
    "hash": "a243ed466a304d5be25ec030844d83cc18eb33b1",
    "shortHash": "a243ed4",
    "author": "VastSea0",
    "date": "2026-05-28T00:02:35+03:00",
    "subject": "Fix toolbar sidebar button and keyboard shortcut for Hilal sidebar",
    "body": "When sidebar.revamp is false but hilal.workspaces.enabled or\nsidebar.verticalTabs is true, SidebarState launcherVisible and\nlauncherExpanded setters were bailing out early, leaving the toolbar\nbutton and keyboard shortcut inoperative.\n\nAdd hilalWorkspacesEnabled lazy pref getter to SidebarState.sys.mjs.\nAdd #hilalEnabled getter; broaden early-return guards to only bail\nwhen neither revampEnabled nor hilalEnabled is true.\n\nExtend browser-sidebar.js init block condition to also fire when\nhilalEnabled is true so sidebar-main is imported and initializeState\nis called. Extend updateToolbarButton to use revamp UI branch for\nHilal so the button shows correct labels and expanded state.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a243ed466a304d5be25ec030844d83cc18eb33b1"
  },
  {
    "hash": "bb93580ce43505b712d8f1f060f4a1d31ebe8c30",
    "shortHash": "bb93580",
    "author": "VastSea0",
    "date": "2026-05-27T23:51:22+03:00",
    "subject": "Update sidebar layout redesign patch to make toolbar button and shortcut compatible with redesigned sidebar",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb93580ce43505b712d8f1f060f4a1d31ebe8c30"
  },
  {
    "hash": "565b925cab0dd00cbd337fae100c1d9b328b1fcd",
    "shortHash": "565b925",
    "author": "VastSea0",
    "date": "2026-05-27T23:47:32+03:00",
    "subject": "Update sidebar layout redesign patch to adaptively hide workspaces switcher when disabled",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/565b925cab0dd00cbd337fae100c1d9b328b1fcd"
  },
  {
    "hash": "4a068bfc938e704c4928de8fe31b18114ad514a9",
    "shortHash": "4a068bf",
    "author": "VastSea0",
    "date": "2026-05-27T23:32:49+03:00",
    "subject": "fix workspace pinned and group tab visibility in new sidebar",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4a068bfc938e704c4928de8fe31b18114ad514a9"
  },
  {
    "hash": "b20f88a27816df19421f9e645cb2944d7072179c",
    "shortHash": "b20f88a",
    "author": "VastSea0",
    "date": "2026-05-27T17:20:23+03:00",
    "subject": "Refactor workspace retargeting logic: remove redundant scheduling in tab open handler and improve handling for transient initial pages.",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b20f88a27816df19421f9e645cb2944d7072179c"
  },
  {
    "hash": "c07f763694e88dcee247b1494727532cc1314d04",
    "shortHash": "c07f763",
    "author": "VastSea0",
    "date": "2026-05-27T16:44:44+03:00",
    "subject": "Fix new tab button icon: remove data-l10n-id, use formatValueSync for title/aria-label",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c07f763694e88dcee247b1494727532cc1314d04"
  },
  {
    "hash": "0b29b2d04e4d333d117a0362dfc1def2ba5f67e1",
    "shortHash": "0b29b2d",
    "author": "VastSea0",
    "date": "2026-05-27T16:35:20+03:00",
    "subject": "Fix sidebar header new tab icon, remove PINLENEN heading, increase pinned favicon to 36px",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0b29b2d04e4d333d117a0362dfc1def2ba5f67e1"
  },
  {
    "hash": "17d52097c69e907f4ce0e6e97b7dc0059431b868",
    "shortHash": "17d5209",
    "author": "VastSea0",
    "date": "2026-05-27T16:27:14+03:00",
    "subject": "feat: add sidebar configuration preferences and UI logic for Hilal workspaces and custom theme settings",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/17d52097c69e907f4ce0e6e97b7dc0059431b868"
  },
  {
    "hash": "91fc2a58a2ccdd03760b907825e8656f8bd47e3c",
    "shortHash": "91fc2a5",
    "author": "VastSea0",
    "date": "2026-05-27T15:52:17+03:00",
    "subject": "merge",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91fc2a58a2ccdd03760b907825e8656f8bd47e3c"
  },
  {
    "hash": "793000c614489372756a0c3b51ae910b73d69449",
    "shortHash": "793000c",
    "author": "VastSea0",
    "date": "2026-05-27T15:32:54+03:00",
    "subject": "Implement robust dynamic built-in localization model",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/793000c614489372756a0c3b51ae910b73d69449"
  },
  {
    "hash": "8fdf433234f46c815097ca48ab371d87e86829ca",
    "shortHash": "8fdf433",
    "author": "VastSea0",
    "date": "2026-05-27T15:32:54+03:00",
    "subject": "Implement robust dynamic built-in localization model",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fdf433234f46c815097ca48ab371d87e86829ca"
  },
  {
    "hash": "e57e748924fcb80ac82fbdae8036f867dd8fac6f",
    "shortHash": "e57e748",
    "author": "VastSea0",
    "date": "2026-05-27T14:58:08+03:00",
    "subject": "docs: update localization documentation with user language selection preference details",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e57e748924fcb80ac82fbdae8036f867dd8fac6f"
  },
  {
    "hash": "7aa61e33ab6e3cd74045c058c1180d061e6da5f7",
    "shortHash": "7aa61e3",
    "author": "VastSea0",
    "date": "2026-05-27T14:57:28+03:00",
    "subject": "feat: add UI for dynamic language selection and application restart in Hilal preferences",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7aa61e33ab6e3cd74045c058c1180d061e6da5f7"
  },
  {
    "hash": "d53b7e98504c1ffc8ed8b615d84e848e562e4ccf",
    "shortHash": "d53b7e9",
    "author": "VastSea0",
    "date": "2026-05-27T14:55:19+03:00",
    "subject": "feat: implement language selection interface and update main preferences logic",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d53b7e98504c1ffc8ed8b615d84e848e562e4ccf"
  },
  {
    "hash": "59579138f5ef9577356ef290829020c36e87418b",
    "shortHash": "5957913",
    "author": "VastSea0",
    "date": "2026-05-27T14:24:28+03:00",
    "subject": "refactor: overhaul langpack patching script to support automated branding and localization overlays for all bundled languages",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/59579138f5ef9577356ef290829020c36e87418b"
  },
  {
    "hash": "288f93355e1ac0480f0b405376bf9d2a7bf36b08",
    "shortHash": "288f933",
    "author": "VastSea0",
    "date": "2026-05-27T14:24:22+03:00",
    "subject": "refactor: implement generalized langpack patching script to support arbitrary localizations and branding overlays",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/288f93355e1ac0480f0b405376bf9d2a7bf36b08"
  },
  {
    "hash": "132a706c5fd6f4087ed31caff76721d464a8a660",
    "shortHash": "132a706",
    "author": "VastSea0",
    "date": "2026-05-27T14:24:17+03:00",
    "subject": "feat: enable multi-locale support and system locale default for Hilal browser",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/132a706c5fd6f4087ed31caff76721d464a8a660"
  },
  {
    "hash": "2fbf98afdc1e7de7a41282cdeb40b41fb1df4a6c",
    "shortHash": "2fbf98a",
    "author": "VastSea0",
    "date": "2026-05-27T03:49:55+03:00",
    "subject": "feat: enable sccache for compiler caching in macOS mozconfig",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2fbf98afdc1e7de7a41282cdeb40b41fb1df4a6c"
  },
  {
    "hash": "973f7ec3f39403771be7eb7cc0b96ca6ac1f8784",
    "shortHash": "973f7ec",
    "author": "VastSea0",
    "date": "2026-05-27T03:49:43+03:00",
    "subject": "chore: enable sccache in macos build config and update turkish language pack",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/973f7ec3f39403771be7eb7cc0b96ca6ac1f8784"
  },
  {
    "hash": "d0a628980a9faab26f7c03047c29598af81449b8",
    "shortHash": "d0a6289",
    "author": "VastSea0",
    "date": "2026-05-27T03:40:39+03:00",
    "subject": "feat: add automated Turkish language pack patching to build script",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d0a628980a9faab26f7c03047c29598af81449b8"
  },
  {
    "hash": "761bdf497b4bc2244800a3f64ad036931526601c",
    "shortHash": "761bdf4",
    "author": "VastSea0",
    "date": "2026-05-27T03:40:35+03:00",
    "subject": "feat: implement patch-langpack script to inject custom strings into Turkish locale and update apply.sh to execute it",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/761bdf497b4bc2244800a3f64ad036931526601c"
  },
  {
    "hash": "3f3949a7d00ffa62f36d5d54d5f9c06c1dd146a9",
    "shortHash": "3f3949a",
    "author": "VastSea0",
    "date": "2026-05-27T03:40:29+03:00",
    "subject": "feat: add automated Turkish language pack patching for Hilal sidebar strings",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f3949a7d00ffa62f36d5d54d5f9c06c1dd146a9"
  },
  {
    "hash": "0c70a412d40e6f2172736834ed804d54bcc1cf44",
    "shortHash": "0c70a41",
    "author": "VastSea0",
    "date": "2026-05-27T03:40:25+03:00",
    "subject": "feat: add Turkish localization support for Hilal welcome screen and sidebar via automated language pack patching",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0c70a412d40e6f2172736834ed804d54bcc1cf44"
  },
  {
    "hash": "c84ac2f569ba9007057db14b56e9b9df28582908",
    "shortHash": "c84ac2f",
    "author": "VastSea0",
    "date": "2026-05-27T03:40:17+03:00",
    "subject": "feat: add Turkish language support for browser preferences, welcome screen, and sidebar via automated patching script",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c84ac2f569ba9007057db14b56e9b9df28582908"
  },
  {
    "hash": "5291221ff26d5c3a0c39e3f9bbcf011aa8e0c217",
    "shortHash": "5291221",
    "author": "VastSea0",
    "date": "2026-05-27T03:38:20+03:00",
    "subject": "chore: update Turkish language pack extension to latest version",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5291221ff26d5c3a0c39e3f9bbcf011aa8e0c217"
  },
  {
    "hash": "c46876b7880e453acc437898628d92bc0b08a13d",
    "shortHash": "c46876b",
    "author": "VastSea0",
    "date": "2026-05-27T03:30:27+03:00",
    "subject": "refactor: improve formatting and readablity of workspace preference fetching in UrlbarMuxerStandard",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c46876b7880e453acc437898628d92bc0b08a13d"
  },
  {
    "hash": "29731585768d0ad0c0826a0acfc878fa7c89584a",
    "shortHash": "2973158",
    "author": "VastSea0",
    "date": "2026-05-27T03:29:27+03:00",
    "subject": "fix: update line offset in workspace context isolation patch for UrlbarMuxerStandard.sys.mjs",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29731585768d0ad0c0826a0acfc878fa7c89584a"
  },
  {
    "hash": "3565552d0aeed7c4eaba2e685b02ead26062205c",
    "shortHash": "3565552",
    "author": "VastSea0",
    "date": "2026-05-27T03:29:18+03:00",
    "subject": "chore: update workspace isolation and sidebar layout patch files",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3565552d0aeed7c4eaba2e685b02ead26062205c"
  },
  {
    "hash": "9408102d4881288ade2f484598bc4f3257f2cb23",
    "shortHash": "9408102",
    "author": "VastSea0",
    "date": "2026-05-27T03:16:25+03:00",
    "subject": "fix: validate URI schemes for HilalBangs and sidebar navigation, and optimize workspace state caching",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9408102d4881288ade2f484598bc4f3257f2cb23"
  },
  {
    "hash": "98a80e657231d14799f5439bf95dbb8fb2bcbe64",
    "shortHash": "98a80e6",
    "author": "VastSea0",
    "date": "2026-05-27T03:05:23+03:00",
    "subject": "feat: add dedicated releases archive page with navigation state",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/98a80e657231d14799f5439bf95dbb8fb2bcbe64"
  },
  {
    "hash": "c2969807704f4260112767301bbbe895d9a7e254",
    "shortHash": "c296980",
    "author": "VastSea0",
    "date": "2026-05-27T03:00:25+03:00",
    "subject": "refactor: simplify App component by removing static FAQ data and cleaning up UI strings and logic",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c2969807704f4260112767301bbbe895d9a7e254"
  },
  {
    "hash": "6f55eabceffe0be19d816509276284a1deef5a80",
    "shortHash": "6f55eab",
    "author": "VastSea0",
    "date": "2026-05-27T02:57:47+03:00",
    "subject": "feat: add privacy initialization and custom bang preference flags",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f55eabceffe0be19d816509276284a1deef5a80"
  },
  {
    "hash": "9b5e6463876fc91023569a0efb5d4a31dc9ddd70",
    "shortHash": "9b5e646",
    "author": "VastSea0",
    "date": "2026-05-27T02:57:43+03:00",
    "subject": "feat: add hilal privacy initialization and bang customization prefs while updating extension scan scopes",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9b5e6463876fc91023569a0efb5d4a31dc9ddd70"
  },
  {
    "hash": "40e064cc24318764280aa434cd44831c242d223d",
    "shortHash": "40e064c",
    "author": "VastSea0",
    "date": "2026-05-27T02:57:39+03:00",
    "subject": "refactor: update browser patches to remove redundant URL loading logic and initialize new Hilal privacy and bang configuration preferences",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/40e064cc24318764280aa434cd44831c242d223d"
  },
  {
    "hash": "40184ec7038c89d6b076a12e4629d3b5d31325b7",
    "shortHash": "40184ec",
    "author": "VastSea0",
    "date": "2026-05-27T02:57:34+03:00",
    "subject": "refactor: update browser preferences, configure opaque backdrop fallback, and add initialization flags for Hilal features",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/40184ec7038c89d6b076a12e4629d3b5d31325b7"
  },
  {
    "hash": "0d796372ac3140eb81ffbee93307776a24efdca7",
    "shortHash": "0d79637",
    "author": "VastSea0",
    "date": "2026-05-27T02:57:30+03:00",
    "subject": "feat: implement privacy initialization, refine workspace state handling, and update browser configuration patches",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d796372ac3140eb81ffbee93307776a24efdca7"
  },
  {
    "hash": "c282ff1635f80eb95b4455c98693fd096ce3ef1c",
    "shortHash": "c282ff1",
    "author": "VastSea0",
    "date": "2026-05-27T02:56:57+03:00",
    "subject": "refactor: implement one-time privacy initialization, improve workspace state management, add transparency fallback conditions, and refine type imports in App.tsx",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c282ff1635f80eb95b4455c98693fd096ce3ef1c"
  },
  {
    "hash": "0a0985671ab92b21e06bc92e75a18f079763e623",
    "shortHash": "0a09856",
    "author": "VastSea0",
    "date": "2026-05-27T02:40:53+03:00",
    "subject": "fix: correct line number in uBlock Origin patch for consistency",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0a0985671ab92b21e06bc92e75a18f079763e623"
  },
  {
    "hash": "eb543f6ce8ccdc83497e13081966cd9f5e799c6e",
    "shortHash": "eb543f6",
    "author": "VastSea0",
    "date": "2026-05-27T02:40:15+03:00",
    "subject": "fix: remove unnecessary whitespace in workspace context isolation logic",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eb543f6ce8ccdc83497e13081966cd9f5e799c6e"
  },
  {
    "hash": "3fdc15bce24c0365dcc85c92a3cf4e058bcf32e3",
    "shortHash": "3fdc15b",
    "author": "VastSea0",
    "date": "2026-05-27T02:40:09+03:00",
    "subject": "feat: redesign sidebar layout for improved workspace management",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3fdc15bce24c0365dcc85c92a3cf4e058bcf32e3"
  },
  {
    "hash": "4d1862610c193e689f034d0792e6e7dd3467a4bd",
    "shortHash": "4d18626",
    "author": "VastSea0",
    "date": "2026-05-27T02:40:03+03:00",
    "subject": "feat: add custom bang preferences UI to Hilal Browser",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4d1862610c193e689f034d0792e6e7dd3467a4bd"
  },
  {
    "hash": "c67f3986500d07f3ec3b7fcce39f271f5b4a0a50",
    "shortHash": "c67f398",
    "author": "VastSea0",
    "date": "2026-05-27T02:39:58+03:00",
    "subject": "fix: remove unnecessary newline in uBlock Origin patch",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c67f3986500d07f3ec3b7fcce39f271f5b4a0a50"
  },
  {
    "hash": "a60c4e94bffa206f4b77bdf882cc8f4f67e71df2",
    "shortHash": "a60c4e9",
    "author": "VastSea0",
    "date": "2026-05-27T02:39:52+03:00",
    "subject": "feat: integrate Firefox-UI-Fix with dynamic settings UI",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a60c4e94bffa206f4b77bdf882cc8f4f67e71df2"
  },
  {
    "hash": "2a62a003f2ca486eca2aa5c01d9ada7c9a1ef924",
    "shortHash": "2a62a00",
    "author": "VastSea0",
    "date": "2026-05-27T02:39:46+03:00",
    "subject": "fix: update user-facing version to 0.2.0-alpha.4",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2a62a003f2ca486eca2aa5c01d9ada7c9a1ef924"
  },
  {
    "hash": "0b1d20ff7a071311d35ce9ecb380bc94458f4c09",
    "shortHash": "0b1d20f",
    "author": "VastSea0",
    "date": "2026-05-27T02:39:39+03:00",
    "subject": "feat: add dedicated Hilal settings category to preferences",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0b1d20ff7a071311d35ce9ecb380bc94458f4c09"
  },
  {
    "hash": "35d53d7b7f87d0a4d129eefbd9fa18c9c8964d2a",
    "shortHash": "35d53d7",
    "author": "VastSea0",
    "date": "2026-05-27T02:39:32+03:00",
    "subject": "fix: implement native blurred macOS chrome surfaces for Hilal Browser",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/35d53d7b7f87d0a4d129eefbd9fa18c9c8964d2a"
  },
  {
    "hash": "e1bd817fe93da17b243d909a683b6c0617f17fbe",
    "shortHash": "e1bd817",
    "author": "VastSea0",
    "date": "2026-05-27T02:29:56+03:00",
    "subject": "patches: split combined patch back into focused per-feature patches",
    "body": "Drop 0000-hilal-combined.patch (which included ~551 unrelated\nthird_party/rust Cargo.toml.orig entries) and restore the 18\nindividual focused patches from the pre-merge local branch.\n\nAlso restores the series file with proper ordering and comments.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e1bd817fe93da17b243d909a683b6c0617f17fbe"
  },
  {
    "hash": "abc8b432fb43e4f43a59b4a1224ca54835b1bb97",
    "shortHash": "abc8b43",
    "author": "VastSea0",
    "date": "2026-05-27T02:20:36+03:00",
    "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/abc8b432fb43e4f43a59b4a1224ca54835b1bb97"
  },
  {
    "hash": "65b98019115bea96e139a890b5ba71d9aeb52b09",
    "shortHash": "65b9801",
    "author": "VastSea0",
    "date": "2026-05-27T02:15:33+03:00",
    "subject": "fix: stop auto-creating workspace bookmark folders",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/65b98019115bea96e139a890b5ba71d9aeb52b09"
  },
  {
    "hash": "32a5cce9298c7bed99cc39a5fbbfaa8523718b7a",
    "shortHash": "32a5cce",
    "author": "VastSea0",
    "date": "2026-05-27T02:14:35+03:00",
    "subject": "fix: pin Firefox checkout before applying patches",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/32a5cce9298c7bed99cc39a5fbbfaa8523718b7a"
  },
  {
    "hash": "b8b799f9b06dceeace80d44a0935a526827fd2be",
    "shortHash": "b8b799f",
    "author": "VastSea0",
    "date": "2026-05-27T02:14:32+03:00",
    "subject": "fix: show Firefox base version in About Hilal",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b8b799f9b06dceeace80d44a0935a526827fd2be"
  },
  {
    "hash": "2836a3bff08936fb35cb8bfadbec2506e9eee835",
    "shortHash": "2836a3b",
    "author": "VastSea0",
    "date": "2026-05-27T02:14:29+03:00",
    "subject": "fix: separate Hilal and Firefox update versions",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2836a3bff08936fb35cb8bfadbec2506e9eee835"
  },
  {
    "hash": "23b34d70341500a005c7faa98a27940593026b56",
    "shortHash": "23b34d7",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-26T22:30:13Z",
    "subject": "docs: update changelog with Firefox upstream sync to 153.0a1",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23b34d70341500a005c7faa98a27940593026b56"
  },
  {
    "hash": "b136fd90fa54694c5e6fb65906b2b9c86a7c82da",
    "shortHash": "b136fd9",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-25T23:57:52Z",
    "subject": "fix: regenerate patches from current firefox tree state",
    "body": "Replaces all 18 individual patches with a single combined patch\ngenerated via scripts/refresh.sh (git diff HEAD against upstream).\n\nIncludes all Hilal changes: preferences pane, UI fix integration,\nTurkish locale, privacy levels, bang customization, sidebar redesign,\nand workspace context isolation.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b136fd90fa54694c5e6fb65906b2b9c86a7c82da"
  },
  {
    "hash": "bae24848178dc888461b2bb8d95bdb5609e0c6fc",
    "shortHash": "bae2484",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-26T12:39:42Z",
    "subject": "Merge pull request #16 from VastSea0/codex/flatpak-flathub-prep",
    "body": "flatpak: add Flathub-ready packaging scaffold",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bae24848178dc888461b2bb8d95bdb5609e0c6fc"
  },
  {
    "hash": "4972376c21fc7ad0fe9d684bc768c3862dc599b1",
    "shortHash": "4972376",
    "author": "VastSea0",
    "date": "2026-05-26T15:37:30+03:00",
    "subject": "flatpak: add Flathub-ready packaging scaffold",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4972376c21fc7ad0fe9d684bc768c3862dc599b1"
  },
  {
    "hash": "42ee9b330c18e95bd80d7993267e09713dd5730f",
    "shortHash": "42ee9b3",
    "author": "Muhammed Beshir",
    "date": "2026-05-26T13:21:18+03:00",
    "subject": "Enhance Firefox setup script with fast clone option",
    "body": "",
    "category": "perf",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42ee9b330c18e95bd80d7993267e09713dd5730f"
  },
  {
    "hash": "7c45ab1738e8375f22679bfca2324a1084956317",
    "shortHash": "7c45ab1",
    "author": "VastSea0",
    "date": "2026-05-26T01:42:11+03:00",
    "subject": "release: bump version to 0.2.0-alpha.4 and update changelog",
    "body": "",
    "category": "build",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c45ab1738e8375f22679bfca2324a1084956317"
  },
  {
    "hash": "a67cc2c9453332166eb661f486c9d3df74cfb9fc",
    "shortHash": "a67cc2c",
    "author": "VastSea0",
    "date": "2026-05-26T01:41:37+03:00",
    "subject": "chore: bump user-facing version to 0.2.0-alpha.4",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a67cc2c9453332166eb661f486c9d3df74cfb9fc"
  },
  {
    "hash": "a67d70f41b5cd9a0ba8d2c80eb14360324eae5c1",
    "shortHash": "a67d70f",
    "author": "VastSea0",
    "date": "2026-05-26T01:33:44+03:00",
    "subject": "fix(www): import React namespace in App.tsx to resolve typescript compilation errors",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a67d70f41b5cd9a0ba8d2c80eb14360324eae5c1"
  },
  {
    "hash": "cb82747ceb5f6cc393bcc86f80dbbe224b4bc621",
    "shortHash": "cb82747",
    "author": "VastSea0",
    "date": "2026-05-26T01:33:40+03:00",
    "subject": "fix: adjust patch 0016 to target the correct end of preferences.ftl",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb82747ceb5f6cc393bcc86f80dbbe224b4bc621"
  },
  {
    "hash": "4dda001fee2b14b66632ecb9fa2a5ec80cd1b534",
    "shortHash": "4dda001",
    "author": "VastSea0",
    "date": "2026-05-26T01:29:46+03:00",
    "subject": "docs: update audit report to version 2.0 with current release readiness assessment",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4dda001fee2b14b66632ecb9fa2a5ec80cd1b534"
  },
  {
    "hash": "465862a36a06ee9a63cbcc481904568206ba5acf",
    "shortHash": "465862a",
    "author": "VastSea0",
    "date": "2026-05-26T01:25:20+03:00",
    "subject": "docs: simplify and update audit report structure for improved clarity and release readiness assessment",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/465862a36a06ee9a63cbcc481904568206ba5acf"
  },
  {
    "hash": "2d08316bd09a726747c63e6f8cea83cc52382abf",
    "shortHash": "2d08316",
    "author": "VastSea0",
    "date": "2026-05-26T00:47:06+03:00",
    "subject": "Add smart bang fallback",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d08316bd09a726747c63e6f8cea83cc52382abf"
  },
  {
    "hash": "4e3fcf64c4587d5dae35010e67c801775112a73d",
    "shortHash": "4e3fcf6",
    "author": "VastSea0",
    "date": "2026-05-26T00:43:22+03:00",
    "subject": "Add dynamic sidebar shortcut favicons",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4e3fcf64c4587d5dae35010e67c801775112a73d"
  },
  {
    "hash": "7c3f24616d8c0a66e4f78b42e7b0086093955dee",
    "shortHash": "7c3f246",
    "author": "VastSea0",
    "date": "2026-05-26T00:16:59+03:00",
    "subject": "feat: localize all hardcoded strings in preferences panel and welcome screen (#9)",
    "body": "- Replace all hardcoded label= attributes in hilal.inc.xhtml with data-l10n-id\n- Add data-l10n-id to privacy level cards in HilalWelcome.js\n- Add comprehensive FTL strings to preferences.ftl: workspace options,\n  sidebar settings, custom shortcuts form, privacy level radios, UI\n  enhancement checkboxes\n- Add privacy level FTL strings to browser.ftl for the welcome screen\n- Regenerate 0005-hilal-l10n.patch to capture all new Fluent definitions",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c3f24616d8c0a66e4f78b42e7b0086093955dee"
  },
  {
    "hash": "d353ba1dc6ba90e173cc5d709cc45633569ff86d",
    "shortHash": "d353ba1",
    "author": "VastSea0",
    "date": "2026-05-25T23:53:43+03:00",
    "subject": "fix: prevent workspace tab operations while in customization mode (#14)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d353ba1dc6ba90e173cc5d709cc45633569ff86d"
  },
  {
    "hash": "5fddd1c0d807cc05d00a668ca171c49543ccdb56",
    "shortHash": "5fddd1c",
    "author": "VastSea0",
    "date": "2026-05-25T23:47:53+03:00",
    "subject": "feat: add workspace-specific bookmark folders and context-isolated URL filtering (#8)",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5fddd1c0d807cc05d00a668ca171c49543ccdb56"
  },
  {
    "hash": "8e6226257be069a21b990a184a3d4022855a818a",
    "shortHash": "8e62262",
    "author": "VastSea0",
    "date": "2026-05-25T23:15:36+03:00",
    "subject": "fix: use standard .js extension for relative server imports in ESM",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8e6226257be069a21b990a184a3d4022855a818a"
  },
  {
    "hash": "63ad3c98edabf0d7a8b904a0974714378628d902",
    "shortHash": "63ad3c9",
    "author": "VastSea0",
    "date": "2026-05-25T23:10:43+03:00",
    "subject": "fix: resolve Vercel ERR_MODULE_NOT_FOUND error by adding .ts extensions to relative server imports",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/63ad3c98edabf0d7a8b904a0974714378628d902"
  },
  {
    "hash": "1bd151bf94de4f270c67dce3c3a83f39984f9bb9",
    "shortHash": "1bd151b",
    "author": "VastSea0",
    "date": "2026-05-25T22:52:29+03:00",
    "subject": "feat: implement patch checksum validation in build script and reorganize Hilal preferences UI modules",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1bd151bf94de4f270c67dce3c3a83f39984f9bb9"
  },
  {
    "hash": "9848dc55cbc0a2eede8cd1e6b9015b7c5e63ad8c",
    "shortHash": "9848dc5",
    "author": "VastSea0",
    "date": "2026-05-25T20:48:29+03:00",
    "subject": "docs: add split theme preview to README.md and add interactive comparison slider to website",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9848dc55cbc0a2eede8cd1e6b9015b7c5e63ad8c"
  },
  {
    "hash": "8863ee90b599ddac7b50861532f4bbf491a438a0",
    "shortHash": "8863ee9",
    "author": "VastSea0",
    "date": "2026-05-25T20:45:55+03:00",
    "subject": "feat: add new Hilal branding assets for welcome screen preview",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8863ee90b599ddac7b50861532f4bbf491a438a0"
  },
  {
    "hash": "00e29c3edd0dc2c9cdd1833553e2ab6c950c767d",
    "shortHash": "00e29c3",
    "author": "VastSea0",
    "date": "2026-05-25T17:21:19+03:00",
    "subject": "docs: redesign README with badges, core features and centered logo",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/00e29c3edd0dc2c9cdd1833553e2ab6c950c767d"
  },
  {
    "hash": "44064b07a8a4d4fd46ebc910e8b030f223bee8b1",
    "shortHash": "44064b0",
    "author": "VastSea0",
    "date": "2026-05-25T17:03:19+03:00",
    "subject": "feat: update welcome-home-preview screenshot to reflect recent UI changes",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/44064b07a8a4d4fd46ebc910e8b030f223bee8b1"
  },
  {
    "hash": "bce11f1e4115a43a701767eda55128d4a8cc9e13",
    "shortHash": "bce11f1",
    "author": "VastSea0",
    "date": "2026-05-25T15:10:28+03:00",
    "subject": "refactor: remove legacy www-old directory and migrate backend update logic to the main www app",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bce11f1e4115a43a701767eda55128d4a8cc9e13"
  },
  {
    "hash": "1d8abc77038c13751e49c36d51bdf7b7061b81c4",
    "shortHash": "1d8abc7",
    "author": "VastSea0",
    "date": "2026-05-25T14:35:35+03:00",
    "subject": "feat: add GitHub issue templates and pull request template",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d8abc77038c13751e49c36d51bdf7b7061b81c4"
  },
  {
    "hash": "f0ee8a49c3a713faefb8f32deab95f6a4ed75e9c",
    "shortHash": "f0ee8a4",
    "author": "VastSea0",
    "date": "2026-05-25T14:27:03+03:00",
    "subject": "feat: use standardized SiDiscord icon from react-icons/si library",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f0ee8a49c3a713faefb8f32deab95f6a4ed75e9c"
  },
  {
    "hash": "42ea8b036767482dc189818cb3ace18069ecf112",
    "shortHash": "42ea8b0",
    "author": "VastSea0",
    "date": "2026-05-25T14:21:54+03:00",
    "subject": "feat: add Discord server link to landing page website",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42ea8b036767482dc189818cb3ace18069ecf112"
  },
  {
    "hash": "a01b99cd6cbd3af243733e43115a91c070ff25b5",
    "shortHash": "a01b99c",
    "author": "VastSea0",
    "date": "2026-05-25T00:46:01+03:00",
    "subject": "fix: adjust macOS window margins and eliminate stacked paddings",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a01b99cd6cbd3af243733e43115a91c070ff25b5"
  },
  {
    "hash": "3749eb1badabf5526d07818d2e03cdc5afcd3dc4",
    "shortHash": "3749eb1",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-24T21:10:44Z",
    "subject": "feat: add Vercel deployment config for www landing page",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3749eb1badabf5526d07818d2e03cdc5afcd3dc4"
  },
  {
    "hash": "b9990e94d3d0be431497d34844db410eea166a1c",
    "shortHash": "b9990e9",
    "author": "VastSea0",
    "date": "2026-05-24T23:05:18+03:00",
    "subject": "feat: add privacy level selection to welcome flow",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b9990e94d3d0be431497d34844db410eea166a1c"
  },
  {
    "hash": "7358e4ef875e0b5390ce3738f1efcaa88916a588",
    "shortHash": "7358e4e",
    "author": "VastSea0",
    "date": "2026-05-24T20:24:38+03:00",
    "subject": "feat: implement LibreWolf-aligned privacy levels and add documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7358e4ef875e0b5390ce3738f1efcaa88916a588"
  },
  {
    "hash": "33b3f0a3693b22494188b97f6b4b894df32ca759",
    "shortHash": "33b3f0a",
    "author": "VastSea0",
    "date": "2026-05-24T20:18:17+03:00",
    "subject": "refactor: integrate privacy presets and implement sidebar footer customization features",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/33b3f0a3693b22494188b97f6b4b894df32ca759"
  },
  {
    "hash": "04e7e9243324f48620e1b80acc249578ebeb3590",
    "shortHash": "04e7e92",
    "author": "VastSea0",
    "date": "2026-05-24T19:43:54+03:00",
    "subject": "fix: ensure DownloadsButton anchor exists before showing downloads panel in sidebar layout",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04e7e9243324f48620e1b80acc249578ebeb3590"
  },
  {
    "hash": "deb3ced702a876e3b0f9afe5f02cfcdfe541e83f",
    "shortHash": "deb3ced",
    "author": "VastSea0",
    "date": "2026-05-24T19:39:21+03:00",
    "subject": "fix: set sidebar background to transparent in macOS transparent chrome patch",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/deb3ced702a876e3b0f9afe5f02cfcdfe541e83f"
  },
  {
    "hash": "5a31df3fc49faebb1c9180356cc415defe788530",
    "shortHash": "5a31df3",
    "author": "VastSea0",
    "date": "2026-05-24T19:36:15+03:00",
    "subject": "refactor: set sidebar workspace rail background to transparent in layout patch",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5a31df3fc49faebb1c9180356cc415defe788530"
  },
  {
    "hash": "6d4e89f27375547439dc879afae2a5251833f179",
    "shortHash": "6d4e89f",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-24T15:49:58Z",
    "subject": "feat: control sidebar width via JS-toggled vertical-tabs attribute, guard SidebarManager visibility in workspace mode",
    "body": "- vertical-tabs attribute set on both <sidebar-main> and #sidebar-main\n- Panel content removed from DOM via when() when vertical tabs off\n- SidebarManager skips visibility change when workspaces enabled",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d4e89f27375547439dc879afae2a5251833f179"
  },
  {
    "hash": "0845e4fbe4747030a0fd45c9861489ad9c9c77f3",
    "shortHash": "0845e4f",
    "author": "VastSea0",
    "date": "2026-05-24T17:49:56+03:00",
    "subject": "www old",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0845e4fbe4747030a0fd45c9861489ad9c9c77f3"
  },
  {
    "hash": "9f3ba94e4fbe804edccdb4a7f5a52a6f3671f4f1",
    "shortHash": "9f3ba94",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-24T14:44:56Z",
    "subject": "fix: ensure vertical tabs context menu loads FTL and translates lazy l10n items",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9f3ba94e4fbe804edccdb4a7f5a52a6f3671f4f1"
  },
  {
    "hash": "7c8e780e302141f98153643ca76aa2409f605378",
    "shortHash": "7c8e780",
    "author": "VastSea0",
    "date": "2026-05-24T17:19:27+03:00",
    "subject": "chore: update dependencies and regenerate build artifacts in node_modules",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c8e780e302141f98153643ca76aa2409f605378"
  },
  {
    "hash": "b666c5dcef2ec9398f18e28d139cdd1a90eb2f15",
    "shortHash": "b666c5d",
    "author": "VastSea0",
    "date": "2026-05-24T17:09:57+03:00",
    "subject": "feat: update glass UI styling for macOS and add tab context localization support",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b666c5dcef2ec9398f18e28d139cdd1a90eb2f15"
  },
  {
    "hash": "d3b884e376c28a83dea96de51effe3dd507352d3",
    "shortHash": "d3b884e",
    "author": "VastSea0",
    "date": "2026-05-24T16:52:12+03:00",
    "subject": "fix: tolerate missing update service in browser components and update icon assets to official browser styling",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d3b884e376c28a83dea96de51effe3dd507352d3"
  },
  {
    "hash": "7913095ad9601c30d365d7e23a3c51fdf0fd97ac",
    "shortHash": "7913095",
    "author": "VastSea0",
    "date": "2026-05-24T15:32:03+03:00",
    "subject": "Hilal Browser: fix regressions in redesigned sidebar layout",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7913095ad9601c30d365d7e23a3c51fdf0fd97ac"
  },
  {
    "hash": "9e7cf906e1543080eae27d3ac3b69496aff83cbc",
    "shortHash": "9e7cf90",
    "author": "VastSea0",
    "date": "2026-05-24T15:00:56+03:00",
    "subject": "Add Hilal sidebar layout redesign patch",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9e7cf906e1543080eae27d3ac3b69496aff83cbc"
  },
  {
    "hash": "c4a4be26b15783b71fbab95a091e025a1f756071",
    "shortHash": "c4a4be2",
    "author": "VastSea0",
    "date": "2026-05-24T14:38:10+03:00",
    "subject": "refactor: simplify customization attribute selectors from [customizing=\"true\"] to [customizing]",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c4a4be26b15783b71fbab95a091e025a1f756071"
  },
  {
    "hash": "6295ad9a8b672c8fcfbada18117c497b0e8089a7",
    "shortHash": "6295ad9",
    "author": "VastSea0",
    "date": "2026-05-24T14:06:57+03:00",
    "subject": "Fix JavaScript resource error by removing redundant Services imports in HilalBangs",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6295ad9a8b672c8fcfbada18117c497b0e8089a7"
  },
  {
    "hash": "cc323256c9f79dffa395410dd42d8e276362ef85",
    "shortHash": "cc32325",
    "author": "VastSea0",
    "date": "2026-05-24T14:04:41+03:00",
    "subject": "Implement missing UI and logic for Bangs customization settings page",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc323256c9f79dffa395410dd42d8e276362ef85"
  },
  {
    "hash": "9a7752ff30ea78cd5eda54ef1c2a10f977052810",
    "shortHash": "9a7752f",
    "author": "VastSea0",
    "date": "2026-05-24T03:39:05+03:00",
    "subject": "Fix sorting order of HilalBangs in moz.build to satisfy build system",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9a7752ff30ea78cd5eda54ef1c2a10f977052810"
  },
  {
    "hash": "2ff1154c8fbae7600845faa0f4fbc8c6316e0cb3",
    "shortHash": "2ff1154",
    "author": "VastSea0",
    "date": "2026-05-24T03:37:14+03:00",
    "subject": "Fix patch application issues for privacy levels and bang customization",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ff1154c8fbae7600845faa0f4fbc8c6316e0cb3"
  },
  {
    "hash": "2a59976dbe21b8ec710ad571f7eede645c57d215",
    "shortHash": "2a59976",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-24T00:14:43Z",
    "subject": "feat: add Hilal Browser settings category to preferences with workspace controls",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2a59976dbe21b8ec710ad571f7eede645c57d215"
  },
  {
    "hash": "04bac0c3c03026e23473aa1f8ae986a0e4aa6d1a",
    "shortHash": "04bac0c",
    "author": "Egehan KAHRAMAN",
    "date": "2026-05-24T00:13:14Z",
    "subject": "feat: add bang customization settings UI and shared HilalBangs module",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04bac0c3c03026e23473aa1f8ae986a0e4aa6d1a"
  },
  {
    "hash": "0c3930e9209d4f62134046b06b153e2b6f61a58e",
    "shortHash": "0c3930e",
    "author": "VastSea0",
    "date": "2026-05-24T02:11:20+03:00",
    "subject": "fix: prevent preferences from crashing when application update services are missing",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0c3930e9209d4f62134046b06b153e2b6f61a58e"
  },
  {
    "hash": "acb50c61c8feecc291c697f0b33522636277a769",
    "shortHash": "acb50c6",
    "author": "VastSea0",
    "date": "2026-05-24T02:10:00+03:00",
    "subject": "feat: implement browser update infrastructure with XML endpoint, release UI, and platform-specific data handling",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/acb50c61c8feecc291c697f0b33522636277a769"
  },
  {
    "hash": "78b386903df6a560ed0e04c2e1e6d593a08b696d",
    "shortHash": "78b3869",
    "author": "VastSea0",
    "date": "2026-05-24T02:06:05+03:00",
    "subject": "chore: upgrade to Next.js 16 and React 19, update TypeScript configuration, and implement async params for next-intl",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b386903df6a560ed0e04c2e1e6d593a08b696d"
  },
  {
    "hash": "26bdd5c9168a62a01a7eed88a9f43e196984407e",
    "shortHash": "26bdd5c",
    "author": "VastSea0",
    "date": "2026-05-24T02:05:53+03:00",
    "subject": "chore: upgrade website to Next.js 16/React 19, refactor middleware, and enhance browser UI transparency patches",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/26bdd5c9168a62a01a7eed88a9f43e196984407e"
  },
  {
    "hash": "83f2f0c3f7c9ec9f1877a89b1ae6afc2dc79b343",
    "shortHash": "83f2f0c",
    "author": "VastSea0",
    "date": "2026-05-24T02:00:56+03:00",
    "subject": "update pathces",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/83f2f0c3f7c9ec9f1877a89b1ae6afc2dc79b343"
  },
  {
    "hash": "5c4a26a2c7a3cbde332cfbc643980de995995796",
    "shortHash": "5c4a26a",
    "author": "VastSea0",
    "date": "2026-05-24T01:55:59+03:00",
    "subject": "feat: enable desktop application updater with custom policy and MAR build script",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c4a26a2c7a3cbde332cfbc643980de995995796"
  },
  {
    "hash": "4bd5d430c9274d7d6e1fe64cdcf02a28b94d8720",
    "shortHash": "4bd5d43",
    "author": "VastSea0",
    "date": "2026-05-24T01:50:52+03:00",
    "subject": "docs: update hilal browser audit report findings",
    "body": "",
    "category": "docs",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4bd5d430c9274d7d6e1fe64cdcf02a28b94d8720"
  },
  {
    "hash": "e91a73637dd999febd40c9962016041f0db2d706",
    "shortHash": "e91a736",
    "author": "VastSea0",
    "date": "2026-05-24T01:42:43+03:00",
    "subject": "feat: add configurable privacy levels to preferences with workspace-specific enforcement",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e91a73637dd999febd40c9962016041f0db2d706"
  },
  {
    "hash": "d807f2a4b4315ba20f34e723cc10622206e6eaaf",
    "shortHash": "d807f2a",
    "author": "VastSea0",
    "date": "2026-05-24T01:42:36+03:00",
    "subject": "update report",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d807f2a4b4315ba20f34e723cc10622206e6eaaf"
  },
  {
    "hash": "bbc99a93c1931e1f9afe6c6a37df9985cd6ab7e6",
    "shortHash": "bbc99a9",
    "author": "VastSea0",
    "date": "2026-05-24T01:10:27+03:00",
    "subject": "fix(patches): correct line count in 0008 uBlock patch hunk header",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbc99a93c1931e1f9afe6c6a37df9985cd6ab7e6"
  },
  {
    "hash": "d866552661c9af6c61aac04bd0ee46dc68e1dd61",
    "shortHash": "d866552",
    "author": "VastSea0",
    "date": "2026-05-24T01:08:41+03:00",
    "subject": "feat: set version to 0.2.0-alpha.3 and update changelog",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d866552661c9af6c61aac04bd0ee46dc68e1dd61"
  },
  {
    "hash": "d143f3241b8a58ba3a52a54ffe2e2ed6efe65866",
    "shortHash": "d143f32",
    "author": "VastSea0",
    "date": "2026-05-23T23:16:21+03:00",
    "subject": "chore: initialize test profile and add preference reorganization scripts",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d143f3241b8a58ba3a52a54ffe2e2ed6efe65866"
  },
  {
    "hash": "17a4b9fc097b894b6063a5291cf3165b021e4080",
    "shortHash": "17a4b9f",
    "author": "VastSea0",
    "date": "2026-05-23T23:03:23+03:00",
    "subject": "feat: initialize browser test profile and add preferences reorganization scaffold",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/17a4b9fc097b894b6063a5291cf3165b021e4080"
  },
  {
    "hash": "8546df1fce94f6de6cdc92789e3fb38b5c19c605",
    "shortHash": "8546df1",
    "author": "VastSea0",
    "date": "2026-05-23T22:50:50+03:00",
    "subject": "refactor: update Hilal workspace preferences and UI patches with associated test profile artifacts",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8546df1fce94f6de6cdc92789e3fb38b5c19c605"
  },
  {
    "hash": "23a798adda2b180aadce5e30082fed22a231d053",
    "shortHash": "23a798a",
    "author": "VastSea0",
    "date": "2026-05-23T22:11:39+03:00",
    "subject": "feat: initialize browser test profile and add audit report with workspace patch updates",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23a798adda2b180aadce5e30082fed22a231d053"
  },
  {
    "hash": "78b7c6e2060fd29948e59a9f8699713211e89bfa",
    "shortHash": "78b7c6e",
    "author": "VastSea0",
    "date": "2026-05-22T22:09:27+03:00",
    "subject": "fix(welcome): resolve layout rendering and branding logo in welcome screen",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b7c6e2060fd29948e59a9f8699713211e89bfa"
  },
  {
    "hash": "e729e652b2e35a0b58fc3f8a308feb188371714e",
    "shortHash": "e729e65",
    "author": "VastSea0",
    "date": "2026-05-22T21:53:48+03:00",
    "subject": "Revert \"ui: center Awesomebar on New Tab, add copy-url button with feedback, hide empty tab groups\"",
    "body": "This reverts commit e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e729e652b2e35a0b58fc3f8a308feb188371714e"
  },
  {
    "hash": "e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428",
    "shortHash": "e57d18e",
    "author": "VastSea0",
    "date": "2026-05-22T21:25:31+03:00",
    "subject": "ui: center Awesomebar on New Tab, add copy-url button with feedback, hide empty tab groups",
    "body": "- HilalWorkspaces.js: add initNewTabCentering() to set/remove has-newtab-open\n  on the root element on tab select and navigation events; add gHilalBrowser\n  with copyCurrentURL() that uses nsIClipboardHelper and shows ConfirmationHint\n- hilal-ui-fix.css: position #urlbar-container fixed at 35vh when has-newtab-open\n  is set; shift center right by half sidebar width when navbar.as_sidebar is on;\n  style #urlbar with rounded corners and shadow; fade non-urlbar toolbar items;\n  hide tab-group[hidden=true]; style copy-url button and its copied state\n- patches/0001: add copy-url-button-box hbox after star-button-box in XUL",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428"
  },
  {
    "hash": "afe30dc6f584640f7ba05161a4cf4948fabd8206",
    "shortHash": "afe30dc",
    "author": "VastSea0",
    "date": "2026-05-22T21:01:42+03:00",
    "subject": "welcome: rewrite overlay to cover full chrome, redesign UI",
    "body": "",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/afe30dc6f584640f7ba05161a4cf4948fabd8206"
  },
  {
    "hash": "80562ac2f39b78c3985d023c3f034c13fcf982b1",
    "shortHash": "80562ac",
    "author": "VastSea0",
    "date": "2026-05-22T20:41:58+03:00",
    "subject": "fix startup sessionstore crash and SVG icon path issues",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/80562ac2f39b78c3985d023c3f034c13fcf982b1"
  },
  {
    "hash": "965e57ce4ad0e05bf3d8d586324efaf0b542119b",
    "shortHash": "965e57c",
    "author": "VastSea0",
    "date": "2026-05-22T20:35:27+03:00",
    "subject": "modularize workspaces code and add premium onboarding welcome screen",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/965e57ce4ad0e05bf3d8d586324efaf0b542119b"
  },
  {
    "hash": "67b671f13353839f77325b50dea0b05cdb62fc79",
    "shortHash": "67b671f",
    "author": "VastSea0",
    "date": "2026-05-22T20:22:09+03:00",
    "subject": "feat: implement premium onboarding welcome screen overlay for first run",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67b671f13353839f77325b50dea0b05cdb62fc79"
  },
  {
    "hash": "b0c8f83c470d8daed342ff10ad6921f5b142838a",
    "shortHash": "b0c8f83",
    "author": "VastSea0",
    "date": "2026-05-22T20:09:19+03:00",
    "subject": "patches: Prevent unknown bangs from redirecting to DuckDuckGo",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0c8f83c470d8daed342ff10ad6921f5b142838a"
  },
  {
    "hash": "0e51908a372dc15fad905cd1cfbb173af5864741",
    "shortHash": "0e51908",
    "author": "VastSea0",
    "date": "2026-05-22T20:09:17+03:00",
    "subject": "workspaces: Harden deletion by explicitly purging container site data",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0e51908a372dc15fad905cd1cfbb173af5864741"
  },
  {
    "hash": "689fe898956c37c35bd46ef2b3ef9f7e0ea2b9e9",
    "shortHash": "689fe89",
    "author": "VastSea0",
    "date": "2026-05-22T20:09:16+03:00",
    "subject": "scripts: Pin uBlock Origin to 1.57.2 and add checksum verification",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/689fe898956c37c35bd46ef2b3ef9f7e0ea2b9e9"
  },
  {
    "hash": "b3536a297a2ded965f56d966500a78aeda250802",
    "shortHash": "b3536a2",
    "author": "VastSea0",
    "date": "2026-05-22T20:09:13+03:00",
    "subject": "www: Update Next.js, next-intl, and postcss to resolve security vulnerabilities",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b3536a297a2ded965f56d966500a78aeda250802"
  },
  {
    "hash": "da068a9caadfb85137109c9b502644522521b664",
    "shortHash": "da068a9",
    "author": "VastSea0",
    "date": "2026-05-22T19:42:56+03:00",
    "subject": "Revert \"feat(ui): center and auto-focus Awesomebar on New Tab page (closes #5)\"",
    "body": "This reverts commit a54903c9b34b30b832daf6b36dbf97d989991168.",
    "category": "style",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da068a9caadfb85137109c9b502644522521b664"
  },
  {
    "hash": "96a3b57791d9bb290b8098c4bea24837ea849b5f",
    "shortHash": "96a3b57",
    "author": "VastSea0",
    "date": "2026-05-22T19:42:56+03:00",
    "subject": "Revert \"feat(ui): add dedicated Copy URL button in URL bar (closes #6)\"",
    "body": "This reverts commit a4aad20ba2fe251922e9fcbc41bd131e2d507e41.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/96a3b57791d9bb290b8098c4bea24837ea849b5f"
  },
  {
    "hash": "a4aad20ba2fe251922e9fcbc41bd131e2d507e41",
    "shortHash": "a4aad20",
    "author": "VastSea0",
    "date": "2026-05-20T22:12:44+03:00",
    "subject": "feat(ui): add dedicated Copy URL button in URL bar (closes #6)",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4aad20ba2fe251922e9fcbc41bd131e2d507e41"
  },
  {
    "hash": "a54903c9b34b30b832daf6b36dbf97d989991168",
    "shortHash": "a54903c",
    "author": "VastSea0",
    "date": "2026-05-20T22:09:25+03:00",
    "subject": "feat(ui): center and auto-focus Awesomebar on New Tab page (closes #5)",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a54903c9b34b30b832daf6b36dbf97d989991168"
  },
  {
    "hash": "d18a2116f228c0297c2cba445fe9a850a9a4e96a",
    "shortHash": "d18a211",
    "author": "VastSea0",
    "date": "2026-05-20T22:06:56+03:00",
    "subject": "fix(workspaces): collapse empty tab groups in workspace view (closes #4)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d18a2116f228c0297c2cba445fe9a850a9a4e96a"
  },
  {
    "hash": "b20703e004fcb278b2013e4ca1c741d48c8bebb9",
    "shortHash": "b20703e",
    "author": "VastSea0",
    "date": "2026-05-20T21:04:39+03:00",
    "subject": "fix(uifix): use native media query pref syntax to prevent CSS discard (closes #3)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b20703e004fcb278b2013e4ca1c741d48c8bebb9"
  },
  {
    "hash": "354c214cc6b38e5f7e6fc669fa83907813e5ed9b",
    "shortHash": "354c214",
    "author": "VastSea0",
    "date": "2026-05-20T16:50:21+03:00",
    "subject": "fix(ublock): enable automatic startup scanning and loading for pre-installed extensions (closes #2)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/354c214cc6b38e5f7e6fc669fa83907813e5ed9b"
  },
  {
    "hash": "b99a468a0f1762069e81bc48b43639899efb8f4e",
    "shortHash": "b99a468",
    "author": "VastSea0",
    "date": "2026-05-20T14:12:19+03:00",
    "subject": "fix(workspaces): prevent retargeting privileged browser schemes (closes #1)",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b99a468a0f1762069e81bc48b43639899efb8f4e"
  },
  {
    "hash": "8e6e2d0034bc62561f002d8cbf4a43dfea82779c",
    "shortHash": "8e6e2d0",
    "author": "VastSea0",
    "date": "2026-05-20T12:55:10+03:00",
    "subject": "feat: integrate Firefox-UI-Fix with dynamic settings UI",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8e6e2d0034bc62561f002d8cbf4a43dfea82779c"
  },
  {
    "hash": "7867c7f03c85f35d2c69bee9876e24e352f59404",
    "shortHash": "7867c7f",
    "author": "VastSea0",
    "date": "2026-05-19T23:46:00+03:00",
    "subject": "Add missing dsstore to Hilal branding overlay",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7867c7f03c85f35d2c69bee9876e24e352f59404"
  },
  {
    "hash": "2e20966b2f8a88bc302afabc4a61470c40a3ae2a",
    "shortHash": "2e20966",
    "author": "VastSea0",
    "date": "2026-05-19T23:44:51+03:00",
    "subject": "Fix macOS packaging openrsync dylib copy issue",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e20966b2f8a88bc302afabc4a61470c40a3ae2a"
  },
  {
    "hash": "4385d0b998b31f32ed1900f80655fd6a9f8b5ec6",
    "shortHash": "4385d0b",
    "author": "VastSea0",
    "date": "2026-05-19T23:01:11+03:00",
    "subject": "feat: add Android build configuration files, automation script, and documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4385d0b998b31f32ed1900f80655fd6a9f8b5ec6"
  },
  {
    "hash": "55ad1ec20c040c3356905aa5bf9472c9c300822d",
    "shortHash": "55ad1ec",
    "author": "VastSea0",
    "date": "2026-05-19T22:25:14+03:00",
    "subject": "feat: move build/package workflows to local build scripts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/55ad1ec20c040c3356905aa5bf9472c9c300822d"
  },
  {
    "hash": "c9111ebe3a60cd97d8ff0287c4b9a242ef50dd3c",
    "shortHash": "c9111eb",
    "author": "VastSea0",
    "date": "2026-05-19T22:22:28+03:00",
    "subject": "feat: set version to 0.2.0-alpha.2 and add changelog",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c9111ebe3a60cd97d8ff0287c4b9a242ef50dd3c"
  },
  {
    "hash": "89c4dc87b07a60f4b38d9684bd77abe3685ed609",
    "shortHash": "89c4dc8",
    "author": "VastSea0",
    "date": "2026-05-19T22:15:06+03:00",
    "subject": "feat: pre-install uBlock Origin by default",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/89c4dc87b07a60f4b38d9684bd77abe3685ed609"
  },
  {
    "hash": "c81914464d4b258c8594922012734b2f6895b93c",
    "shortHash": "c819144",
    "author": "VastSea0",
    "date": "2026-05-19T22:07:40+03:00",
    "subject": "feat: add browser-wide Bangs! support",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c81914464d4b258c8594922012734b2f6895b93c"
  },
  {
    "hash": "73951333f348014a9e5d1e37066ef4f4ac31006f",
    "shortHash": "7395133",
    "author": "VastSea0",
    "date": "2026-05-19T22:03:45+03:00",
    "subject": "Hide workspace names in the sidebar under all conditions",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73951333f348014a9e5d1e37066ef4f4ac31006f"
  },
  {
    "hash": "945a7e7c1413d4bd70e42498992afa6e7e228e70",
    "shortHash": "945a7e7",
    "author": "VastSea0",
    "date": "2026-05-19T22:01:33+03:00",
    "subject": "Add setting to toggle public tab groups visibility in workspaces",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/945a7e7c1413d4bd70e42498992afa6e7e228e70"
  },
  {
    "hash": "148e4a683b1130a081e5492e2ec5a567192a40af",
    "shortHash": "148e4a6",
    "author": "VastSea0",
    "date": "2026-05-19T21:45:50+03:00",
    "subject": "Add preference for public vs workspace-specific pinned tabs",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/148e4a683b1130a081e5492e2ec5a567192a40af"
  },
  {
    "hash": "bb9f73f5d6baf1e51fad93526af30136287627ce",
    "shortHash": "bb9f73f",
    "author": "VastSea0",
    "date": "2026-05-19T21:36:49+03:00",
    "subject": "fix(workspaces): load about:newtab directly for new empty tabs when container retargeting",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb9f73f5d6baf1e51fad93526af30136287627ce"
  },
  {
    "hash": "7d25c067ca55af214e452b12bc7927a0022d8583",
    "shortHash": "7d25c06",
    "author": "VastSea0",
    "date": "2026-05-19T21:30:37+03:00",
    "subject": "feat(workspaces): remove tab count badge indicator from active workspace",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d25c067ca55af214e452b12bc7927a0022d8583"
  },
  {
    "hash": "5cc9f481ccd8f6a53bbe24f61c90b5c73c85b31e",
    "shortHash": "5cc9f48",
    "author": "VastSea0",
    "date": "2026-05-19T21:28:38+03:00",
    "subject": "feat(workspaces): restrict workspace bar to single horizontal row with fading scrollable layout",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5cc9f481ccd8f6a53bbe24f61c90b5c73c85b31e"
  },
  {
    "hash": "df746f715d188cd326d534dd8cdd56468638f05f",
    "shortHash": "df746f7",
    "author": "VastSea0",
    "date": "2026-05-19T21:20:54+03:00",
    "subject": "feat(workspaces): switch to emoji picker and hide label for inactive workspaces",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/df746f715d188cd326d534dd8cdd56468638f05f"
  },
  {
    "hash": "72d7884b032d283e142b74c2daacffc51276a14e",
    "shortHash": "72d7884",
    "author": "VastSea0",
    "date": "2026-05-19T19:51:18+03:00",
    "subject": "feat: extract logo into component and apply new visual styling across website components",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/72d7884b032d283e142b74c2daacffc51276a14e"
  },
  {
    "hash": "ddec1246099452b227280fc59bd98fe1fd2ab103",
    "shortHash": "ddec124",
    "author": "VastSea0",
    "date": "2026-05-19T19:46:32+03:00",
    "subject": "feat: initialize project structure with Next.js, Tailwind CSS, and internationalization support",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ddec1246099452b227280fc59bd98fe1fd2ab103"
  },
  {
    "hash": "67b12ca5cef43e256fe2e6cbc47e9292f3225015",
    "shortHash": "67b12ca",
    "author": "VastSea0",
    "date": "2026-05-19T19:13:42+03:00",
    "subject": "refactor: improve Hilal workspace data management with structured validation and container integration",
    "body": "",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67b12ca5cef43e256fe2e6cbc47e9292f3225015"
  },
  {
    "hash": "2ca927d11c3382a8ddf5391d81e5a8451bded934",
    "shortHash": "2ca927d",
    "author": "VastSea0",
    "date": "2026-05-15T19:46:53+03:00",
    "subject": "Drop BrandShortName/BrandProductName from hilal NSIS branding",
    "body": "These are defined by Mozilla's defines.nsi.in (BrandShortName from\nMOZ_APP_DISPLAYNAME, BrandProductName hardcoded). Defining them in\nbranding.nsi as well causes the Windows installer build to abort with:\n\n  !define: \"BrandProductName\" already defined!\n  !include: error in script: \"defines.nsi\" on line 26\n\nuninstaller.nsi/installer.nsi/stub.nsh include branding.nsi before\ndefines.nsi, so the redefinition is fatal. BrandShortName ends up as\n\"Hilal Browser\" via MOZ_APP_DISPLAYNAME; BrandProductName falls back\nto the upstream \"Firefox\" string in the stub installer dialog and\nwill be polished separately if needed.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ca927d11c3382a8ddf5391d81e5a8451bded934"
  },
  {
    "hash": "af2994275ee2172b6427799d14459c269b40abb6",
    "shortHash": "af29942",
    "author": "VastSea0",
    "date": "2026-05-15T19:40:36+03:00",
    "subject": "Add stubinstaller assets to hilal branding overlay",
    "body": "The Windows stub installer (helper.exe) needs bgstub.jpg and the two\ninstaller-page CSS files. Mirror them from the official branding so the\nNSIS-driven installer build can complete on Windows.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af2994275ee2172b6427799d14459c269b40abb6"
  },
  {
    "hash": "b122b99915ae2eb49ac07deac2419b53d44b28a8",
    "shortHash": "b122b99",
    "author": "VastSea0",
    "date": "2026-05-15T19:37:22+03:00",
    "subject": "Drop hilal-workspaces.css from workspaces patch",
    "body": "The HilalWorkspaces.js component injects its own styles into a Shadow\nDOM via _getCSS(), so no separate stylesheet ever needed to be\nregistered in jar.mn. The reference to a non-existent\ncontent/hilal/hilal-workspaces.css broke the misc tier of the build\nwith:\n\n  RuntimeError: File 'content/hilal/hilal-workspaces.css' not found in\n  .../browser/base, .../obj-.../browser/base",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b122b99915ae2eb49ac07deac2419b53d44b28a8"
  },
  {
    "hash": "73353efeb6b4aa53e0180cdd8a5e8a21445d73bc",
    "shortHash": "73353ef",
    "author": "VastSea0",
    "date": "2026-05-15T19:28:25+03:00",
    "subject": "Replace libwebrtc unified-prefix patch with full goog_cc_scream removal",
    "body": "The previous FILES_PER_UNIFIED_FILE=1 workaround did not fix the\nunderlying mozmake-on-Windows issue: even with a non-unified .obj name,\nmozmake still cannot resolve the obj path during xul.dll link, despite\nthe .obj existing on disk and the path being well under MAX_PATH.\n\nDrop the gn directory from libwebrtc DIRS and stop using\nGoogCcScreamNetworkController in goog_cc_factory.cc; the default\nGoogCcNetworkController fallback handles the affected experimental\nmodes.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73353efeb6b4aa53e0180cdd8a5e8a21445d73bc"
  },
  {
    "hash": "4a2939ccbf7d237e7d5cd1c6ab4a63550afd616d",
    "shortHash": "4a2939c",
    "author": "VastSea0",
    "date": "2026-05-15T18:03:52+03:00",
    "subject": "Add patch to avoid libwebrtc unified-prefix collision on Windows",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4a2939ccbf7d237e7d5cd1c6ab4a63550afd616d"
  },
  {
    "hash": "447517f681986a997e84217c4219ef11a0e7f822",
    "shortHash": "447517f",
    "author": "VastSea0",
    "date": "2026-05-14T14:57:51+03:00",
    "subject": "Add MozillaBuild and Python 3.11/3.12 detection to Windows scripts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/447517f681986a997e84217c4219ef11a0e7f822"
  },
  {
    "hash": "f550fb47493a1ef607e4eeebe078421f39b83788",
    "shortHash": "f550fb4",
    "author": "VastSea0",
    "date": "2026-05-14T14:52:21+03:00",
    "subject": "Fix Join-Path and Resolve-Path for PowerShell 5.1 compatibility",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f550fb47493a1ef607e4eeebe078421f39b83788"
  },
  {
    "hash": "25ddfb25cf9bc6ab80a48f4e62184ab9fdbcb6aa",
    "shortHash": "25ddfb2",
    "author": "VastSea0",
    "date": "2026-05-14T14:50:54+03:00",
    "subject": "Use manual argument parsing and fix python mach invocation in build-windows.ps1",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/25ddfb25cf9bc6ab80a48f4e62184ab9fdbcb6aa"
  },
  {
    "hash": "30e7d3d22a9cb2df27626b0388a956b9cf0d7936",
    "shortHash": "30e7d3d",
    "author": "VastSea0",
    "date": "2026-05-14T14:47:41+03:00",
    "subject": "Add catch-all parameter to build-windows.ps1 for stray args from npm/cmd",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/30e7d3d22a9cb2df27626b0388a956b9cf0d7936"
  },
  {
    "hash": "172cda75b8c61d38775e17e49358e7c2c2a5cb09",
    "shortHash": "172cda7",
    "author": "VastSea0",
    "date": "2026-05-14T14:42:10+03:00",
    "subject": "Pass --no-symlinks to apply.sh on Windows to avoid python3 dependency",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/172cda75b8c61d38775e17e49358e7c2c2a5cb09"
  },
  {
    "hash": "f69efadebccabb215b911fcf615467a9a2242122",
    "shortHash": "f69efad",
    "author": "VastSea0",
    "date": "2026-05-14T14:40:06+03:00",
    "subject": "Add .gitattributes to force LF line endings on patches and shell scripts",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f69efadebccabb215b911fcf615467a9a2242122"
  },
  {
    "hash": "08d8292b2eda2c38dbd486ef945cbc6bb7963649",
    "shortHash": "08d8292",
    "author": "VastSea0",
    "date": "2026-05-14T14:36:07+03:00",
    "subject": "Make apply.sh and refresh.sh work without rsync on Windows",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/08d8292b2eda2c38dbd486ef945cbc6bb7963649"
  },
  {
    "hash": "8517839019a5d1e6718fc6dc884f4f0e78395470",
    "shortHash": "8517839",
    "author": "VastSea0",
    "date": "2026-05-14T14:34:53+03:00",
    "subject": "Fix path handling in Windows build script for Git Bash compatibility",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8517839019a5d1e6718fc6dc884f4f0e78395470"
  },
  {
    "hash": "ce68b73eb628fa70e53f8a2e1309adbeb9d7acad",
    "shortHash": "ce68b73",
    "author": "VastSea0",
    "date": "2026-05-14T14:15:39+03:00",
    "subject": "Add Windows PowerShell build scripts and npm entry points",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ce68b73eb628fa70e53f8a2e1309adbeb9d7acad"
  },
  {
    "hash": "b4497ebd44c3006847c72a7ef71112e4c6000b01",
    "shortHash": "b4497eb",
    "author": "VastSea0",
    "date": "2026-05-14T13:57:25+03:00",
    "subject": "Add Windows build documentation",
    "body": "Adds docs/BUILD-WINDOWS.md with prerequisites, build steps, packaging,\nand common issues for building Hilal Browser on Windows. Also updates\nREADME.md to reference the new doc.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b4497ebd44c3006847c72a7ef71112e4c6000b01"
  },
  {
    "hash": "6518bec1ca9a45265a61c814a6b028339d805c2a",
    "shortHash": "6518bec",
    "author": "VastSea0",
    "date": "2026-05-14T13:57:15+03:00",
    "subject": "Fix corrupted 0004-hilal-preferences.patch",
    "body": "Regenerate from the actual Firefox tree to fix the malformed diff\nthat caused 'corrupt patch at line 36' during apply.",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6518bec1ca9a45265a61c814a6b028339d805c2a"
  },
  {
    "hash": "3c8c7f0492bba294fcf9644f5275349b61f031f7",
    "shortHash": "3c8c7f0",
    "author": "VastSea0",
    "date": "2026-05-14T10:29:44+03:00",
    "subject": "Add Windows build to release CI workflow",
    "body": "Include windows-latest in the build matrix with the correct artifact\nglob for .zip packages, and add the bootstrap step.",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3c8c7f0492bba294fcf9644f5275349b61f031f7"
  },
  {
    "hash": "bd0ca4d8560e7d30b42fae8c5fe527048a478ba9",
    "shortHash": "bd0ca4d",
    "author": "VastSea0",
    "date": "2026-05-14T00:37:18+03:00",
    "subject": "Add agent workflow documentation",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd0ca4d8560e7d30b42fae8c5fe527048a478ba9"
  },
  {
    "hash": "dc16f888476731289ac01c3da25e7c6957003b70",
    "shortHash": "dc16f88",
    "author": "VastSea0",
    "date": "2026-05-14T00:35:49+03:00",
    "subject": "Add CI/CD build pipeline and cross-platform mozconfigs",
    "body": "- GitHub Actions workflow for Linux and macOS release builds\n- Pinned Firefox commit (FIREFOX_COMMIT) for reproducible builds\n- Base + per-platform mozconfigs with Hilal branding\n- Add --no-symlinks flag to apply.sh for Windows CI compatibility",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dc16f888476731289ac01c3da25e7c6957003b70"
  },
  {
    "hash": "0f43be7cbba3d08c1c152ece4c3ea144bcc0c941",
    "shortHash": "0f43be7",
    "author": "VastSea0",
    "date": "2026-05-14T00:35:41+03:00",
    "subject": "Workspace fixes and cleanup",
    "body": "- Remove unused hilal-workspaces.css and its patch references\n- Localize preferences UI with Fluent strings (hilal-l10n.patch)\n- Add data-l10n-id attributes and async l10n formatting in preferences\n- Update HilalWorkspaces.js with improvements",
    "category": "refactor",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0f43be7cbba3d08c1c152ece4c3ea144bcc0c941"
  },
  {
    "hash": "dda9dbad24b0269cf467b37a613414e30a552f5c",
    "shortHash": "dda9dba",
    "author": "VastSea0",
    "date": "2026-05-14T00:10:44+03:00",
    "subject": "Add Hilal workspace system with emoji support",
    "body": "Implements a workspace switcher injected into the sidebar-main shadow DOM,\nsitting above the tools row. Workspaces use Firefox native tab hide/show API.\n\n- Icon-only buttons matching moz-button ghost style (size, tokens, hover/active)\n- Collapsed sidebar: single column; expanded: horizontal wrapping row\n- Right-click any workspace to edit name/emoji or delete\n- + button to create new workspaces\n- Creation/edit dialog using native panel tokens and moz-button elements\n- 50-emoji picker grid with name input and keyboard shortcuts\n- Workspace data persisted via hilal.workspaces.data pref\n- Tab assignment tracked via SessionStore custom values\n- Hilal Browser section in about:preferences with enable toggle and reset\n- apply.sh now symlinks prefs/ files so edits are live without re-running it",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dda9dbad24b0269cf467b37a613414e30a552f5c"
  },
  {
    "hash": "8b87a9f5945f189a7886f8a309bc0f189d69d912",
    "shortHash": "8b87a9f",
    "author": "VastSea0",
    "date": "2026-05-13T21:18:43+03:00",
    "subject": "Refine Hilal native macOS vibrancy implementation",
    "body": "Update patch to use proper NSVisualEffectView blur instead of CSS backdrop-filter fallbacks, improve glass opacity values, and add WebRender opaque-backdrop fallback for better rendering.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8b87a9f5945f189a7886f8a309bc0f189d69d912"
  },
  {
    "hash": "897016d3c9f329b9e5ae7317953db26acb2cb88e",
    "shortHash": "897016d",
    "author": "VastSea0",
    "date": "2026-05-13T18:01:28+03:00",
    "subject": "Add native blur layer for Hilal glass",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/897016d3c9f329b9e5ae7317953db26acb2cb88e"
  },
  {
    "hash": "e146874b421d6472c3f8f00748abd569387fc6cf",
    "shortHash": "e146874",
    "author": "VastSea0",
    "date": "2026-05-13T17:53:54+03:00",
    "subject": "Tune Hilal macOS glass readability",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e146874b421d6472c3f8f00748abd569387fc6cf"
  },
  {
    "hash": "70b3ae86deb3624f6e69a95ad068632f512cfd3c",
    "shortHash": "70b3ae8",
    "author": "VastSea0",
    "date": "2026-05-13T17:48:01+03:00",
    "subject": "Use native macOS vibrancy for Hilal chrome",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/70b3ae86deb3624f6e69a95ad068632f512cfd3c"
  },
  {
    "hash": "083100aceb3fc5ecae7195e0ee47a30993b22ec9",
    "shortHash": "083100a",
    "author": "VastSea0",
    "date": "2026-05-13T17:18:16+03:00",
    "subject": "Fix macOS transparent chrome surfaces",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/083100aceb3fc5ecae7195e0ee47a30993b22ec9"
  },
  {
    "hash": "49f65f67a67db3c771790b789ac4cab7bbc25998",
    "shortHash": "49f65f6",
    "author": "VastSea0",
    "date": "2026-05-13T13:59:32+03:00",
    "subject": "Add transparent macOS chrome for Hilal",
    "body": "",
    "category": "feature",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/49f65f67a67db3c771790b789ac4cab7bbc25998"
  },
  {
    "hash": "e3e73ef891a538c157c1f5281e9ce7d643c14ae7",
    "shortHash": "e3e73ef",
    "author": "VastSea0",
    "date": "2026-05-13T13:44:42+03:00",
    "subject": "Show full Hilal Browser wordmark",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e3e73ef891a538c157c1f5281e9ce7d643c14ae7"
  },
  {
    "hash": "720f6811166733c321f5bb8346a155f5894d6767",
    "shortHash": "720f681",
    "author": "VastSea0",
    "date": "2026-05-13T13:17:00+03:00",
    "subject": "Enable sidebar and vertical tabs by default",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/720f6811166733c321f5bb8346a155f5894d6767"
  },
  {
    "hash": "bf7d9e80a714114f1b34ce6d5f2d6b59b1fdd86d",
    "shortHash": "bf7d9e8",
    "author": "VastSea0",
    "date": "2026-05-13T12:50:43+03:00",
    "subject": "Harden Hilal default privacy prefs",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf7d9e80a714114f1b34ce6d5f2d6b59b1fdd86d"
  },
  {
    "hash": "d6f33c88e7853e9c9c5e29d7b9cca49851b29694",
    "shortHash": "d6f33c8",
    "author": "VastSea0",
    "date": "2026-05-13T11:25:15+03:00",
    "subject": "Fix Hilal logo transparency",
    "body": "",
    "category": "fix",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d6f33c88e7853e9c9c5e29d7b9cca49851b29694"
  },
  {
    "hash": "d76e3f831da72d7fd7b61019663ff88b5b1f4b34",
    "shortHash": "d76e3f8",
    "author": "VastSea0",
    "date": "2026-05-13T11:12:19+03:00",
    "subject": "Rebrand browser as Hilal",
    "body": "",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d76e3f831da72d7fd7b61019663ff88b5b1f4b34"
  },
  {
    "hash": "870e4ab6bfc483635b4dd1a0decf6bc13d4a780b",
    "shortHash": "870e4ab",
    "author": "VastSea0",
    "date": "2026-05-13T00:30:01+03:00",
    "subject": "Initial Hüma Browser patch-layer",
    "body": "Set up this repository as a lightweight patch and overlay layer on top\nof upstream mozilla-firefox/firefox. The Firefox source tree is never\ncommitted; it lives in a gitignored ./firefox/ subdirectory and is\nmanaged entirely by Mozilla's standard tooling (./mach).\n\nContents:\n\n* patches/series + patches/0001-huma-branding-defaults.patch\n  Repoints MOZ_BRANDING_DIRECTORY at browser/branding/huma, sets\n  MOZ_APP_VENDOR=Huma, and pins distribution-id=org.huma so macOS\n  CFBundleIdentifier and helper-process bundle ids reflect the product.\n\n* branding/huma/\n  Full Hüma branding asset directory (53 files). rsync'd into\n  firefox/browser/branding/huma/ by scripts/apply.sh on every apply,\n  so binary assets stay as files instead of base64-inflated patches.\n\n* prefs/\n  Placeholder for future preference/config overlays. Files dropped\n  here are copied to the matching path in the Firefox tree on apply.\n\n* scripts/\n  - setup-firefox.sh : clone Firefox into ./firefox (or fetch if present)\n  - apply.sh         : copy overlays + apply patches in series order\n  - refresh.sh       : regenerate patches from current Firefox tree\n  - sync-upstream.sh : fetch upstream, reset, re-apply Hüma changes\n  - build-macos.sh   : thin wrapper around ./mach build\n  - lib.sh           : shared helpers\n\n* docs/\n  - WORKFLOW.md      : day-to-day workflow + conflict resolution\n  - BUILD-MACOS.md   : macOS build notes\n  - UPSTREAM-SYNC.md : how to roll Hüma forward to a newer Firefox\n\nThe apply/refresh round-trip was verified to be byte-identical against\na clean upstream Firefox checkout.",
    "category": "chore",
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/870e4ab6bfc483635b4dd1a0decf6bc13d4a780b"
  }
];

export const RELEASES_DATA: ReleaseGroup[] = [
  {
    "tag": "main",
    "version": "Geliştirme / Unreleased",
    "isDev": true,
    "date": "2026-11-28T22:10:46+03:00",
    "commitCount": 81,
    "commits": [
      {
        "hash": "a4bb78ab92792a78551b00e84bdabd563faa1b8f",
        "shortHash": "a4bb78a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-28T22:10:46+03:00",
        "subject": "Website: default downloads to stable releases and make Nightly opt-in",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4bb78ab92792a78551b00e84bdabd563faa1b8f"
      },
      {
        "hash": "1befd6b3591d5dc2796225f64dfecad2596ca575",
        "shortHash": "1befd6b",
        "author": "github-actions[bot]",
        "date": "2026-11-24T17:51:56Z",
        "subject": "Move to Firefox ESR 153.8.0esr",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1befd6b3591d5dc2796225f64dfecad2596ca575"
      },
      {
        "hash": "e3cb8c43247291ee78215c60ebb72a22f680af5a",
        "shortHash": "e3cb8c4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:56:59+03:00",
        "subject": "About: hide the hilal-release update channel line",
        "body": "Firefox hides it on release channels, but its check does not match\nhilal-release, so every build said it was on hilal-release, right under\nthe Nightly version.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e3cb8c43247291ee78215c60ebb72a22f680af5a"
      },
      {
        "hash": "0069c5b1276571600319bfc37a3b4cd6c83e690c",
        "shortHash": "0069c5b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:56:09+03:00",
        "subject": "New tab: give AM/PM room under the smaller clock",
        "body": "In windows under 640px tall the clock shrinks to 112px and AM/PM touched the minutes. It now sits lower in a smaller size there.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0069c5b1276571600319bfc37a3b4cd6c83e690c"
      },
      {
        "hash": "f34cf090c9691fcfc6848e75b20b6ff94bf5c160",
        "shortHash": "f34cf09",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:16:59+03:00",
        "subject": "Smoke: snapshot the popup without switching Marionette to it",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f34cf090c9691fcfc6848e75b20b6ff94bf5c160"
      },
      {
        "hash": "0f0e15e772ea2459194879b16c9bca32d3ab7cb6",
        "shortHash": "0f0e15e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:07:54+03:00",
        "subject": "New tab: keep AM/PM with the clock",
        "body": "In 12-hour locales the day period sat at the end of the date chip, which read \"Monday, November 23 PM\". It now shows under the minutes, inside the clock.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0f0e15e772ea2459194879b16c9bca32d3ab7cb6"
      },
      {
        "hash": "ae6b067af08da0e363ae872a3b648af7b406c134",
        "shortHash": "ae6b067",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:07:50+03:00",
        "subject": "Give the tab close and mute buttons a 24px target",
        "body": "The horizontal tabs' close and mute buttons were 20px, below the 24px minimum pointer target. They are now 24px with the same 14px icon. The vertical close button was capped at 20px wide by a max-width, which also overrode the sidebar's own 32px size; the cap is gone.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ae6b067af08da0e363ae872a3b648af7b406c134"
      },
      {
        "hash": "4307c2f1f1c3c67539823042ca78d21ffe266e3e",
        "shortHash": "4307c2f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:07:40+03:00",
        "subject": "Make the tab lists work with the keyboard",
        "body": "The vertical and horizontal tab rows could only be used with a mouse. They are now a tab list: one row is in the Tab order, arrow keys, Home and End move between rows, Enter and Space select, Delete closes, and the context menu key opens the tab menu. Keyboard focus shows a ring and the close button, and stays on its tab when the list redraws or a tab is selected. Screen readers hear each tab's title and whether it is selected.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4307c2f1f1c3c67539823042ca78d21ffe266e3e"
      },
      {
        "hash": "6d79ba5a11511e11c68a7bb5e5ce875d4255cd97",
        "shortHash": "6d79ba5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:02:44+03:00",
        "subject": "Settings: show the custom shortcut form error in place",
        "body": "Saving a custom sidebar shortcut without a name or URL opened an English \"Invalid Input\" alert. The message now shows under the form in the user's language, like the bang form. The patch is also rebased onto the 153.7.0esr main.js, so its line numbers and index match the pinned tree.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d79ba5a11511e11c68a7bb5e5ce875d4255cd97"
      },
      {
        "hash": "0d91b81feb333a5ba09009a0da39d8e0eb576f46",
        "shortHash": "0d91b81",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:04:24+03:00",
        "subject": "Show the release channel in the About dialog",
        "body": "CI now writes hilal.build.channel and hilal.build.commit into the\nbranding prefs: nightly for main builds, release for tagged ones. Nightly\nbuilds name the channel and commit next to the version and show the\nexperimental notice, so testers can tell which build they run.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d91b81feb333a5ba09009a0da39d8e0eb576f46"
      },
      {
        "hash": "2b1b8ab5a1a28a694b225c12f921183bd123e808",
        "shortHash": "2b1b8ab",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:04:08+03:00",
        "subject": "New tab: add a Content Security Policy",
        "body": "about:newtab had no CSP, so a shortcut with a javascript: address ran\nscript in the privileged about process, which can drive the browser\nthrough the new tab actor. The page only loads Hilal's own chrome:\nfiles and page-icon: favicons, so a strict policy blocks inline and\njavascript: scripts without changing how it works. The smoke test\nchecks that the shortcuts, icons and clock still render and that an\ninline script and a javascript: link are blocked.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b1b8ab5a1a28a694b225c12f921183bd123e808"
      },
      {
        "hash": "a8d05e00edbebe4ed33cea85d6bd20327c75fe2b",
        "shortHash": "a8d05e0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:00:34+03:00",
        "subject": "Telemetry: read the admin key only from a header and compare in constant time",
        "body": "The key was also taken from the ?key= query string, which ends up in\naccess logs and browser history, and compared with ===.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a8d05e00edbebe4ed33cea85d6bd20327c75fe2b"
      },
      {
        "hash": "b6a0ca4ef5135920a2deffe80a59e7b62dc310b3",
        "shortHash": "b6a0ca4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T21:00:07+03:00",
        "subject": "Boost sharing: validate shares strictly and reuse blobs of repeated uploads",
        "body": "The share endpoint accepted up to 4 MB with any JSON in boostData. Real\nshares are a few hundred KB (a page preview measured 56-267 KB at 2x and\n3x density), so the limit is now 1 MB, with caps on the preview, icon,\nCSS and selectors. boostData keeps only the fields Hilal reads, each\nchecked for its type. Share ids now come from a hash of the content, so\nuploading the same share again does not make a new blob.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b6a0ca4ef5135920a2deffe80a59e7b62dc310b3"
      },
      {
        "hash": "325594cc540720fd9b5a9f1040fa845640ae96e4",
        "shortHash": "325594c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T20:59:39+03:00",
        "subject": "Boosts: read a page's colors in one style flush when the page is idle",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/325594cc540720fd9b5a9f1040fa845640ae96e4"
      },
      {
        "hash": "34dc6b1f58eb722ce787949aedfd278045e8ccb8",
        "shortHash": "34dc6b1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T20:58:55+03:00",
        "subject": "Keep the Hilal shell out of page popups",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/34dc6b1f58eb722ce787949aedfd278045e8ccb8"
      },
      {
        "hash": "4bb595da6d3b3a280064c8b1ad975ff844662f5d",
        "shortHash": "4bb595d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:53:52+03:00",
        "subject": "Boosts: keep the learned site themes to the 500 latest domains",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4bb595da6d3b3a280064c8b1ad975ff844662f5d"
      },
      {
        "hash": "5c3e9e323ba0afcfc93ccbe3b2d0e38958b8694a",
        "shortHash": "5c3e9e3",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:53:27+03:00",
        "subject": "Workspaces: save a recreated container id",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c3e9e323ba0afcfc93ccbe3b2d0e38958b8694a"
      },
      {
        "hash": "5183799f1c1e66d9e28185e992f030c2cffdca7f",
        "shortHash": "5183799",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:53:08+03:00",
        "subject": "Workspaces: report failed tab moves and deletions instead of rejecting unhandled",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5183799f1c1e66d9e28185e992f030c2cffdca7f"
      },
      {
        "hash": "974e4cb932ceeb68a2b6e1a45b3dfc0b2e7f3c86",
        "shortHash": "974e4cb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:52:41+03:00",
        "subject": "Boosts: save only after the stored boosts are read, and only changed CSS",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/974e4cb932ceeb68a2b6e1a45b3dfc0b2e7f3c86"
      },
      {
        "hash": "cfe1aafb677a1d5ed2ea6f6dbc713fda0c0dddaa",
        "shortHash": "cfe1aaf",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:53:03+03:00",
        "subject": "UI smoke: check the Stop and workspace switcher tooltips are translated",
        "body": "The Turkish run only checked that Stop used the right string id, and never looked at the horizontal-mode workspace switcher.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cfe1aafb677a1d5ed2ea6f6dbc713fda0c0dddaa"
      },
      {
        "hash": "504b1bcceb8a9a4f338924b974ca8e5736eb6a41",
        "shortHash": "504b1bc",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T05:52:00+03:00",
        "subject": "CI: run the Turkish installed smoke even when the portable one fails",
        "body": "A failing check in the portable smoke skipped the installer and the Turkish run, so translations went untested whenever any check failed.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/504b1bcceb8a9a4f338924b974ca8e5736eb6a41"
      },
      {
        "hash": "4c9a63b52db954f9b601b950cf1c2198ee0170bb",
        "shortHash": "4c9a63b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T02:25:38+03:00",
        "subject": "Smoke: switch Marionette to the site tab by its own handle",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4c9a63b52db954f9b601b950cf1c2198ee0170bb"
      },
      {
        "hash": "18197f7ea119eb06ca6612d7b35fe9b4c31fcb53",
        "shortHash": "18197f7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T02:19:25+03:00",
        "subject": "Smoke: switch Marionette straight to the site tab so hidden workspace tabs stay hidden",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18197f7ea119eb06ca6612d7b35fe9b4c31fcb53"
      },
      {
        "hash": "0dd13aacb9bae5f521b962a6490bdfc6bec97393",
        "shortHash": "0dd13aa",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T02:13:29+03:00",
        "subject": "Smoke: probe workspaces between more steps",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0dd13aacb9bae5f521b962a6490bdfc6bec97393"
      },
      {
        "hash": "b8eb0c835c153127e462e7fdcef33a9da558f10d",
        "shortHash": "b8eb0c8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T02:05:41+03:00",
        "subject": "Smoke: list all tabs in the workspace probe",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b8eb0c835c153127e462e7fdcef33a9da558f10d"
      },
      {
        "hash": "bd8ebcf2d8aeca750842328e86593474f4f295ca",
        "shortHash": "bd8ebcf",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T02:01:07+03:00",
        "subject": "Smoke: record the selected tab's workspace after each step",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd8ebcf2d8aeca750842328e86593474f4f295ca"
      },
      {
        "hash": "2dee758ad3608e56fd7299c4365927363992b49e",
        "shortHash": "2dee758",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:55:10+03:00",
        "subject": "Smoke: record the selected tab's workspace after the welcome flow",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2dee758ad3608e56fd7299c4365927363992b49e"
      },
      {
        "hash": "dfa032cf575e1f7211a627cccec7a3dfc5bc7732",
        "shortHash": "dfa032c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:53:22+03:00",
        "subject": "Smoke: switch workspaces from a tab of the active one and wait for the kept tab to load",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dfa032cf575e1f7211a627cccec7a3dfc5bc7732"
      },
      {
        "hash": "d2b5881b26619a75ac10e2c68fc9df7f63b1a7d9",
        "shortHash": "d2b5881",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:27:43+03:00",
        "subject": "Do not end the smoke run when the workspace screenshot fails",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d2b5881b26619a75ac10e2c68fc9df7f63b1a7d9"
      },
      {
        "hash": "bfc0599bbd80ebb9b775f9be6b4062a072db9c1e",
        "shortHash": "bfc0599",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:26:31+03:00",
        "subject": "Detail the tab state when the workspace switch-back check fails",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bfc0599bbd80ebb9b775f9be6b4062a072db9c1e"
      },
      {
        "hash": "c8b31c0bfeee1459db3f49fbbd68bd07f6679bb7",
        "shortHash": "c8b31c0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:26:31+03:00",
        "subject": "Check the smoke log for uncaught errors from Hilal's actors",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c8b31c0bfeee1459db3f49fbbd68bd07f6679bb7"
      },
      {
        "hash": "66af0d851e5d0ecb6eee432dfae2832940f871a9",
        "shortHash": "66af0d8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:23:21+03:00",
        "subject": "Report failed container moves instead of rejecting unhandled",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/66af0d851e5d0ecb6eee432dfae2832940f871a9"
      },
      {
        "hash": "8d45ea044e56dd952d03f882ce958e7c47c94563",
        "shortHash": "8d45ea0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:18:30+03:00",
        "subject": "Settings: explain bang form errors in place and translate bang types",
        "body": "Saving a custom bang with missing fields or a built-in trigger opened an English modal alert, and the bang list labeled every row \"(custom)\" or \"(default)\" in English. Errors now show under the form in the user's language, a search URL without {query} is refused instead of silently dropping the search terms, the row labels use the existing translated strings, and the form labels point at their fields.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d45ea044e56dd952d03f882ce958e7c47c94563"
      },
      {
        "hash": "b232a2818c5da05f37aff054f29795290426716a",
        "shortHash": "b232a28",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:20:36+03:00",
        "subject": "Pin third-party actions in release jobs and drop the Android key early",
        "body": "anchore/sbom-action runs after the release files are built and before\ntheir checksums are made, and softprops/action-gh-release ran while the\nAndroid upload key was still on disk. Both were taken by a movable tag.\nPin them and gradle/actions to the commits their tags point at today,\nand delete the keystore as soon as the signed build is done.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b232a2818c5da05f37aff054f29795290426716a"
      },
      {
        "hash": "92502e303d59bcacbba9cb74182bdde3f06f06d2",
        "shortHash": "92502e3",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:19:25+03:00",
        "subject": "Boosts: accept messages only about the sender's own site",
        "body": "The Boosts parent actor took the domain from the content process, so a\ncompromised content process could read the user's boost for any site\nor add a zap selector, which is written into that site's style sheet as\nis. Check the domain against the actor's own document and reject zap\nselectors that could end their rule.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92502e303d59bcacbba9cb74182bdde3f06f06d2"
      },
      {
        "hash": "2ca8dc575d53399db379bba985135c0cfca1ff2d",
        "shortHash": "2ca8dc5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:12:46+03:00",
        "subject": "Drop the add-on signing override from policies.json",
        "body": "The policy tried to set xpinstall.signatures.required to false and lock\nit. Hilal's builds enforce signing (MOZ_REQUIRE_SIGNING), so Firefox\nrejects that preference today, but it would silently turn signing off\nfor every user if the build ever stopped enforcing it. The smoke test\nnow checks that add-ons must be signed.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ca8dc575d53399db379bba985135c0cfca1ff2d"
      },
      {
        "hash": "126822d72fb600325be33b7967afa78c6a19823c",
        "shortHash": "126822d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:12:15+03:00",
        "subject": "Stop shared Boosts from loading resources on their site",
        "body": "A shared Boost's CSS runs as a user sheet on the site it was made for.\nThe url() filter missed CSS escapes (\\75 rl(...)), and zap and focus\nselectors were written into the sheet unchecked, so a selector could\nclose its rule or start an @import. Either way a shared Boost could\nuse attribute selectors to send form values from the site to another\nserver. Decode escapes before filtering and drop shared selectors that\ncontain braces, semicolons, at-rules or comments.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/126822d72fb600325be33b7967afa78c6a19823c"
      },
      {
        "hash": "6ac8ea18c96ebf12363f1ff1db645b344c0c7124",
        "shortHash": "6ac8ea1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:19:41+03:00",
        "subject": "Keep restored tabs in the workspace they were saved with",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ac8ea18c96ebf12363f1ff1db645b344c0c7124"
      },
      {
        "hash": "deda40a72dd42a0bca32451fb3cfc7ccbba02ef3",
        "shortHash": "deda40a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:16:54+03:00",
        "subject": "Wait less for tabs to settle in the extra window checks",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/deda40a72dd42a0bca32451fb3cfc7ccbba02ef3"
      },
      {
        "hash": "5aa1f0a829c94d2b70048766f85eee50627e5ecc",
        "shortHash": "5aa1f0a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:16:37+03:00",
        "subject": "Broadcast the accent only when it changes",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5aa1f0a829c94d2b70048766f85eee50627e5ecc"
      },
      {
        "hash": "bc300a17e5f8dc9eac598c1fd90525527a867c39",
        "shortHash": "bc300a1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:16:21+03:00",
        "subject": "Remove the CustomizableUI listener when a window closes",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bc300a17e5f8dc9eac598c1fd90525527a867c39"
      },
      {
        "hash": "efaaa0e310c450d5d5a92e0e25b15b64e84e7b77",
        "shortHash": "efaaa0e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:14:39+03:00",
        "subject": "Only store a tab's workspace in the session when it changes",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/efaaa0e310c450d5d5a92e0e25b15b64e84e7b77"
      },
      {
        "hash": "77f625b6948677bd5ad57bad2d5c0dab89e6ad0a",
        "shortHash": "77f625b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:15:51+03:00",
        "subject": "UI smoke: compare workspace count with the count before the test",
        "body": "The welcome screen creates starter workspaces, so the profile has more than one workspace when the workspace test starts.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/77f625b6948677bd5ad57bad2d5c0dab89e6ad0a"
      },
      {
        "hash": "2b0bbf2ec2d12943ad0102f373e0f46af33039d1",
        "shortHash": "2b0bbf2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:15:51+03:00",
        "subject": "UI smoke: screenshot the Hilal settings page",
        "body": "No CI screenshot showed Settings, so changes to the settings panels could not be reviewed.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b0bbf2ec2d12943ad0102f373e0f46af33039d1"
      },
      {
        "hash": "f269bba4f4999b3df7ebb84e8eca941ca0d545af",
        "shortHash": "f269bba",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:14:36+03:00",
        "subject": "Translate the workspace button tooltips",
        "body": "The workspace buttons and the horizontal-mode workspace pill had English tooltips in every language. Move them to Fluent with Turkish strings, mark the active workspace for screen readers, and build the pill and its menu from text nodes instead of HTML made from workspace names.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f269bba4f4999b3df7ebb84e8eca941ca0d545af"
      },
      {
        "hash": "91aed55c16b12788c8045355a88fc693a04ecc4f",
        "shortHash": "91aed55",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:13:54+03:00",
        "subject": "Welcome: turn the Default workspace into Personal",
        "body": "Choosing the starter workspaces left the empty Default workspace in place next to the three new ones, so users got four workspaces where the step promised Personal, Work and Social, one of them with an untranslated name. The Default workspace, which holds the open tabs, now becomes Personal.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91aed55c16b12788c8045355a88fc693a04ecc4f"
      },
      {
        "hash": "fb7608c60dc8b17c44c1e2a1ccfdf8d8a977a11e",
        "shortHash": "fb7608c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:13:27+03:00",
        "subject": "Welcome: center the step count and hide translated Wikipedia",
        "body": "The step count sat off center because Back and Continue differ in width. The search step filtered site search engines by their English names only, so Turkish users were offered \"Vikipedi (tr)\" as a default search engine; match the engine id too.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb7608c60dc8b17c44c1e2a1ccfdf8d8a977a11e"
      },
      {
        "hash": "d5757f2e71faa0a189249f8ba14f0b3eb045303f",
        "shortHash": "d5757f2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:12:41+03:00",
        "subject": "Drop the stray line under the workspace switcher in the top bar",
        "body": "The sidebar's divider under the workspace row followed it into the top bar in the dual and horizontal layouts, where it drew a loose line under the switcher.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d5757f2e71faa0a189249f8ba14f0b3eb045303f"
      },
      {
        "hash": "92ac0e8618f228468aaad7f02fef05b1b8a65091",
        "shortHash": "92ac0e8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:12:30+03:00",
        "subject": "Fit the main menu to its labels and make it keyboard friendly",
        "body": "The menu was 300px wide, which cut \"Extensions and Themes\" short on Linux and longer translations everywhere. It now grows to its longest label. Rows are menu items, focus starts in the menu, arrow keys, Home and End move between items, Escape returns focus to the menu button, and keyboard focus shows a ring.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92ac0e8618f228468aaad7f02fef05b1b8a65091"
      },
      {
        "hash": "7aefd5da1ce3b4284bb23826c0146ca009e05e30",
        "shortHash": "7aefd5d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:11:55+03:00",
        "subject": "Revert the address bar on Escape and expose its suggestions",
        "body": "Escape only closed the suggestions, so typed text stayed in the address bar with no way back to the page address but retyping it. A second Escape now restores it, as in Firefox. The input is also a combobox with option rows, so screen readers announce the suggestion that arrow keys select.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7aefd5da1ce3b4284bb23826c0146ca009e05e30"
      },
      {
        "hash": "9294ca9ea154aa6889047b0aed1611933f8b96ea",
        "shortHash": "9294ca9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:11:06+03:00",
        "subject": "Show page loading in tabs and turn Reload into Stop",
        "body": "The shell's tabs showed the favicon or a globe while a page loaded and the Reload button could not stop a slow load. A loading tab now shows a spinning ring, and Reload becomes Stop while the selected tab loads, as in Firefox.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9294ca9ea154aa6889047b0aed1611933f8b96ea"
      },
      {
        "hash": "fa249e94ed9c01077e7705a2404756d39f8c0479",
        "shortHash": "fa249e9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:09:36+03:00",
        "subject": "Hide icon ligatures from screen readers in the shell",
        "body": "Toolbar, sidebar and menu buttons draw their icons with Material Symbols ligatures, so a screen reader announced \"arrow_back\" instead of Back. Mark the icons aria-hidden so the buttons are named by their titles, and label the tab mute button with Firefox's own strings instead of English text.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fa249e94ed9c01077e7705a2404756d39f8c0479"
      },
      {
        "hash": "518dfa91689d99d6ca6a57b160cab85bc05eb36d",
        "shortHash": "518dfa9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:12:23+03:00",
        "subject": "Reuse packages after a test-only CI run",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/518dfa91689d99d6ca6a57b160cab85bc05eb36d"
      },
      {
        "hash": "8db4ca7ad524f0c7439efb4dcba419f36a6b69c0",
        "shortHash": "8db4ca7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:10:46+03:00",
        "subject": "Catch aborted actor queries in the boosts and new tab children",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8db4ca7ad524f0c7439efb4dcba419f36a6b69c0"
      },
      {
        "hash": "cb68f38c3bcdfd11e526aee10ce1d63549756041",
        "shortHash": "cb68f38",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:09:11+03:00",
        "subject": "Render the tab list once per frame on tab events",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb68f38c3bcdfd11e526aee10ce1d63549756041"
      },
      {
        "hash": "cc72e7bc8517c7dc83f24d7b5c374451a51436ce",
        "shortHash": "cc72e7b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:09:08+03:00",
        "subject": "Remove the theme pref observers when a window closes",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc72e7bc8517c7dc83f24d7b5c374451a51436ce"
      },
      {
        "hash": "3df3a91d52de1a4d59a28c88e125a6a8d1732832",
        "shortHash": "3df3a91",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:08:57+03:00",
        "subject": "Smoke-test workspace switching and extra windows",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df3a91d52de1a4d59a28c88e125a6a8d1732832"
      },
      {
        "hash": "42770e8d8840fe293fc02221cb929e7b69ebe8f8",
        "shortHash": "42770e8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:03:25+03:00",
        "subject": "Update test from the newest desktop release, not Android",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42770e8d8840fe293fc02221cb929e7b69ebe8f8"
      },
      {
        "hash": "f662759ff05678946c69d5b1da8cfe97612576a4",
        "shortHash": "f662759",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T22:05:53+03:00",
        "subject": "Use flathub-build in CI and pin updated metainfo commit",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f662759ff05678946c69d5b1da8cfe97612576a4"
      },
      {
        "hash": "bb5dc5b96d62b2e53731481eac783080a7492b94",
        "shortHash": "bb5dc5b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T22:05:25+03:00",
        "subject": "Remove forbidden flathub::manifest custom key from metainfo",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb5dc5b96d62b2e53731481eac783080a7492b94"
      },
      {
        "hash": "b4e579235bb06759942cdf6da1d410457a3e7c3a",
        "shortHash": "b4e5792",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:53:49+03:00",
        "subject": "Pre-install Flatpak runtimes and run org.flatpak.Builder under dbus-run-session",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b4e579235bb06759942cdf6da1d410457a3e7c3a"
      },
      {
        "hash": "7d271f0e78740c0944713ce4f4ecf19fdf22c687",
        "shortHash": "7d271f0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:50:51+03:00",
        "subject": "Use org.flatpak.Builder with Flathub screenshot mirroring in CI",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d271f0e78740c0944713ce4f4ecf19fdf22c687"
      },
      {
        "hash": "23841b0bdf7ffe73581dbf8692e35387b38c3fd9",
        "shortHash": "23841b0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:35:53+03:00",
        "subject": "refactor: remove LiveDownloadCounter and integrate download counts into UI elements",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23841b0bdf7ffe73581dbf8692e35387b38c3fd9"
      },
      {
        "hash": "14d100688f220616e24ec04f1067ce7ac1a2ba1e",
        "shortHash": "14d1006",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:34:50+03:00",
        "subject": "Run flatpak-builder-lint against builddir in CI",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14d100688f220616e24ec04f1067ce7ac1a2ba1e"
      },
      {
        "hash": "7529917165fd43ff9fb9d65f43785e9ccf53a671",
        "shortHash": "7529917",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:31:16+03:00",
        "subject": "Mirror Flatpak screenshots for Flathub repo lint and skip submodules",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7529917165fd43ff9fb9d65f43785e9ccf53a671"
      },
      {
        "hash": "2810c327ab4adbbbc12c87009044f481273579d9",
        "shortHash": "2810c32",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:15:15+03:00",
        "subject": "Pin Flatpak metadata git source to renamed app ID commit",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2810c327ab4adbbbc12c87009044f481273579d9"
      },
      {
        "hash": "b382602c96ac87a59252194a5debc7d78b927d16",
        "shortHash": "b382602",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T21:15:00+03:00",
        "subject": "Rename Flatpak app ID to io.github.VastSea0.hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b382602c96ac87a59252194a5debc7d78b927d16"
      },
      {
        "hash": "fb1199b776c024cda2fbec81899d91bfef998558",
        "shortHash": "fb1199b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-23T19:39:22+03:00",
        "subject": "Prepare Flatpak manifest and CI lint for Flathub submission",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb1199b776c024cda2fbec81899d91bfef998558"
      },
      {
        "hash": "6cde8ae28cdaa95d729c713c98435c87c2308192",
        "shortHash": "6cde8ae",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-16T00:15:22+03:00",
        "subject": "Optimize Liquid Glass rendering and backdrop caching on Android",
        "body": "",
        "category": "perf",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6cde8ae28cdaa95d729c713c98435c87c2308192"
      },
      {
        "hash": "ec219c91dcc70d57b325c03959dd1cd54902c484",
        "shortHash": "ec219c9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-16T00:00:58+03:00",
        "subject": "Add Liquid Glass UI theme option for Android",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ec219c91dcc70d57b325c03959dd1cd54902c484"
      },
      {
        "hash": "6fc6b6eae6442a532096e6b3cdd0e6332cfc5145",
        "shortHash": "6fc6b6e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T20:53:09+03:00",
        "subject": "Turn off SmartScreen for the winget install test",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fc6b6eae6442a532096e6b3cdd0e6332cfc5145"
      },
      {
        "hash": "6fcdd81445617f628e49848d3417a457e5d5619c",
        "shortHash": "6fcdd81",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T20:52:41+03:00",
        "subject": "Note the package manager work in the changelog and roadmap",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fcdd81445617f628e49848d3417a457e5d5619c"
      },
      {
        "hash": "141bd8049ce9dcbdc08f6fdc1274c1a701f46e1d",
        "shortHash": "141bd80",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T10:11:17+03:00",
        "subject": "Test the winget manifest with the runner's own winget",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/141bd8049ce9dcbdc08f6fdc1274c1a701f46e1d"
      },
      {
        "hash": "a9d7f65bdd358f9b934cf8d98580871289160a87",
        "shortHash": "a9d7f65",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T10:09:20+03:00",
        "subject": "Install the WinGet PowerShell module with PSResourceGet",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a9d7f65bdd358f9b934cf8d98580871289160a87"
      },
      {
        "hash": "d3eadad6c529f97a0bf749ab6d33d6cc3f8db8fb",
        "shortHash": "d3eadad",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T10:07:20+03:00",
        "subject": "Give the winget manifest Firefox's installer switches and test it with current winget",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d3eadad6c529f97a0bf749ab6d33d6cc3f8db8fb"
      },
      {
        "hash": "13b042bfdd9fa348779fc5575b2f4f11e9fa6515",
        "shortHash": "13b042b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T10:06:33+03:00",
        "subject": "Restart the browser in the UI smoke by quitting and launching it again",
        "body": "Firefox's in-place restart sometimes never came back inside the\nFlatpak. Starting it again is what the check is about; the update test\nstill covers restarting after an update.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13b042bfdd9fa348779fc5575b2f4f11e9fa6515"
      },
      {
        "hash": "885920126b53acf33b76062de1ac02be15e7eb35",
        "shortHash": "8859201",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T10:05:00+03:00",
        "subject": "Use winget's 1.28 manifest schema and diagnose a hanging winget install",
        "body": "Also describe Hilal's current features in the AppStream metadata.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/885920126b53acf33b76062de1ac02be15e7eb35"
      },
      {
        "hash": "3f6162425442641760182b1485511a5094dbe5d1",
        "shortHash": "3f61624",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T03:36:08+03:00",
        "subject": "Stop loading the shape masks on the new tab page",
        "body": "hilal-shapes.css sets the masks with [data-shape] selectors, which beat\nthe new tab's override, so the CORS-blocked masks still hid the clock\nand shortcut shapes. The page now uses only its inline clip paths. The\nUI smoke's pixel check passed anyway because drawSnapshot paints a\nfailed mask as no mask, so it now also requires no mask on the shape.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f6162425442641760182b1485511a5094dbe5d1"
      },
      {
        "hash": "2e60c35f5cd46f9cc1d0ce99e6a01a8ae9989c4c",
        "shortHash": "2e60c35",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T03:13:06+03:00",
        "subject": "Add Scoop, Homebrew, AUR and winget manifests made for every release",
        "body": "scripts/generate-packaging.mjs writes them from a release's SHA256SUMS,\nalong with the Flatpak archive hash. release.yml commits them to main\nafter publishing, and packaging-test.yml installs the release through\neach one on its own OS.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e60c35f5cd46f9cc1d0ce99e6a01a8ae9989c4c"
      },
      {
        "hash": "48e663d957526f37da978fbdb8ca7dbc72b41c04",
        "shortHash": "48e663d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T01:28:45+03:00",
        "subject": "Draw the new tab page's shapes with inline clip paths",
        "body": "CSS masks are fetched with CORS, so on about:newtab the chrome:// shape\nfiles were blocked and every masked element, including the clock's and\nthe shortcuts' shapes, disappeared. The UI smoke now checks a clock\nshape's pixels.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/48e663d957526f37da978fbdb8ca7dbc72b41c04"
      },
      {
        "hash": "7b58947af53c21ac4e7164a39e7453776dfb56ca",
        "shortHash": "7b58947",
        "author": "AtaberkCelil",
        "date": "2026-11-11T01:22:15+03:00",
        "subject": "Flip the welcome screen's logo on hover",
        "body": "From #39.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b58947af53c21ac4e7164a39e7453776dfb56ca"
      }
    ],
    "highlights": null,
    "githubUrl": "https://github.com/VastSea0/hilal-browser/commits/main",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.4.0-alpha.3...main"
  },
  {
    "tag": "android-v2.2.0",
    "version": "2.2.0",
    "isDev": false,
    "date": "2026-11-28T21:24:49+03:00",
    "commitCount": 10,
    "commits": [
      {
        "hash": "04923bbaaf9ce1fdeb1017f79390515a04ff12c2",
        "shortHash": "04923bb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T20:34:05+03:00",
        "subject": "android: upgrade GeckoView to 153 arm64-v8a and add 2.2.0 release notes",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04923bbaaf9ce1fdeb1017f79390515a04ff12c2"
      },
      {
        "hash": "cdc84cb545ae024203afcf615ac2eb8d14c9e312",
        "shortHash": "cdc84cb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T20:07:57+03:00",
        "subject": "android: add per-site Hilal Boosts and interactive element zapper",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cdc84cb545ae024203afcf615ac2eb8d14c9e312"
      },
      {
        "hash": "056fb8a1fd3d2e8b22c05a24a13760be23cd7573",
        "shortHash": "056fb8a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T20:03:16+03:00",
        "subject": "android: add custom search engines and custom !bang shortcuts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/056fb8a1fd3d2e8b22c05a24a13760be23cd7573"
      },
      {
        "hash": "19b4d5efc070cce1a6eb01ee829c4a3083ae60d5",
        "shortHash": "19b4d5e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T02:30:01+03:00",
        "subject": "android: add privacy protection profiles and biometric private tab lock",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/19b4d5efc070cce1a6eb01ee829c4a3083ae60d5"
      },
      {
        "hash": "faae7bea257823cc02462c1fd7cbd828c4352865",
        "shortHash": "faae7be",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T02:24:40+03:00",
        "subject": "android: add library search, bookmark editing, and HTML import/export",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/faae7bea257823cc02462c1fd7cbd828c4352865"
      },
      {
        "hash": "1d360ae3241caed7130baed563096bf8ee00868e",
        "shortHash": "1d360ae",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T02:21:30+03:00",
        "subject": "android: support WebExtension action popups and site info protection sheet",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d360ae3241caed7130baed563096bf8ee00868e"
      },
      {
        "hash": "8f971dfa06e56fb16c0601c0a536942e86d79c8a",
        "shortHash": "8f971df",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T02:11:55+03:00",
        "subject": "android: add per-tab desktop site toggle and pull-to-refresh",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f971dfa06e56fb16c0601c0a536942e86d79c8a"
      },
      {
        "hash": "65bf7a3ad4e83f01c8ddebb9fd4698b64add9ed9",
        "shortHash": "65bf7a3",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-26T02:07:12+03:00",
        "subject": "android: hide internal live addon, add clear data and default browser settings",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/65bf7a3ad4e83f01c8ddebb9fd4698b64add9ed9"
      },
      {
        "hash": "00c43795a3d10fb9a28a869295d2d43b9021bb24",
        "shortHash": "00c4379",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:38:22+03:00",
        "subject": "android: optimize Liquid Glass rendering without visual loss",
        "body": "",
        "category": "perf",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/00c43795a3d10fb9a28a869295d2d43b9021bb24"
      },
      {
        "hash": "6e447661fd8af9a4b081874fb68bbc09db79a1ec",
        "shortHash": "6e44766",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-25T01:14:09+03:00",
        "subject": "Android: open only http and https links from other apps",
        "body": "MainActivity is exported, so any installed app could send it an explicit\nVIEW intent with a file:, data: or about: URL and have it opened in a\nnew tab. Accept only the schemes the intent filter declares.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6e447661fd8af9a4b081874fb68bbc09db79a1ec"
      }
    ],
    "highlights": {
      "added": [
        "Per-tab Desktop Site toggle in the page menu, persisted across restarts.",
        "APZ-aware pull-to-refresh at the top of web pages.",
        "WebExtension action popups and live per-tab badges in the page menu (including uBlock Origin).",
        "Site Info & Enhanced Tracking Protection sheet from the address bar lock icon with certificate verification details, live blocked-tracker counts, per-site protection exceptions, site permission resets, and per-site cookie clearing.",
        "Protection levels (Balanced, Strict, Maximum) and optional biometric or screen-lock protection for Private Tabs.",
        "Clear browsing data dialog with independent controls for history, cookies/site data, cache, permissions, and completed downloads, plus a Default Browser shortcut.",
        "Search and bookmark editing in History and Bookmarks, with Netscape HTML bookmark import and export.",
        "Custom search engines and custom `!bang` shortcuts.",
        "Per-site Hilal Boosts with forced dark mode, text scaling, custom CSS, shareable `hilal-boost://` links, and an interactive on-page Element Zapper.",
        "Upgraded to GeckoView 153 (`arm64-v8a`, 16 KB page-size aligned)."
      ],
      "changed": [
        "Cached shadow, specular rim highlight, and inner shadow GPU layers so static chrome elements do not re-record every frame.",
        "Pooled compiled AGSL runtime shaders across drawers and grid tiles, eliminated software path-mask clipping on OpenGL pipelines, and skipped full-screen backdrop capture when chrome is hidden or covered.",
        "Downsampled ultra-high-resolution custom New Tab wallpapers off the UI thread while preserving QHD+ sharpness."
      ],
      "fixed": []
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/android-v2.2.0",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/android-v2.1.0...android-v2.2.0"
  },
  {
    "tag": "android-v2.1.0",
    "version": "2.1.0",
    "isDev": false,
    "date": "2026-11-16T01:56:28+03:00",
    "commitCount": 3,
    "commits": [
      {
        "hash": "c0eb44e8e2038358b8b976580f9ef55fda86b4e4",
        "shortHash": "c0eb44e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-16T01:56:28+03:00",
        "subject": "android: bump version to 2.1.0 and add release notes",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c0eb44e8e2038358b8b976580f9ef55fda86b4e4"
      },
      {
        "hash": "f98866cb878eb2d02bc10dce80b8243fba794304",
        "shortHash": "f98866c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-16T01:53:36+03:00",
        "subject": "android: fix liquid glass drawer crash and restore glass fidelity",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f98866cb878eb2d02bc10dce80b8243fba794304"
      },
      {
        "hash": "674e08049ad4dee2a66136e5ee192e62ea09c1c9",
        "shortHash": "674e080",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-16T01:26:57+03:00",
        "subject": "android: add customizable new tab page",
        "body": "Add comprehensive customization for the new tab start page including\ncustom wallpapers (with blur and dim sliders), ambient color presets,\nheader styles (Logo, Clock & Date, Minimal, Hidden), custom greetings,\ntoggleable sections, customizable tile shape/size, and pinned shortcut\nmanagement.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/674e08049ad4dee2a66136e5ee192e62ea09c1c9"
      }
    ],
    "highlights": {
      "added": [
        "Choose from dynamic ambient glow presets (Aurora, Dusk, Midnight, Sunset, Emerald, Cotton Candy) or pick your own custom wallpaper with adjustable dimming and blur.",
        "Flexible header options: Logo with custom greeting, live clock and date, minimal logo, or hidden.",
        "Pinned shortcuts management: add, edit, reorder, or remove shortcuts, with expressively shaped monograms.",
        "Tile customization: adjust tile sizes (Compact, Medium, Large) and shape styles (Squircle, Rounded, Continuous, Organic, Expressive).",
        "Toggleable sections for on-page search, quick access chips, pinned shortcuts, frequent sites, bookmarks, and update notices."
      ],
      "changed": [
        "Authentic backdrop sampling with real-time lens refraction, frosted dynamic blur, and specular rim highlights.",
        "Redesigned bottom sheet customize drawer that refracts the page content smoothly.",
        "Traveling liquid glass selection pill on segmented controls."
      ],
      "fixed": [
        "Resolved cyclic backdrop rendering and drawer gesture conflict.",
        "Smoother transitions and scrolling across bottom sheets."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/android-v2.1.0",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/android-v2.0.0...android-v2.1.0"
  },
  {
    "tag": "v0.4.0-alpha.3",
    "version": "0.4.0-alpha.3",
    "isDev": false,
    "date": "2026-11-11T01:21:43+03:00",
    "commitCount": 61,
    "commits": [
      {
        "hash": "8287d6f2697d0a233ef15d29d08b792f2c8ed5e5",
        "shortHash": "8287d6f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-11T01:21:43+03:00",
        "subject": "Release 0.4.0-alpha.3",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8287d6f2697d0a233ef15d29d08b792f2c8ed5e5"
      },
      {
        "hash": "de10d3466f96c6f1ebbc56bbf5712da93c438d0e",
        "shortHash": "de10d34",
        "author": "github-actions[bot]",
        "date": "2026-11-10T14:57:55Z",
        "subject": "Move to Firefox ESR 153.7.0esr",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de10d3466f96c6f1ebbc56bbf5712da93c438d0e"
      },
      {
        "hash": "594bcca3c5a86d16a2f8fda1c57e62563efb79f9",
        "shortHash": "594bcca",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T17:33:12+03:00",
        "subject": "Check in the UI smoke that Google accepts the Safe Browsing key",
        "body": "A key built into the browser is not enough: it must be enabled for the\nSafe Browsing API. The smoke asks the API for its threat lists with the\nbuilt-in key, and the X11 run on main now requires a working key.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/594bcca3c5a86d16a2f8fda1c57e62563efb79f9"
      },
      {
        "hash": "a43edbe71d3d391169ce6ade84fa8cab3f8890ae",
        "shortHash": "a43edbe",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:59:27+03:00",
        "subject": "Let the passwords page follow the browser's accent colors",
        "body": "The shell now shares its Material tokens with content processes along\nwith the theme it already broadcast, and about:logins applies them when\nit opens and whenever the accent changes.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a43edbe71d3d391169ce6ade84fa8cab3f8890ae"
      },
      {
        "hash": "8b23ff0ead9100ffb911b20b45224f3a0c443cea",
        "shortHash": "8b23ff0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:58:01+03:00",
        "subject": "Note the Material 3 Expressive work and sidebar settings in the roadmap",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8b23ff0ead9100ffb911b20b45224f3a0c443cea"
      },
      {
        "hash": "1a533d66b4634cc8a73ebad22ea192b3b12342ff",
        "shortHash": "1a533d6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:57:50+03:00",
        "subject": "Keep the About dialog's logo readable in light mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1a533d66b4634cc8a73ebad22ea192b3b12342ff"
      },
      {
        "hash": "25fc877a4ef1b8483312a5c4b66a70090a2b1926",
        "shortHash": "25fc877",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:57:42+03:00",
        "subject": "Keep Hilal's logo readable on its shape in light mode",
        "body": "The pale crescent nearly vanished on the light primary container; in\nlight mode the logo shape now uses the primary color.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/25fc877a4ef1b8483312a5c4b66a70090a2b1926"
      },
      {
        "hash": "67be0ef99d1d3326f6b2957d575cb1f25bb706ac",
        "shortHash": "67be0ef",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:56:37+03:00",
        "subject": "Give the bookmark panel's fields and buttons room from its edges",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67be0ef99d1d3326f6b2957d575cb1f25bb706ac"
      },
      {
        "hash": "10ef2c82b1cb40f1d2cb1bad9f75ade91f614baa",
        "shortHash": "10ef2c8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:54:58+03:00",
        "subject": "Give the passwords page the Material 3 Expressive look",
        "body": "about:logins loads hilal-in-content.css in its page and in each of its\ncomponents, so its buttons, fields and links follow Hilal's tokens. The\nfox illustration is replaced by Hilal's logo on a cookie shape.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/10ef2c82b1cb40f1d2cb1bad9f75ade91f614baa"
      },
      {
        "hash": "0be09b60f5ad3aa05edf85c675d8edca5174f77f",
        "shortHash": "0be09b6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:53:39+03:00",
        "subject": "Give tables and action boxes on info pages tonal Material surfaces",
        "body": "Troubleshooting Information and the other info pages drew table headers\nin the accent color; cells and headers are now tonal surfaces split by\nthe page color, and the side action box is a rounded card.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0be09b60f5ad3aa05edf85c675d8edca5174f77f"
      },
      {
        "hash": "18d0bf17810741e9914e2e14d6379b93451b8dab",
        "shortHash": "18d0bf1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:51:50+03:00",
        "subject": "Give the Library window the Material 3 Expressive look",
        "body": "Bookmarks, history and downloads in the Library window get a pill\nnavigation list, the content on a large rounded card, pill toolbar\nbuttons and a filled search field, in the browser's accent colors.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18d0bf17810741e9914e2e14d6379b93451b8dab"
      },
      {
        "hash": "292c2726d4aeb40a96910fbfc40e0e54bfaa54ca",
        "shortHash": "292c272",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:49:27+03:00",
        "subject": "Add sidebar and tab settings: layout, density and sidebar buttons",
        "body": "Settings > Hilal gets a Sidebar and tabs group: where tabs are shown\n(sidebar, both, top), a compact density with shorter rows, and a switch\nfor each button at the bottom of the sidebar. Open windows follow the\nlayout and density prefs as they change.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/292c2726d4aeb40a96910fbfc40e0e54bfaa54ca"
      },
      {
        "hash": "c5222811e7a0a95eedb4805bb3479e53b5499b91",
        "shortHash": "c522281",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:46:51+03:00",
        "subject": "Give the site information and downloads panels the M3 Expressive look",
        "body": "The connection row and the clear cookies action read as tonal segments\nof one group, downloads are tonal rows with large outer corners, the\nempty state is a tonal card and Show all downloads is a pill button.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c5222811e7a0a95eedb4805bb3479e53b5499b91"
      },
      {
        "hash": "5e0681c79bc569ef7e8c095a9f1c244ffcf5a106",
        "shortHash": "5e0681c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:45:01+03:00",
        "subject": "Open the downloads panel from Hilal's toolbar button",
        "body": "The shell hides the button's badge stack while no download runs, and\nFirefox anchors the panel to it; a popup cannot open on an element\nwithout a box, so the button did nothing. The panel now anchors to the\nbutton itself in that case. The UI smoke opens it.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5e0681c79bc569ef7e8c095a9f1c244ffcf5a106"
      },
      {
        "hash": "2cfb7b602553f590d1f967a88966ff880afa99be",
        "shortHash": "2cfb7b6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:39:54+03:00",
        "subject": "Check the Add-ons page's Material look in the UI smoke",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cfb7b602553f590d1f967a88966ff880afa99be"
      },
      {
        "hash": "88bc55ce7c7e21ae5fe7fef93df721ea533a2bdd",
        "shortHash": "88bc55c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:38:44+03:00",
        "subject": "Give Add-ons and Firefox's info pages the Material 3 Expressive look",
        "body": "hilal-in-content.css maps Firefox's design tokens to Hilal's Material\ntokens for about:addons and every page built on info-pages.css: pill\nbuttons, M3 switches, a pill navigation drawer, tonal grouped add-on\ncards and a cookie-shaped logo on \"Your tab just crashed\". Pages in the\nparent process get the window's accent and follow it when it changes.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/88bc55ce7c7e21ae5fe7fef93df721ea533a2bdd"
      },
      {
        "hash": "de18251cbed52de4c57e2939ae493dd83b41df88",
        "shortHash": "de18251",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:34:00+03:00",
        "subject": "Check that Turkish covers every Hilal string",
        "body": "check-locales.py now compares the Turkish overlays with the English\nstrings in l10n.patch and the en-US overlays, and runs in Verify patches.\nThe Turkish UI smoke also checks one string per feature at runtime.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de18251cbed52de4c57e2939ae493dd83b41df88"
      },
      {
        "hash": "14aad07178d8354944a3c46f5d0612c101b6803a",
        "shortHash": "14aad07",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:34:00+03:00",
        "subject": "Restore Hilal's Turkish strings and translate the new ones",
        "body": "Two earlier commits overwrote the Turkish browser.ftl and preferences.ftl\nwith only their newest strings, so the welcome screen, workspace dialog,\ntoolbar, About dialog and most of Hilal's settings showed English in\nTurkish builds. The old translations are back, and the new tab page, the\nmenu, the color panel and the remaining settings strings are translated.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14aad07178d8354944a3c46f5d0612c101b6803a"
      },
      {
        "hash": "ea3bd14db76f31b652e7edc807a902abf909ba38",
        "shortHash": "ea3bd14",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T01:29:51+03:00",
        "subject": "Add feature videos and images, and show them in the README and docs",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea3bd14db76f31b652e7edc807a902abf909ba38"
      },
      {
        "hash": "5efbf05320ccc82c23d48511903f67de2b9ceebd",
        "shortHash": "5efbf05",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T00:45:18+03:00",
        "subject": "Fix two UI smoke checks that read too early or the wrong tab",
        "body": "The website check ran in Marionette's content context, which stays on the\ntab the session started with; it now switches to the tab showing the\nsite. The workspace dialog check now waits for Fluent to fill in the\ntitle before reading it.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5efbf05320ccc82c23d48511903f67de2b9ceebd"
      },
      {
        "hash": "fd579c8ba0f0145a2ddcfad6b12454709f2ae67d",
        "shortHash": "fd579c8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T00:07:46+03:00",
        "subject": "Give Firefox's error pages the Material 3 Expressive look",
        "body": "aboutNetError.css now imports hilal-error-pages.css: Hilal's logo on an\nM3 Expressive cookie shape replaces Firefox's fox, and the text, links\nand buttons use Material colors and pill shapes. Error pages run as web\ncontent allowed to load chrome: URLs only, so the sheet and its shape\nlive in chrome://global/skin.\n\nTyping about:bookmarks or about:history, which Firefox does not have,\nopens the matching sidebar panel instead of an error page.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fd579c8ba0f0145a2ddcfad6b12454709f2ae67d"
      },
      {
        "hash": "d1f15a891856cc0d2ef9e48ef4d90de6c229da19",
        "shortHash": "d1f15a8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T00:05:00+03:00",
        "subject": "Use M3 Expressive cookie shapes for the About logo and the active workspace",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d1f15a891856cc0d2ef9e48ef4d90de6c229da19"
      },
      {
        "hash": "7b833a148a9eaa6c2e9870330492503397d014fd",
        "shortHash": "7b833a1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-07T00:04:13+03:00",
        "subject": "Add Material 3 Expressive shapes and rebuild the new tab page with them",
        "body": "hilal-shapes.css and shapes/*.svg provide 24 shapes from the M3\nExpressive shape library (cookies, clovers, sunny, burst, flower, puffy,\nrounded polygons, arch, heart, ...) as masks, generated from formulas so\nthey scale cleanly. They are files rather than data: URIs because\nprivileged pages block data: images.\n\nThe new tab page is rewritten on them: the hours and minutes sit on two\nslowly turning shapes, shortcuts on a shape each with 28px icons instead\nof full-size tiles, an M3 search bar, icon chips and an M3 dialog. It now\nuses the browser's full set of Material tokens. The Bookmarks and\nHistory chips opened about:bookmarks and about:history, which do not\nexist; they now open the sidebar panels, and Downloads opens its window.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b833a148a9eaa6c2e9870330492503397d014fd"
      },
      {
        "hash": "8475fc5fd363b86a7eaf6337261fbafe0c17f5b2",
        "shortHash": "8475fc5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T23:54:53+03:00",
        "subject": "Rebuild the sidebar and bring back the bookmarks and history panels",
        "body": "HilalSidebar.css styles the sidebar from scratch as an M3 navigation\ndrawer: compact pill tab rows 2px apart (Beer CSS's row margins made\nthem 16px apart), split view pairs as one tonal group, and a sentence\ncase Tabs header.\n\nThe footer buttons for bookmarks, history, downloads, passwords and\nprivacy had been lost; they are back, driven by the\nhilal.sidebar.footer.* prefs (now with defaults). Bookmarks and history\nopen Firefox's own panels again: #sidebar-box was hidden even when open.\nThe panel shows as a card next to the sidebar, and its documents get\nthe Material tokens and HilalPanelPages.css. The main menu's Bookmarks\nand History open these panels too.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8475fc5fd363b86a7eaf6337261fbafe0c17f5b2"
      },
      {
        "hash": "ba36e3646a6a9552b3bdc5063eacf283953c4d4d",
        "shortHash": "ba36e36",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:57:41+03:00",
        "subject": "Add hilal-settings.css and load it in Settings",
        "body": "Completes the previous commit, which only removed the old restyle: the\nmanifest entry, the new stylesheet, its jar registration and the\nSettings changes that load it and copy the browser's tokens.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ba36e3646a6a9552b3bdc5063eacf283953c4d4d"
      },
      {
        "hash": "6579cf7a1cd0c7c1b6794e40892ae75d62efea6c",
        "shortHash": "6579cf7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:57:30+03:00",
        "subject": "Rebuild the settings page styling from scratch",
        "body": "The 1300-line rewrite of Firefox's preferences.css is gone; Firefox's own\nsheet stays as it is and hilal-settings.css adds Hilal's layer on top:\nan M3 navigation drawer with a pill indicator, an M3 search bar without a\nfocus ring, tonal cards with grouped rows, M3 switches, filled dropdowns\nand fields, tonal promos, and Hilal's own pane on the same components.\nFirefox's widgets draw in shadow DOM, so their look comes from design\ntokens declared on the widget hosts. Settings now copies the browser\nwindow's Material tokens and follows accent changes, instead of deriving\nits own palette.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6579cf7a1cd0c7c1b6794e40892ae75d62efea6c"
      },
      {
        "hash": "2cf9b9abf1e2c1eb6d98df39be66f3c210baf7d8",
        "shortHash": "2cf9b9a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:38:42+03:00",
        "subject": "Redesign the About dialog as a Material 3 Expressive surface",
        "body": "The logo sits on a large tonal tile, the title is text that follows the\ntheme, the update status is a card with the version as a chip and pill\nbuttons, the project text is on cards and the footer links are text\nbuttons. Firefox's markup and update logic are unchanged.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cf9b9abf1e2c1eb6d98df39be66f3c210baf7d8"
      },
      {
        "hash": "d80636101a5d536d3b1cf9aaa22ea537d97fcbb7",
        "shortHash": "d806361",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:36:27+03:00",
        "subject": "Rebuild the top bar as Material 3 Expressive components",
        "body": "HilalToolbar.css styles the bar from scratch: 40px icon buttons with M3\nstate layers and an expressive press shape, Material Symbols for\nFirefox's extensions, downloads and menu buttons too (a running download\nkeeps Firefox's indicator), an M3 search bar that lifts on focus instead\nof drawing a thick ring, and suggestions as a search view of grouped card\nrows. Suggestion rows drop their Beer CSS classes, and the tab layout\nbutton's tooltip is translated.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d80636101a5d536d3b1cf9aaa22ea537d97fcbb7"
      },
      {
        "hash": "34df4deff966a68e1b67c98e5efb42878994d2b0",
        "shortHash": "34df4de",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:30:25+03:00",
        "subject": "Keep website contributor list and commit counts up to date",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/34df4deff966a68e1b67c98e5efb42878994d2b0"
      },
      {
        "hash": "6ae60cf39574901128138c7152b0e8ae488d6262",
        "shortHash": "6ae60cf",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:28:24+03:00",
        "subject": "Polish the Hilal menu and color panel: unclipped labels and motion",
        "body": "Labels no longer lose their first letter to the ellipsis clip, Beer CSS no\nlonger reshapes hovered rows, and both panels get M3 Expressive motion:\nstate-layer transitions, rows that round into pills when pressed, buttons\nthat shrink on press, an exit animation, and a height transition when the\nmenu switches pages. Reduced motion turns the animations off.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ae60cf39574901128138c7152b0e8ae488d6262"
      },
      {
        "hash": "963d96fe7e5834508dc1db3dd1144d936f15ee0a",
        "shortHash": "963d96f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:26:36+03:00",
        "subject": "Replace Firefox's app menu with Hilal's own Material 3 Expressive menu",
        "body": "The menu button opens a menu built like the color panel: grouped tonal\ncards, Material Symbols icons, keyboard shortcuts, a zoom row and sub pages\nfor More Tools and Help. Items run the same Firefox commands as the stock\nmenu and use Firefox's translated labels.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/963d96fe7e5834508dc1db3dd1144d936f15ee0a"
      },
      {
        "hash": "e54e0241431a7d586550c9be13803ec8cb874cdc",
        "shortHash": "e54e024",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:20:43+03:00",
        "subject": "Lay out the app menu and shared panel parts as M3 Expressive cards",
        "body": "The app menu's rows become tonal card groups with large outer and small\ninner corners, separators turn into gaps, and zoom gets pill buttons.\nPanel headers, content, dropdowns and footer buttons used by the\ntranslations panel, permission prompts and other doorhangers get the same\ntreatment: content on a tonal card, filled rounded dropdowns, pill buttons\nwith a filled default action. The color panel is more compact.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e54e0241431a7d586550c9be13803ec8cb874cdc"
      },
      {
        "hash": "daa46074e5bea31e2efd8ebfdd82f76f1589645c",
        "shortHash": "daa4607",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T22:12:23+03:00",
        "subject": "Fix the Material token bridge and the automatic colors",
        "body": "- hilal-m3-firefox.css declared a default XUL namespace, which also applies\n  to :root; the browser window's root is XHTML, so none of its rules ever\n  matched. Without it the panels, menus and buttons take the M3 tokens.\n- The site and boost accents never reached the window: a <browser>'s\n  ownerGlobal is undefined from a window actor parent.\n- Automatic boosts darkened every page, turning dark sites light. Only\n  pages known to be light are darkened now; a site's own look is learned\n  from a load without an automatic boost on it.\n- A boost can color the browser while its site is shown (new switch in\n  the Colors card).\n- The palette button opens a Material 3 Expressive color panel with the\n  accent colors, the site color switch, the automatic boost mode, an\n  on/off for the current site and the darken switch.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/daa46074e5bea31e2efd8ebfdd82f76f1589645c"
      },
      {
        "hash": "ad026bb5d7d39afd5315adf91eba2938eb32b758",
        "shortHash": "ad026bb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:50:50+03:00",
        "subject": "Website: follow Hilal Browser's accent color when opened in it",
        "body": "A chip in the navigation bar shows up only inside Hilal and switches\nbetween the browser's accent and the site's own colors.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ad026bb5d7d39afd5315adf91eba2938eb32b758"
      },
      {
        "hash": "3df74ab00c5bef0490b6ffd8cac05148e7428adf",
        "shortHash": "3df74ab",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:50:50+03:00",
        "subject": "Add automatic boosts and site-colored browser chrome",
        "body": "Sites without a boost of their own can be recolored with the browser's\naccent color (hilal.boosts.auto.mode: off, all, or compatible, which skips\npages that already style themselves dark), and turned dark while Hilal is\ndark. The browser can also take the selected page's accent color, from its\ntheme-color or guessed from its header and links. Both are in Settings >\nHilal > Automatic Colors.\n\nHilal's own website is told the browser's accent through two attributes\non its root element; no other site can see them.\n\nThe UI smoke checks both against a local page and the live website.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df74ab00c5bef0490b6ffd8cac05148e7428adf"
      },
      {
        "hash": "18113510a67f44c269d892e5841211214d2ea70f",
        "shortHash": "1811351",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:45:27+03:00",
        "subject": "Install desktop-file-utils for appimagetool",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/18113510a67f44c269d892e5841211214d2ea70f"
      },
      {
        "hash": "efd30ec05e7854b5f3ded66c9788612cc385c0af",
        "shortHash": "efd30ec",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:45:08+03:00",
        "subject": "Merge pull request #37 from AtaberkCelil/main",
        "body": "Bugs fixed",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/efd30ec05e7854b5f3ded66c9788612cc385c0af"
      },
      {
        "hash": "554e550bd101f5deec8d42313aa53ec7f0bcfacb",
        "shortHash": "554e550",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:44:01+03:00",
        "subject": "Install ImageMagick in the Linux test job for whole-screen captures",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/554e550bd101f5deec8d42313aa53ec7f0bcfacb"
      },
      {
        "hash": "64cef09d65648e7feb8caa64127633ea755cfb41",
        "shortHash": "64cef09",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T21:43:52+03:00",
        "subject": "Give Firefox's own panels, buttons and dialogs the Material 3 look",
        "body": "hilal-m3-firefox.css maps Firefox's design tokens (buttons, panels, menus,\ninputs, links, focus rings, corner radii) onto Hilal's Material tokens, so\nthe app menu, the translations panel, permission prompts and moz-button\nfollow the same colors and shapes as the Boosts editor and the workspace\naccent. The About dialog loads the same tokens and gets the window's accent\nwhen it opens. The workspace dialog drops its duplicated injected CSS,\nfollows M3 dialog specs and is now translated.\n\nThe UI smoke captures the app menu, the workspace dialog and the About\ndialog, and checks the workspace dialog is translated in Turkish.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64cef09d65648e7feb8caa64127633ea755cfb41"
      },
      {
        "hash": "38c0e10d80802473f281562591afafd5dc272a2d",
        "shortHash": "38c0e10",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T20:37:20+03:00",
        "subject": "Record shell startup failures and fail the UI smoke on them",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/38c0e10d80802473f281562591afafd5dc272a2d"
      },
      {
        "hash": "5a40ac5d1662b1aa5462a6bbdafe3642fb265eb2",
        "shortHash": "5a40ac5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T20:37:08+03:00",
        "subject": "Keep starting the Hilal shell when one startup step fails",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5a40ac5d1662b1aa5462a6bbdafe3642fb265eb2"
      },
      {
        "hash": "60acb1ce24abf180266c280ea34701ebba0a16fe",
        "shortHash": "60acb1c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T20:36:33+03:00",
        "subject": "Ship and test every package users install",
        "body": "The Windows installer was built but never picked up after the move to\npackage-multi-locale, and the AppImage had not been built since the CI\nmove, so v0.4.0-alpha.2 shipped without both. Collect the installer from\nwhere make package writes it and fail when it is missing, build the\nAppImage from the tested tarball, and refuse to publish a release that\nlacks either or a signed update.\n\nThe UI smoke now goes through the welcome screen by clicking it like a\nuser, checks that Firefox's own toolbar and sidebar stay hidden, restarts\nthe browser with the same profile and checks the shell again. Windows also\ninstalls with the setup program and runs that copy in Turkish.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/60acb1ce24abf180266c280ea34701ebba0a16fe"
      },
      {
        "hash": "242014c61fa604c57734b60badd2bf642bb2ac7d",
        "shortHash": "242014c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T20:25:33+03:00",
        "subject": "Generate release notes against the previous desktop release [skip ci]",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/242014c61fa604c57734b60badd2bf642bb2ac7d"
      },
      {
        "hash": "ac4cba115bb26f4c4fc93885ae16cde5dc914365",
        "shortHash": "ac4cba1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T20:25:18+03:00",
        "subject": "Tell macOS users how to open the unsigned app",
        "body": "README, docs/INSTALL-MACOS.md, the website docs and download dialog, and the\nrelease and nightly notes now give the one-line xattr fix.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ac4cba115bb26f4c4fc93885ae16cde5dc914365"
      },
      {
        "hash": "f07cc43f1583171f448e62545195c41a67c62bde",
        "shortHash": "f07cc43",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:15:13+03:00",
        "subject": "Drop desktop workspaces from the roadmap; they already exist",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f07cc43f1583171f448e62545195c41a67c62bde"
      },
      {
        "hash": "0ecf834998544fb390eaa0b15640637883d7f79d",
        "shortHash": "0ecf834",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:14:59+03:00",
        "subject": "Add a roadmap",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ecf834998544fb390eaa0b15640637883d7f79d"
      },
      {
        "hash": "d8fe777587c134588bd55a05e1d141aa70b301a8",
        "shortHash": "d8fe777",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:14:31+03:00",
        "subject": "Test updating the latest release to each build through its own updater",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8fe777587c134588bd55a05e1d141aa70b301a8"
      },
      {
        "hash": "6fc0aa14ba673a334a46db20054660852d6a4aca",
        "shortHash": "6fc0aa1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:09:45+03:00",
        "subject": "Check in the UI smoke that Extreme privacy turns on fingerprinting resistance",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6fc0aa14ba673a334a46db20054660852d6a4aca"
      },
      {
        "hash": "cdf178d4df84369ef6d8058954ac3bfd11b1c877",
        "shortHash": "cdf178d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:08:15+03:00",
        "subject": "Watch for new ESR point releases and test their bump automatically",
        "body": "Also diff test-only pushes against the commit the reused packages were\nbuilt from, so a skipped queued push cannot hide a build change. [skip ci]",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cdf178d4df84369ef6d8058954ac3bfd11b1c877"
      },
      {
        "hash": "beae074f03a35f2e99816b62d5db3291c4717c4d",
        "shortHash": "beae074",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T19:06:12+03:00",
        "subject": "Move to Firefox ESR 153.6.0",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/beae074f03a35f2e99816b62d5db3291c4717c4d"
      },
      {
        "hash": "a01bffafa9936a9d58a6ceb100d1079798779dd7",
        "shortHash": "a01bffa",
        "author": "AtaberkCelil",
        "date": "2026-11-06T17:49:59+03:00",
        "subject": "Merge remote-tracking branch 'origin/main'",
        "body": "# Conflicts:\n#",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a01bffafa9936a9d58a6ceb100d1079798779dd7"
      },
      {
        "hash": "69b79814bf99c9be4d59079f80ffdf7e4834436c",
        "shortHash": "69b7981",
        "author": "AtaberkCelil",
        "date": "2026-11-06T17:44:43+03:00",
        "subject": "Fix BookmarkDao.search crashing on the SQLite ESCAPE clause",
        "body": "In a normal Kotlin string the '\\' between quotes decodes to an escaped\nquote, so the query reaches SQLite with ESCAPE '' and fails. Escape it\nso the ESCAPE character is a single backslash.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/69b79814bf99c9be4d59079f80ffdf7e4834436c"
      },
      {
        "hash": "9399b2a01dd4445ff2ef7c4537d6a846d231c4a9",
        "shortHash": "9399b2a",
        "author": "AtaberkCelil",
        "date": "2026-11-06T17:44:43+03:00",
        "subject": "hil build: actually skip applying patches on Windows",
        "body": "--skip-apply skipped the apply in hil but omitted -SkipApply from the\ninvoked build-windows.ps1, so the script re-applied the patches anyway.\nPass -SkipApply unconditionally: build() always leaves the engine\nalready patched.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9399b2a01dd4445ff2ef7c4537d6a846d231c4a9"
      },
      {
        "hash": "bbd56cc1d81415b2c4a7ad299fd94c758d8ba8fd",
        "shortHash": "bbd56cc",
        "author": "AtaberkCelil",
        "date": "2026-11-06T17:44:25+03:00",
        "subject": "hil: never delete files outside an overlay when syncing",
        "body": "Overlays can live inside upstream folders (e.g. the updater certificates\nin toolkit/mozapps/update/updater), so mirroring during apply/refresh\ndeleted Firefox's own files in engine/ and broke the build. Go back to\nplain recursive copy.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbd56cc1d81415b2c4a7ad299fd94c758d8ba8fd"
      },
      {
        "hash": "12466f2a1dac6666a90dbc0bc14cd47a552c3b98",
        "shortHash": "12466f2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T16:37:35+03:00",
        "subject": "Do not save a compiler cache from a cancelled build",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/12466f2a1dac6666a90dbc0bc14cd47a552c3b98"
      },
      {
        "hash": "018a7a3dd6814f822e175c75efc41fcfa75ee062",
        "shortHash": "018a7a3",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T14:51:41+03:00",
        "subject": "Keep tag builds from deleting main's compiler cache",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/018a7a3dd6814f822e175c75efc41fcfa75ee062"
      },
      {
        "hash": "6361a081e6627da79133343073b2580ea8cf5c14",
        "shortHash": "6361a08",
        "author": "AtaberkCelil",
        "date": "2026-11-06T01:39:53+03:00",
        "subject": "Fix Android runtime bugs",
        "body": "- downloads: expose pre-Android 10 files through FileProvider instead of\n  file:// URIs, which crashed ACTION_VIEW with FileUriExposedException;\n  delete now removes the file or MediaStore entry, not just the row\n- permissions: queue Gecko permission requests instead of overwriting a\n  single callback slot, so concurrent requests (or activity recreation)\n  no longer leave a page waiting forever; pending requests are rejected\n  on destroy\n- live updates: gate in-flight checks on the disabled flag so a download\n  finishing after disable() can no longer resurrect the bundle and cache\n- suggestions: escape LIKE wildcards in history and bookmark search with\n  ESCAPE '\\' so % and _ match literally",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6361a081e6627da79133343073b2580ea8cf5c14"
      },
      {
        "hash": "e738cd98eb79968b210b2a29b69fafabd37c7938",
        "shortHash": "e738cd9",
        "author": "AtaberkCelil",
        "date": "2026-11-06T01:39:49+03:00",
        "subject": "Fix website bugs and leaks",
        "body": "- telemetry.ts: parse the request URL with a constant base; a crafted\n  Host header crashed the handler instead of returning the health JSON\n- telemetry.ts: await the aggregate counter writes before responding;\n  fire-and-forget fetches can be frozen away on serverless and counters\n  silently stop updating\n- releases: filter draft releases out of the GraphQL path so drafts are\n  not served on the public /releases.json, matching the REST fallback\n- DocsPage: section TOC links no longer use bare anchor hashes that the\n  app-wide hash router resolves to the home view, unmounting the docs\n  page mid-click; copy buttons now check clipboard availability\n- formatInline/formatHighlightText: escape HTML before inline markdown\n  formatting so raw content cannot reach dangerouslySetInnerHTML\n- App: fetch releases once with a stale-response guard instead of\n  refetching on every language toggle",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e738cd98eb79968b210b2a29b69fafabd37c7938"
      },
      {
        "hash": "977bca77ebaabcd92d4c034c1c111e43a2c3a54f",
        "shortHash": "977bca7",
        "author": "AtaberkCelil",
        "date": "2026-11-06T01:39:45+03:00",
        "subject": "Fix CI and release asset bugs",
        "body": "- build-target.yml: grant actions:write; the workflow's own permissions\n  block clamps GITHUB_TOKEN, so gh cache delete always failed with 403\n  and killed the job before the package was uploaded\n- release.yml: generate SHA256SUMS after the SBOM step so every released\n  file, including the SBOM itself, gets a checksum entry",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/977bca77ebaabcd92d4c034c1c111e43a2c3a54f"
      },
      {
        "hash": "eddaf98ddcf2bb0bbd353449c62121ca507252b5",
        "shortHash": "eddaf98",
        "author": "AtaberkCelil",
        "date": "2026-11-06T01:39:42+03:00",
        "subject": "Fix build script bugs on Linux, Flatpak and Windows",
        "body": "- build-linux.sh cli step: join CLI args with [@] so multi-argument\n  invocations are not collapsed into one argument\n- build-flatpak.sh: copy icons from changes/browser/branding/hilal\n  instead of the nonexistent branding/ directory, which silently left\n  Flatpak builds without icons\n- build-flatpak.sh / build-appimage.sh: append build_count when the\n  config exists but lacks the key; sed succeeds with no match so the\n  counter could stay 1 forever\n- build-windows.ps1: define Write-Step/Write-Warn/Write-Err before the\n  argument loop; with ErrorActionPreference Stop an unexpected argument\n  previously crashed the script instead of warning",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eddaf98ddcf2bb0bbd353449c62121ca507252b5"
      },
      {
        "hash": "1c271d9a40ecbff20b0ceb15e9b8d8c7feba5ce3",
        "shortHash": "1c271d9",
        "author": "AtaberkCelil",
        "date": "2026-11-06T01:39:37+03:00",
        "subject": "Fix flag handling and reliability bugs in hil",
        "body": "- build: pass faster/binaries/run/package flags independently instead of\n  dropping all but the first on Unix\n- build: only pass -SkipApply to the Windows script when patches were\n  already applied in-process, so --skip-apply no longer builds an\n  unpatched engine\n- apply: make --dry-run actually verify each patch with git apply --check\n- apply: fail when committing an applied patch or overlay fails instead\n  of continuing silently\n- apply/refresh: mirror directory overlays so files deleted from the\n  overlay no longer survive in engine/ and get copied back by refresh\n- refresh: match commits to manifest entries by commit subject instead\n  of trusting positional order only\n- get_patch_files: parse quoted 'diff --git \"a/..\" \"b/..\"' headers so\n  patches with spaces in paths are committed, not left dangling\n- validate/apply/refresh: reject absolute or '..' manifest paths\n- doctor: check rustup for the actually installed msvc target, parse\n  LongPathsEnabled properly and treat failed registry queries as\n  warnings\n- replace path unwraps with anyhow context",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1c271d9a40ecbff20b0ceb15e9b8d8c7feba5ce3"
      }
    ],
    "highlights": {
      "added": [
        "Hilal's own Material 3 Expressive menu replaces Firefox's app menu.",
        "Sidebar and tab settings: tab layout, density and which sidebar buttons show.",
        "The bookmarks and history panels are back in the rebuilt sidebar.",
        "Automatic Boosts and browser colors that follow the website you are on.",
        "The downloads button opens the downloads panel."
      ],
      "changed": [
        "Based on Firefox ESR 153.7.0, which carries Mozilla's latest security fixes.",
        "Google Safe Browsing protection against phishing and malware is on in every package.",
        "Extreme privacy turns on Firefox's fingerprinting resistance.",
        "Every new ESR point release is detected within a day and built and tested automatically.",
        "Every build is tested to update from the previous release through Hilal's own updater.",
        "Material 3 Expressive design across the browser: the top bar, sidebar, new tab page, settings, About dialog, Firefox's own panels and dialogs, site information and downloads panels, the Library window, Add-ons, passwords, and error and info pages.",
        "The new tab page and the active workspace use Material 3 Expressive shapes."
      ],
      "fixed": [
        "Hilal's Turkish strings are restored and every new string is translated.",
        "The Hilal shell keeps starting when one of its startup steps fails.",
        "The logo stays readable in light mode.",
        "The bookmark panel's fields no longer touch its edges."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.4.0-alpha.3",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.4.0-alpha.2...v0.4.0-alpha.3"
  },
  {
    "tag": "v0.4.0-alpha.2",
    "version": "0.4.0-alpha.2",
    "isDev": false,
    "date": "2026-11-06T12:33:43+03:00",
    "commitCount": 32,
    "commits": [
      {
        "hash": "132a99bece9e766c26d25d160266f8b233814d3f",
        "shortHash": "132a99b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T12:33:43+03:00",
        "subject": "Release 0.4.0-alpha.2",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/132a99bece9e766c26d25d160266f8b233814d3f"
      },
      {
        "hash": "723f56d6157549ce3b67ad2cae7f87ab42098746",
        "shortHash": "723f56d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T03:04:29+03:00",
        "subject": "Give the Linux smoke tests room for a cold apt cache",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/723f56d6157549ce3b67ad2cae7f87ab42098746"
      },
      {
        "hash": "55c74d87c061d152786792719dd7479adc45b06f",
        "shortHash": "55c74d8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T02:15:28+03:00",
        "subject": "Never fail a build over compiler cache cleanup",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/55c74d87c061d152786792719dd7479adc45b06f"
      },
      {
        "hash": "e6e5dc610d45abd7d459f6df00497499bcfbe089",
        "shortHash": "e6e5dc6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T02:08:17+03:00",
        "subject": "Let the build workflow delete superseded caches",
        "body": "A reusable workflow's permissions block replaces the caller's, so the\ncache cleanup step only had contents: read. Spotted by AtaberkCelil in #37.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e6e5dc610d45abd7d459f6df00497499bcfbe089"
      },
      {
        "hash": "179e2f1586e783ca78c600394d55d8fe5ab3fa42",
        "shortHash": "179e2f1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T01:49:21+03:00",
        "subject": "Cache apt packages in the Linux and Flatpak test jobs too",
        "body": "The Wayland smoke test timed out after 30 minutes spent downloading\npackages from the slow Azure mirror. The install logic moves into\nscripts/ci/apt-install.sh, shared by the build and test jobs.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/179e2f1586e783ca78c600394d55d8fe5ab3fa42"
      },
      {
        "hash": "9fcfb75b9ef66bc630550a51f7d8f8af23893434",
        "shortHash": "9fcfb75",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T01:07:32+03:00",
        "subject": "Speed up CI and keep its compiler cache warm",
        "body": "- Delete superseded sccache entries after a successful build; three\n  ~900 MB caches per run filled the 10 GB limit, and eviction of the\n  newest one makes the next build start cold.\n- Keep the build dependency .debs in the Actions cache; the Azure apt\n  mirror sometimes took 8 minutes for 16 MB.\n- Free runner disk space in the background while the source is fetched.\n- Pushes that only touch tests, packaging, docs or the website retest\n  the newest packages instead of building.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9fcfb75b9ef66bc630550a51f7d8f8af23893434"
      },
      {
        "hash": "ef8e76c3319501f451d3ad208bbc6a2d3cbe04e6",
        "shortHash": "ef8e76c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T00:33:51+03:00",
        "subject": "Keep build secrets and the MAR tool in RUNNER_TEMP",
        "body": "/mnt is not writable by the runner user, so creating the signed update\nfailed on Linux and Windows as soon as HILAL_MAR_SIGNING_KEY was set.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef8e76c3319501f451d3ad208bbc6a2d3cbe04e6"
      },
      {
        "hash": "85b0d1d787b6fd9819d5e30405181a6ed39423ac",
        "shortHash": "85b0d1d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-06T00:11:07+03:00",
        "subject": "Build Turkish into the browser instead of shipping an unsigned langpack",
        "body": "Release builds enforce signed langpacks, so the bundled Turkish XPI never\nloaded. CI now packages with mach package-multi-locale (HILAL_LOCALES,\ndefault tr), setup-locales fetches the firefox-l10n revision pinned for\nthis Firefox version, and the smoke test checks that tr is an available\nlocale. The langpack XPI, its builder and the prefs that tried to allow\nunsigned langpacks are removed.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/85b0d1d787b6fd9819d5e30405181a6ed39423ac"
      },
      {
        "hash": "5c55947d5c2dbd85340f6b17ba7afb5423f1b5ae",
        "shortHash": "5c55947",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-05T23:24:23+03:00",
        "subject": "Use io.github.VastSea0.Hilal as the Linux app ID",
        "body": "The gkdevstudio name is retired and there is no domain, so use the\nGitHub-based ID that Flathub verifies through the GitHub account. Also\nset the AppStream metadata license to CC0-1.0, since appstreamcli\nrejects MPL-2.0 there and that failed the Flatpak CI job.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c55947d5c2dbd85340f6b17ba7afb5423f1b5ae"
      },
      {
        "hash": "7e497d7fa4cf891e59cd414f886b065d00db7406",
        "shortHash": "7e497d7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-05T01:51:41+03:00",
        "subject": "Package distribution/ in every build so policies and uBlock ship",
        "body": "package-manifest.in only packaged distribution/ for Mozilla's own\nbuilds, so no Hilal package (tarball, DMG, zip, installer or Flatpak)\ncarried policies.json or the bundled add-ons: uBlock Origin never\ninstalled and the updater had no Hilal update URL. The CI UI smoke\ncaught it on all four platforms; local runs from the objdir hid it.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e497d7fa4cf891e59cd414f886b065d00db7406"
      },
      {
        "hash": "bbab627dda05734eb7a3b44543fd1fd66ddf065f",
        "shortHash": "bbab627",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-05T01:18:41+03:00",
        "subject": "Start each platform's tests as soon as its own build is done [skip ci]",
        "body": "The build matrix made every test wait for the slowest build (Windows).\nEach target is now its own call of build-target.yml.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbab627dda05734eb7a3b44543fd1fd66ddf065f"
      },
      {
        "hash": "a5a6967d5a9f9908abac9164c842896bbdda57d3",
        "shortHash": "a5a6967",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T22:58:06+03:00",
        "subject": "Let a running CI build finish instead of cancelling it on each push [skip ci]",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5a6967d5a9f9908abac9164c842896bbdda57d3"
      },
      {
        "hash": "5e831366499870943220dd639d0fab561ad98eb1",
        "shortHash": "5e83136",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T22:38:36+03:00",
        "subject": "Keep Android-only changes out of the desktop CI [skip ci]",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5e831366499870943220dd639d0fab561ad98eb1"
      },
      {
        "hash": "ba31e4555eb03e170bf94308d66787f5af4b0b92",
        "shortHash": "ba31e45",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T22:37:56+03:00",
        "subject": "Add signed live updates to the Android app",
        "body": "A signed bundle built from android/ota/ is published on the rolling\nandroid-ota GitHub release and checked by the app at start, on return to\nthe foreground and every six hours. It carries feature flags, start page\nnotices, search engines, bangs and site fixes, which the built-in Hilal\nLive extension registers as content scripts, plus the newest APK release\nso older apps offer the update. The app verifies an ECDSA P-256\nsignature against a compiled-in key and refuses older bundles. Live\nupdates can be turned off in settings.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ba31e4555eb03e170bf94308d66787f5af4b0b92"
      },
      {
        "hash": "c7267b4fef7c69c7d2c04da5f1ea8546af4c5caf",
        "shortHash": "c7267b4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T22:30:27+03:00",
        "subject": "Add workspaces to the Android app",
        "body": "Normal tabs belong to a workspace. The tab overview shows a workspace\nstrip to switch, create and edit them, and a long press on a tab card\nmoves it to another workspace. Like the desktop containers, a workspace\ncan keep its own cookies and logins through a Gecko session context,\nwhich is cleared when the workspace is deleted.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c7267b4fef7c69c7d2c04da5f1ea8546af4c5caf"
      },
      {
        "hash": "210cf3409c82b61bf615127da94edc627e7aa615",
        "shortHash": "210cf34",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:59:54+03:00",
        "subject": "Check bundled add-ons, policies, updates and Safe Browsing in the UI smoke [skip ci]",
        "body": "Runs the release checks against the running browser: uBlock Origin is\nactive, policies load, updates point at Hilal's server (or are off in the\nFlatpak) and whether a Safe Browsing key is built in. The Turkish\nlanguage pack check is reported as a known issue: release builds reject\nthe self-built, unsigned langpack, so the Turkish UI never loads.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/210cf3409c82b61bf615127da94edc627e7aa615"
      },
      {
        "hash": "af5dd8358be8fbc7dd15e7a82510a6d6c45740d4",
        "shortHash": "af5dd83",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:56:29+03:00",
        "subject": "List only installable files in the website download dialog",
        "body": "The dialog showed every release asset, labelling update MARs, checksums\nand the SBOM as Linux tarballs and hil.exe as the Windows installer. Also\nstop promising a universal DMG and .deb packages that are not built.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af5dd8358be8fbc7dd15e7a82510a6d6c45740d4"
      },
      {
        "hash": "2cb16cf8c5ad6ba3f15d295c3dec9845c17f31b4",
        "shortHash": "2cb16cf",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:55:27+03:00",
        "subject": "Make the Flatpak manifest buildable and test it in CI [skip ci]",
        "body": "The manifest expected an archive that was never in git, pointed at icon\npaths that do not exist and replaced Hilal's policies.json, dropping the\nbundled uBlock and langpack policies. It now repackages the tested Linux\nrelease tarball like Zen's Flathub app, merges DisableAppUpdate into the\nexisting policies and lets Flathub's external data checker pick up new\nreleases. CI builds it from the fresh tarball and runs the UI smoke\ninside the sandbox.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2cb16cf8c5ad6ba3f15d295c3dec9845c17f31b4"
      },
      {
        "hash": "d72739ac2fe208401dc67b772fea64f13bee371b",
        "shortHash": "d72739a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:53:28+03:00",
        "subject": "Document the zero-cost rule and CI-as-test-lab for agents [skip ci]",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d72739ac2fe208401dc67b772fea64f13bee371b"
      },
      {
        "hash": "882acf72ad07ba2415338508c46b3e5398237822",
        "shortHash": "882acf7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:53:01+03:00",
        "subject": "Share one build ID across platforms, add Rust cross targets, allow release calls",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/882acf72ad07ba2415338508c46b3e5398237822"
      },
      {
        "hash": "471dee2a7cdc04f0f2beb8d47508c4dcfc90281c",
        "shortHash": "471dee2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:53:01+03:00",
        "subject": "Release through the CI pipeline with signed updates for every platform [skip ci]",
        "body": "release.yml now calls ci.yml, so a release is built and UI-tested\nexactly like main and is published only when all platforms pass. It\nthen attaches signed MARs for Linux, macOS and Windows and an update\nmanifest covering all three. MARs carry the Firefox app version, since\nthe updater refuses one lower than the installed version, and the macOS\nMAR is made from the ad-hoc signed bundle on the macOS runner.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/471dee2a7cdc04f0f2beb8d47508c4dcfc90281c"
      },
      {
        "hash": "c6e8546ba39220a8508b9af6a9b1652ce4620bf0",
        "shortHash": "c6e8546",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:47:55+03:00",
        "subject": "Fetch only the pinned Firefox commit in hil setup [skip ci]",
        "body": "A blob-less clone still downloads Firefox's whole commit history and\ntook over 15 minutes per CI job. A depth-1 fetch of the pinned commit is\nall apply and refresh need.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c6e8546ba39220a8508b9af6a9b1652ce4620bf0"
      },
      {
        "hash": "5dd9c3ccf11a583b8f8f5145c03f6e7c897c7314",
        "shortHash": "5dd9c3c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:47:04+03:00",
        "subject": "Build with a Google Safe Browsing key when one is configured [skip ci]",
        "body": "Without a key Firefox's phishing and malware protection does nothing.\nThe key is free for non-commercial use; CI reads it from the\nHILAL_SAFEBROWSING_API_KEY secret and warns when it is missing.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5dd9c3ccf11a583b8f8f5145c03f6e7c897c7314"
      },
      {
        "hash": "3f0b92cf060df68e1e7c70b5cb5fe4516f0a5c6f",
        "shortHash": "3f0b92c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:47:04+03:00",
        "subject": "Turn RLBox library sandboxing back on for shipped builds [skip ci]",
        "body": "It was switched off to save build time. Firefox sandboxes several\nthird-party libraries with it on every desktop platform; keep it off only\nfor HILAL_DEV_BUILD and the offline Flatpak build.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f0b92cf060df68e1e7c70b5cb5fe4516f0a5c6f"
      },
      {
        "hash": "53160b115fcfc5207846822fde07a6e1a7038f14",
        "shortHash": "53160b1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:46:02+03:00",
        "subject": "Make and verify a signed update MAR in every CI build [skip ci]",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53160b115fcfc5207846822fde07a6e1a7038f14"
      },
      {
        "hash": "fe95ac861f648afd48e9da5f1f42bd92443415d8",
        "shortHash": "fe95ac8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:46:02+03:00",
        "subject": "Sign updates with new keys through build-mar [skip ci]",
        "body": "The private keys behind the old updater certificates are gone, so no\nrelease could ever ship a signed update. Replace both certificates with\nnew RSA-4096 ones and sign MARs with Mozilla's build-mar and a PEM key,\nwhich works on Linux for cross-compiled macOS and Windows builds. The\nsigned MAR is verified against the certificate the updater ships with.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fe95ac861f648afd48e9da5f1f42bd92443415d8"
      },
      {
        "hash": "539a6c5ef55a1736dae03db3f01365feb201680f",
        "shortHash": "539a6c5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:38:44+03:00",
        "subject": "Build and UI-test every main push on free GitHub runners",
        "body": "Linux is built natively; macOS and Windows are cross-compiled on Linux\nlike Mozilla and Zen do, with the macOS SDK and Windows sysroot\nbootstrapped from Mozilla's public toolchain index. Each package is then\nlaunched on its own OS (Linux under X11 and Wayland) and checked through\nMarionette with a dependency-free script that also takes screenshots.\nPackages that pass are published as the rolling nightly pre-release.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/539a6c5ef55a1736dae03db3f01365feb201680f"
      },
      {
        "hash": "279b8b6b04cfaa3817d1e0773a063b27c2327f17",
        "shortHash": "279b8b6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-04T21:31:47+03:00",
        "subject": "Show the window buttons on Windows and Linux",
        "body": "The shell hid the titlebar button box everywhere except macOS. Keep the\ntraffic light sizing macOS-only, put the caption buttons at the end of\nthe top row (start when GTK places them on the left), and let upstream\nrules hide them when the system draws the titlebar.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/279b8b6b04cfaa3817d1e0773a063b27c2327f17"
      },
      {
        "hash": "80f3709086808338f669d114d87cdaa0d500b5c5",
        "shortHash": "80f3709",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-02T21:43:53+03:00",
        "subject": "Give the macOS release build the real rustc and cargo instead of rustup proxies",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/80f3709086808338f669d114d87cdaa0d500b5c5"
      },
      {
        "hash": "fd4217b9888ff57efb52cfce16b6e2e64977f767",
        "shortHash": "fd4217b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-02T20:47:12+03:00",
        "subject": "Pin Python 3.13 in the macOS release build so toolchain bootstrap works",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fd4217b9888ff57efb52cfce16b6e2e64977f767"
      },
      {
        "hash": "d8e67956c0889d5c0e41aeee6125772471f82fdc",
        "shortHash": "d8e6795",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-02T13:17:37+03:00",
        "subject": "Build an ad-hoc signed macOS DMG in CI when Apple signing secrets are missing",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8e67956c0889d5c0e41aeee6125772471f82fdc"
      },
      {
        "hash": "6b8ef221968f33c4a03e430a34401cb2d601fc90",
        "shortHash": "6b8ef22",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-02T00:11:24+03:00",
        "subject": "Name the Windows release assets after Hilal and skip the xpt archive",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b8ef221968f33c4a03e430a34401cb2d601fc90"
      }
    ],
    "highlights": {
      "added": [
        "Updates are signed with Hilal's own keys and checked before they install, on Linux, macOS and Windows.",
        "Safe Browsing protection is built in when a Google Safe Browsing key is configured for the build."
      ],
      "changed": [
        "Turkish is built into the browser instead of shipping as a separate language pack, so it works out of the box.",
        "The Linux and Flatpak app ID is now io.github.VastSea0.Hilal.",
        "RLBox library sandboxing is turned back on.",
        "The policies and uBlock Origin ship in every package.",
        "Every release is built and UI-tested on Linux (X11 and Wayland), macOS and Windows before it is published."
      ],
      "fixed": [
        "The window buttons show on Windows and Linux.",
        "The website download dialog lists only installable files.",
        "The Windows release files are named after Hilal."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.4.0-alpha.2",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.4.0-alpha.1...v0.4.0-alpha.2"
  },
  {
    "tag": "v0.4.0-alpha.1",
    "version": "0.4.0-alpha.1",
    "isDev": false,
    "date": "2026-11-01T20:12:52+03:00",
    "commitCount": 140,
    "commits": [
      {
        "hash": "a235697b8da52fc939a29da0ef30fc316213ccfb",
        "shortHash": "a235697",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T20:12:52+03:00",
        "subject": "Bootstrap Mozilla's toolchains in CI release builds",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a235697b8da52fc939a29da0ef30fc316213ccfb"
      },
      {
        "hash": "71caba5cb7415aac0dae8ef58089fdcc9afbb2b5",
        "shortHash": "71caba5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T19:59:14+03:00",
        "subject": "Install cbindgen in the release builds",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/71caba5cb7415aac0dae8ef58089fdcc9afbb2b5"
      },
      {
        "hash": "cf5f0006013d3e1b78db2075c17333f5915fbbd9",
        "shortHash": "cf5f000",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T19:47:34+03:00",
        "subject": "Use current desktop screenshots in the Flatpak metainfo",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cf5f0006013d3e1b78db2075c17333f5915fbbd9"
      },
      {
        "hash": "76f5f33add45639bf032f367ff3c577cc365703e",
        "shortHash": "76f5f33",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T19:46:21+03:00",
        "subject": "Release v0.4.0-alpha.1",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/76f5f33add45639bf032f367ff3c577cc365703e"
      },
      {
        "hash": "6c936e145b58bfaf93524ee8d1243a240f460b44",
        "shortHash": "6c936e1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T19:46:21+03:00",
        "subject": "Ignore the local Vercel link and env files",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6c936e145b58bfaf93524ee8d1243a240f460b44"
      },
      {
        "hash": "eef8f4e00de976f84fedf29df0e9d1c92b538bfb",
        "shortHash": "eef8f4e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T17:40:02+03:00",
        "subject": "Add the launch film to the website's home page",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eef8f4e00de976f84fedf29df0e9d1c92b538bfb"
      },
      {
        "hash": "e4a7299904168c49ce2ab1c69e7362fe579e71dd",
        "shortHash": "e4a7299",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:58:45+03:00",
        "subject": "Fix the website description and stop loading the icon font twice",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e4a7299904168c49ce2ab1c69e7362fe579e71dd"
      },
      {
        "hash": "b603a3421790398d9ca3a99837c884586f8b5391",
        "shortHash": "b603a34",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:58:45+03:00",
        "subject": "Load the website's changelog, docs and privacy pages on demand",
        "body": "The commit history was part of the first download for every visitor.\nContributors now come from a small file of their own, and the other pages\nload when opened, cutting the main bundle from 729 KB to 444 KB.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b603a3421790398d9ca3a99837c884586f8b5391"
      },
      {
        "hash": "6f8cd6bf27806152fa07123be6b1e998e21df08e",
        "shortHash": "6f8cd6b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:58:45+03:00",
        "subject": "List every release on the website and pick a real download for each system",
        "body": "GitHub's REST release list leaves out releases made by the build workflow,\nso the site only saw five releases. The server now lists releases through\nGraphQL, the page loads them from /api/releases, each system gets the\nnewest release with a file for it, the hil tool is never offered as the\nbrowser, and the made-up fallback release with dead links is gone.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f8cd6bf27806152fa07123be6b1e998e21df08e"
      },
      {
        "hash": "f2377106c31fc93d1e6022053b36b5ad33067e78",
        "shortHash": "f237710",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:48:33+03:00",
        "subject": "Drop the unused react-icons package from the website",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f2377106c31fc93d1e6022053b36b5ad33067e78"
      },
      {
        "hash": "411da42de86596c32488066e0bf6ddfef58d0d92",
        "shortHash": "411da42",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:48:33+03:00",
        "subject": "List the open source projects Hilal uses and their licenses",
        "body": "Add THIRD_PARTY_NOTICES.md with what each project is used for, how it\nis included and its license, a README section, and a Hilal Browser\nComponents section in about:license with the MIT texts the bundled\nBeer CSS and M3E files require.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/411da42de86596c32488066e0bf6ddfef58d0d92"
      },
      {
        "hash": "d38fbb77e50d10b6decd0b083fae76080f0457a5",
        "shortHash": "d38fbb7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:43:26+03:00",
        "subject": "Rebuild the Turkish language pack with the new Boost editor strings",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d38fbb77e50d10b6decd0b083fae76080f0457a5"
      },
      {
        "hash": "5c49a1c30741399229bd9550c2f0af4b3d1c021b",
        "shortHash": "5c49a1c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:43:03+03:00",
        "subject": "Redesign the Boost editor in Material 3 Expressive",
        "body": "Replace Zen's layout with Hilal's own: a color wheel, a connected button\ngroup for invert, theme and adjust, inline sliders, font chips, a size\nstepper, a case segmented button and connected tiles for Zap, Focus and\nCustom CSS.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c49a1c30741399229bd9550c2f0af4b3d1c021b"
      },
      {
        "hash": "3e12f40ebec6561e47081eb12fcf95302311df84",
        "shortHash": "3e12f40",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:30:09+03:00",
        "subject": "Document how Boosts are built and how to enable sharing",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3e12f40ebec6561e47081eb12fcf95302311df84"
      },
      {
        "hash": "0e07e2e81eb4f1fe4db181b4fb737e899230f906",
        "shortHash": "0e07e2e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:29:00+03:00",
        "subject": "Keep the Boost editor's font card visible in dark mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0e07e2e81eb4f1fe4db181b4fb737e899230f906"
      },
      {
        "hash": "42c8ad269b3d92d40eec081da0fe182217fd53d0",
        "shortHash": "42c8ad2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:25:36+03:00",
        "subject": "Note the return of Boosts and compact mode in the changelog",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42c8ad269b3d92d40eec081da0fe182217fd53d0"
      },
      {
        "hash": "1d9c5a5d464d396f4296467f1f98df7cd5060ccd",
        "shortHash": "1d9c5a5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:25:10+03:00",
        "subject": "Rebuild the Turkish language pack with the Boosts strings",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d9c5a5d464d396f4296467f1f98df7cd5060ccd"
      },
      {
        "hash": "ad33f065a13fabfd069ba5a9fef661d1da27224e",
        "shortHash": "ad33f06",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:19:05+03:00",
        "subject": "Keep en-US out of the custom locale list",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ad33f065a13fabfd069ba5a9fef661d1da27224e"
      },
      {
        "hash": "64a18d422507addd48ab75cf34c8caa32b86fce3",
        "shortHash": "64a18d4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:18:27+03:00",
        "subject": "Add night-only Boosts that apply only while Hilal is dark",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64a18d422507addd48ab75cf34c8caa32b86fce3"
      },
      {
        "hash": "541ea6456e787fdbaabcb9792da0a2fc77c1fbcf",
        "shortHash": "541ea64",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:16:04+03:00",
        "subject": "Give the Boost share and receive dialogs the shell's colors and buttons",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/541ea6456e787fdbaabcb9792da0a2fc77c1fbcf"
      },
      {
        "hash": "ed14e7d6408e508515642902770a02f92a8efdad",
        "shortHash": "ed14e7d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:13:49+03:00",
        "subject": "Show the Zap bar as a floating Material toolbar",
        "body": "The browser window never defined the bar's element, so it rendered as an\nempty box; load its module on demand. Also put the code editor's back\narrow before its label.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed14e7d6408e508515642902770a02f92a8efdad"
      },
      {
        "hash": "a54b2bddda0ad5634365dcc8989f1a084543d410",
        "shortHash": "a54b2bd",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:09:55+03:00",
        "subject": "Theme the Boosts editor and dialogs with the shell's Material colors",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a54b2bddda0ad5634365dcc8989f1a084543d410"
      },
      {
        "hash": "b143ec02d7fb2ae1fecdeafaee28a1a6e88f0b27",
        "shortHash": "b143ec0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:06:21+03:00",
        "subject": "Add a Boost button and menu to the address bar",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b143ec02d7fb2ae1fecdeafaee28a1a6e88f0b27"
      },
      {
        "hash": "76e1ca9cbbc10e0bde6c9e8e32bd7837937af760",
        "shortHash": "76e1ca9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T16:06:21+03:00",
        "subject": "Port Zen's Boosts with its color backend",
        "body": "Per-site colors, fonts, text size and case, Zap, Focus, custom CSS and\nsharing, adapted from Zen Browser's MPL-2.0 Boosts for ESR 153.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/76e1ca9cbbc10e0bde6c9e8e32bd7837937af760"
      },
      {
        "hash": "c1348f870492f97099598369a5f6010f530ac2aa",
        "shortHash": "c1348f8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T15:41:46+03:00",
        "subject": "Host shared Boosts on the website",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1348f870492f97099598369a5f6010f530ac2aa"
      },
      {
        "hash": "aaee9792097809f46470d5e0f02f1df05ccc585d",
        "shortHash": "aaee979",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T02:02:44+03:00",
        "subject": "Show System Language in Hilal's language setting until one is chosen",
        "body": "Without an explicit choice Firefox reports the OS locale as requested,\nfor example en-TR, which the selector added as a raw code. Select the\nSystem Language entry instead, and show the native name for a chosen\nlocale that has no language pack.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aaee9792097809f46470d5e0f02f1df05ccc585d"
      },
      {
        "hash": "811ce38ff15cc89c1beec866e303e759490a135d",
        "shortHash": "811ce38",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T02:02:44+03:00",
        "subject": "Tidy the settings navigation, cards and theme picker",
        "body": "- The navigation buttons were 52px tall with Firefox's own 34px button\n  and accent bar inside, because the styles targeted a ::part the\n  component does not expose. Style the button through the variables\n  moz-page-nav-button reads and give the heading room from the list.\n- Firefox cards padded their host, article and content, so their titles\n  sat far inside the card. Leave the padding to moz-card itself, and\n  give Hilal's cards the same padding so both line up.\n- The icons in Hilal's card headers were never drawn: their svg tags had\n  no namespace, so the XHTML parser made them empty XUL elements that\n  still pushed the titles to the right.\n- Website appearance tiles were sized to their labels; make them equal.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/811ce38ff15cc89c1beec866e303e759490a135d"
      },
      {
        "hash": "b56a0a2dc4427669a242ea6362b4230a4d7086fe",
        "shortHash": "b56a0a2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:52:20+03:00",
        "subject": "Open the release notes and download dialog from the browser's links",
        "body": "Desktop builds point their update details at /releases and their manual\nupdate link at /download, but the site only knew /changelog and showed\nthe home page for both. Treat /releases as the release notes and open\nthe download dialog on /download.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b56a0a2dc4427669a242ea6362b4230a4d7086fe"
      },
      {
        "hash": "9448833f3a3474dba52674c0f2a27b2b29ac98ac",
        "shortHash": "9448833",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:48:16+03:00",
        "subject": "Animate the shell like the Android app",
        "body": "Closed tabs now shrink out of the vertical list and the horizontal strip\ninstead of vanishing, horizontal tabs grow in when opened, the address\nbar suggestions and the workspace, layout and theme menus scale in from\nwhere they open, and tabs and shell buttons tighten their corners and\nshrink a little while pressed. Workspace switches still swap the tab\nlist at once, and everything stays still with reduced motion.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9448833f3a3474dba52674c0f2a27b2b29ac98ac"
      },
      {
        "hash": "320886914c38277ed2f94ddc3ecb7334e08e104d",
        "shortHash": "3208869",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:45:19+03:00",
        "subject": "Bring compact mode back for the Material shell",
        "body": "Compact mode was dropped with the old interface, but its shortcuts\nstayed and did nothing. In the shell it now hides the sidebar, the top\nbar or both; moving the pointer to the left or top edge of the window\nslides them in over the page, and they slide out again when the pointer\nleaves. Both are switches in a new Compact mode card in Hilal's\nsettings and toggle with Cmd/Ctrl+Alt+M and Cmd/Ctrl+Alt+T. The top\nbar setting now uses the same pref name in the shell and in settings.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/320886914c38277ed2f94ddc3ecb7334e08e104d"
      },
      {
        "hash": "2c188127ff3bdbaf5a97ae1b4cd2bf3d806a0093",
        "shortHash": "2c18812",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:45:19+03:00",
        "subject": "Run each Hilal keyboard shortcut once per key press",
        "body": "The shortcut manager's init ran twice, so its command listener was\nadded twice and every Hilal shortcut fired two times: toggles such as\nCmd/Ctrl+Alt+E ended where they started and the next and previous\nworkspace shortcuts skipped a workspace. Initialize only once.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c188127ff3bdbaf5a97ae1b4cd2bf3d806a0093"
      },
      {
        "hash": "a8b5b75f7a86d8eb7a52047e193a80862686d2f9",
        "shortHash": "a8b5b75",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:39:10+03:00",
        "subject": "Flatten the settings page cards and drop Firefox-only extras",
        "body": "Each setting row inside a card was drawn as its own bordered box, and\nnested options added another box inside it, so cards held three or four\nlayers of borders. Show the rows as plain lines with dividers, like the\nHilal panes, unbox Firefox's cards when they sit inside a Hilal card,\nand stop setting-group from adding extra space between cards.\n\nAlso hide Mozilla's \"Same settings, new look!\" redesign banner and drop\nthe Firefox mascot from the default browser prompt.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a8b5b75f7a86d8eb7a52047e193a80862686d2f9"
      },
      {
        "hash": "75f26e535e07e4af5139fd8e59b847a21588b109",
        "shortHash": "75f26e5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:27:44+03:00",
        "subject": "Make custom keyboard shortcuts for Firefox commands take effect",
        "body": "Firefox's own key elements take their key and modifiers from Fluent, and\nthe shortcut manager re-inserts the keyset after applying overrides, so\nFluent translated them again and put the default keys back. Overrides\nonly ever worked for Hilal's own untranslated keys. Hold the\ndata-l10n-id aside while a key is overridden and restore it on reset.\n\nThe shell also caught Cmd/Ctrl+T and Cmd/Ctrl+L itself, so those kept\nworking after being reassigned. Firefox's commands already reach the\nshell's address bar through the redirected gURLBar.focus and select,\nso drop that handler.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/75f26e535e07e4af5139fd8e59b847a21588b109"
      },
      {
        "hash": "7ca3fb5f6b53d9b34efa2dc8e7ffe26e40ec9e79",
        "shortHash": "7ca3fb5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:22:52+03:00",
        "subject": "Lay out the shell's dropdown menus as vertical lists",
        "body": "The workspace, layout and theme menus are opened with an inline\ndisplay: flex, so their items ran in a row: in horizontal tab mode the\nworkspace menu showed the workspaces side by side with a vertical\nseparator and a wrapped \"New Workspace\". Give the menus a column\nlayout, their own surface and item styles, and localize the new\nworkspace entry.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7ca3fb5f6b53d9b34efa2dc8e7ffe26e40ec9e79"
      },
      {
        "hash": "5b067dc053bcf812b1f16d284b688ee1a2fea1f0",
        "shortHash": "5b067dc",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:22:52+03:00",
        "subject": "Size the shell from Beer's 16px root again",
        "body": "Beer CSS measures everything in rem and expects a 16px root. Its html\nrule used to give browser chrome that root; since scoping Beer to the\nshell, chrome kept its 11px root and every rem-based size in the shell\nshrank by 11/16, which made the suggestion details 8px tall and\nsqueezed the address bar. Resolve Beer's rem values to pixels when\ngenerating hilal-beer.css instead of changing Firefox's own root size.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5b067dc053bcf812b1f16d284b688ee1a2fea1f0"
      },
      {
        "hash": "ed5d300df8bd36547b3b362c7a29853c0a5a55d3",
        "shortHash": "ed5d300",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:17:34+03:00",
        "subject": "Stop clipping toolbar icons and drawing square hovers in the shell",
        "body": "Firefox pads the icon box of toolbar buttons, which pushed the 18px icons\noutside the shell's 32px buttons, and paints its own hover background\nand focus ring on that box. The buttons also kept appearance: auto, so\nmacOS drew its square toolbar bezel on hover. Reset both so the round\nbutton is the only hover and focus indicator.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed5d300df8bd36547b3b362c7a29853c0a5a55d3"
      },
      {
        "hash": "b48029db939f12aa546befafd2ed829a73d52113",
        "shortHash": "b48029d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:11:17+03:00",
        "subject": "Join the segments of settings' segmented buttons",
        "body": "The settings stylesheet padded each m3e-button-segment host, and since\nthe segment draws its outline inside its shadow root, the padding\nshowed up as gaps between the segments.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b48029db939f12aa546befafd2ed829a73d52113"
      },
      {
        "hash": "6b5a8208fb8a74f2c5688dd905b52097cf29bb09",
        "shortHash": "6b5a820",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T01:10:14+03:00",
        "subject": "Make the About dialog describe Hilal and link to working pages",
        "body": "The dialog listed \"Mozilla Firefox Official Build\" and\n\"mozilla-official - 1.0\" from Mozilla's distribution.ini, which the\nuBlock patch shipped unconditionally, plus a \"hilal - 1\" line from\nunused distribution prefs. Its text and donation, terms and privacy\nlinks were Mozilla's or pointed at the repository.\n\nStop shipping distribution.ini, drop the distribution prefs, describe\nHilal in its own words with links to the contributors, contribution\nguide, issue tracker, source code and privacy policy, and add Turkish\ntranslations. Also keep the wordmark's words together, shorten the\nversion line so it fits next to \"What's new\", and match the macOS\ntitle bar to the dark dialog.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b5a8208fb8a74f2c5688dd905b52097cf29bb09"
      },
      {
        "hash": "2d7c88fb429fa1ee506830af7a172ca87843a741",
        "shortHash": "2d7c88f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:48:39+03:00",
        "subject": "Show current desktop and Android screenshots in the README",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d7c88fb429fa1ee506830af7a172ca87843a741"
      },
      {
        "hash": "f22fa35ab9fb74bd4d0a958d921b1d9f2e769ad0",
        "shortHash": "f22fa35",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:48:14+03:00",
        "subject": "Present the website's screenshots in frames that follow the site theme",
        "body": "Every feature tab now has its own screenshot (layout, workspaces,\nprivacy, search shortcuts, add-ons) instead of two images repeated, in\nlight and dark versions that follow the site theme. Desktop shots sit\nin a window frame and Android shots in a phone frame. The hero pairs\nthe new tab page with the Android start page, and the Android section\nlets visitors pick a feature to see its screen.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f22fa35ab9fb74bd4d0a958d921b1d9f2e769ad0"
      },
      {
        "hash": "9c805eb1dfa027af4d4b192a5fa150590f1b049f",
        "shortHash": "9c805eb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:31:00+03:00",
        "subject": "Cover the settings page padding behind the sticky search field",
        "body": ".main-content has 24px of top padding, which a sticky top: 0 leaves\nopen, so settings scrolled past the search field stayed visible above\nit.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c805eb1dfa027af4d4b192a5fa150590f1b049f"
      },
      {
        "hash": "cbde70348bd284ca06ab2cefabe5bcf040f98b59",
        "shortHash": "cbde703",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:19:57+03:00",
        "subject": "Stop clipping the address bar suggestions in the shell",
        "body": "Scoping Beer CSS turned its body rule into a rule on every .beer root,\nso the shell header got overflow-x: hidden and cut off the suggestion\ndropdown that hangs below it. Carry over only the inherited text styles\nfrom Beer's html and body rules.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cbde70348bd284ca06ab2cefabe5bcf040f98b59"
      },
      {
        "hash": "9ac559f31493051e46119812f44c11a77c9dfb00",
        "shortHash": "9ac559f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:11:44+03:00",
        "subject": "Show current desktop and Android 2.0 screenshots on the website",
        "body": "Replace the pre-ESR desktop images, which showed compact mode and the\nold new tab page, with screenshots of the current shell, and add an\nAndroid section with screenshots of the 2.0 app.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9ac559f31493051e46119812f44c11a77c9dfb00"
      },
      {
        "hash": "573b281f2f696e29579563bae2c5685f2371e7b9",
        "shortHash": "573b281",
        "author": "Egehan KAHRAMAN",
        "date": "2026-11-01T00:10:13+03:00",
        "subject": "Redesign the new tab page and connect it to its window through an actor",
        "body": "The page sent search, navigation and theme requests over a\nBroadcastChannel that never reaches browser chrome from the content\nprocess, so searches went to a hardcoded DuckDuckGo, about: links did\nnothing and the page never followed the window's accent color. A\nHilalNewTab actor now carries those requests: searches go through the\nshell like the address bar (bangs, fixup, default engine), and the\ntheme updates live when the accent changes.\n\nThe new layout has a large clock and date card, a search field,\nshortcut tiles and quick links. Shortcut icons come from the large\nsite icons Firefox ships for its own new tab page or from the favicon\ncache, so the page no longer fetches favicons from the sites.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/573b281f2f696e29579563bae2c5685f2371e7b9"
      },
      {
        "hash": "8a01e9442e909b56d8365b5264137b5a5fe4424d",
        "shortHash": "8a01e94",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:47:55+03:00",
        "subject": "Keep Beer CSS from restyling Firefox's own menus and panels",
        "body": "Beer CSS was imported into browser.xhtml as is, so its page-level rules\n(html and body fonts, label font-size, a universal selector) also hit\nthe app menu and other panels: menu item labels shrank to zero height\nand disappeared. Generate hilal-beer.css, which wraps Beer in\n@scope (.beer) so only the shell's elements get it, and load that\ninstead.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8a01e9442e909b56d8365b5264137b5a5fe4424d"
      },
      {
        "hash": "796394c9d0af9f49a94c3b3eeac31ffc54496e16",
        "shortHash": "796394c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:37:48+03:00",
        "subject": "Drop an unused option and a redundant default from the macOS build script",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/796394c9d0af9f49a94c3b3eeac31ffc54496e16"
      },
      {
        "hash": "6f448ed0efecd37603ad02970d3c911936605cc9",
        "shortHash": "6f448ed",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:36:12+03:00",
        "subject": "Record the ESR move and shell changes in the changelog",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f448ed0efecd37603ad02970d3c911936605cc9"
      },
      {
        "hash": "ea9a57a9baefc26e4390915206b7745cae8c42ce",
        "shortHash": "ea9a57a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:35:58+03:00",
        "subject": "Rewrite the website's Android and upstream sync docs from the real code",
        "body": "The Android section described files, settings and a privacy model that\nthe app never had. Base it on docs/MOBILE.md instead, and describe\nmoving to the next ESR point release for upstream syncs.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea9a57a9baefc26e4390915206b7745cae8c42ce"
      },
      {
        "hash": "1ef7c980351df3660d835e2b9aa700765a2696fc",
        "shortHash": "1ef7c98",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:34:24+03:00",
        "subject": "Add contributing and security guides and describe the Android app in the README",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1ef7c980351df3660d835e2b9aa700765a2696fc"
      },
      {
        "hash": "4ff15586a0a979e5b22f997884ed1399302095b7",
        "shortHash": "4ff1558",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:33:45+03:00",
        "subject": "Remove the unused Fenix build path and update ESR version examples",
        "body": "The Android app lives in android/ and is built with Gradle against\nGeckoView from Maven, as docs/MOBILE.md describes. The old scripts and\nmozconfigs for building Fenix from engine/ were no longer used.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ff15586a0a979e5b22f997884ed1399302095b7"
      },
      {
        "hash": "a2d05ef4ffdb3d60e08813326ad8b0742b967a23",
        "shortHash": "a2d05ef",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:33:06+03:00",
        "subject": "Make the privacy policy and Play Store texts match what the Android app does",
        "body": "The policy and the Data safety guide claimed that the device model was\ncollected, that no camera, microphone or location permissions were\nrequested, and the store listing claimed zero telemetry. None of that\nmatched the code: the app sends an opt-out daily ping with a random\ninstallation ID, app and Android version, CPU architecture, language and\na few settings, and requests camera, microphone and location for sites.\n\nAlso point store links at the project site instead of a personal one,\ndrop the unused duplicate policy copies, and replace leftover\ninstructions that referred to another AI tool.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a2d05ef4ffdb3d60e08813326ad8b0742b967a23"
      },
      {
        "hash": "863d38951a2d9754d1e8f9df83cac92bb9435ccd",
        "shortHash": "863d389",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:29:53+03:00",
        "subject": "Add an opt-in dev build mode and drop a machine-specific PATH from the macOS build",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/863d38951a2d9754d1e8f9df83cac92bb9435ccd"
      },
      {
        "hash": "bd8fe052dc3791366540bc45e405f0359b14d47a",
        "shortHash": "bd8fe05",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:29:21+03:00",
        "subject": "Remove outdated screenshots of the pre-ESR and compact mode interfaces",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd8fe052dc3791366540bc45e405f0359b14d47a"
      },
      {
        "hash": "90f041f29caac777dab4ae2024d9d4056262de84",
        "shortHash": "90f041f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:29:08+03:00",
        "subject": "Describe the current Material shell on the website instead of removed features",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90f041f29caac777dab4ae2024d9d4056262de84"
      },
      {
        "hash": "3bc7e69f156f36cab6d847ce8d15d16da609fa30",
        "shortHash": "3bc7e69",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-31T20:28:06+03:00",
        "subject": "Drop the AI Studio scaffolding and unused packages from the website",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3bc7e69f156f36cab6d847ce8d15d16da609fa30"
      },
      {
        "hash": "90fe3bec8b2e901c824973d08380d7eda5135b82",
        "shortHash": "90fe3be",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T21:58:14+03:00",
        "subject": "Keep the mach state on the internal disk by default",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90fe3bec8b2e901c824973d08380d7eda5135b82"
      },
      {
        "hash": "20db3f62792e8c64c626ded5f1b7c6830edf0c51",
        "shortHash": "20db3f6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:28:31+03:00",
        "subject": "Keep the minified release APK from Android CI for testing",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/20db3f62792e8c64c626ded5f1b7c6830edf0c51"
      },
      {
        "hash": "bfcde7d06426d2fcd136b41b02b112e0480bc1e6",
        "shortHash": "bfcde7d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:23:19+03:00",
        "subject": "Let R8 ignore java.beans references from GeckoView's SnakeYAML",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bfcde7d06426d2fcd136b41b02b112e0480bc1e6"
      },
      {
        "hash": "8fa36f1f9718cb59664d86f24703f47c1a13d4fe",
        "shortHash": "8fa36f1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:17:51+03:00",
        "subject": "Show typed addresses as addresses, not searches, in the editor",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fa36f1f9718cb59664d86f24703f47c1a13d4fe"
      },
      {
        "hash": "90c6fc084f6c2c63969210ff310863743ffe3535",
        "shortHash": "90c6fc0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:11:59+03:00",
        "subject": "Build the minified release variant on Android CI too",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/90c6fc084f6c2c63969210ff310863743ffe3535"
      },
      {
        "hash": "7fc96d508c5d03304ccf418b5f9ea48230ceb934",
        "shortHash": "7fc96d5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:07:20+03:00",
        "subject": "Fix Android compile errors found by CI",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7fc96d508c5d03304ccf418b5f9ea48230ceb934"
      },
      {
        "hash": "951b6c135e08f6bc0e85b5e79f5d468fe7fd0642",
        "shortHash": "951b6c1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:03:55+03:00",
        "subject": "Move GeckoProvider out of the ignored engine/ path",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/951b6c135e08f6bc0e85b5e79f5d468fe7fd0642"
      },
      {
        "hash": "02e89d3b7423ed5c1ee5bc8accb47b5217f3980e",
        "shortHash": "02e89d3",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T04:00:55+03:00",
        "subject": "Build Android with AGP 9.5 and compile SDK 37",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/02e89d3b7423ed5c1ee5bc8accb47b5217f3980e"
      },
      {
        "hash": "7e64b462b31fb9564f25931dd818d71e9466cd6d",
        "shortHash": "7e64b46",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:58:27+03:00",
        "subject": "Use the runner's Android SDK instead of setup-android",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e64b462b31fb9564f25931dd818d71e9466cd6d"
      },
      {
        "hash": "c0244ef8f60b7b0700c09f38db4d7ff3f5c39997",
        "shortHash": "c0244ef",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:57:27+03:00",
        "subject": "Build Android on CI and publish signed releases from android-v tags",
        "body": "Every push touching android/ builds a debug APK. Tags android-vX.Y.Z\nbuild a release APK and AAB signed with the upload key from repository\nsecrets, refuse to publish a debug-signed APK, and attach the APK and\nits SHA-256 to a GitHub release. The old workflow signed each release\nwith the runner's throwaway debug key, so installed apps could not\nupdate.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c0244ef8f60b7b0700c09f38db4d7ff3f5c39997"
      },
      {
        "hash": "aba5db58d60ebbc08bae764a125699fa2d54546f",
        "shortHash": "aba5db5",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:57:27+03:00",
        "subject": "Rewrite the Android app on Material 3 Expressive",
        "body": "The old interface imitated Material 3 Expressive with custom shapes and\nanimations, vibrated on every tap, kept history and bookmarks only in\nmemory, and auto-accepted every add-on permission. Replace it with:\n\n- the real expressive components and MotionScheme from material3 1.5;\n- a bottom address bar whose pill carries all gestures: tap to edit,\n  swipe sideways to switch tabs with the page following the finger,\n  swipe up for the tab overview, long press for quick actions;\n- haptics only when a drag crosses its commit point or on long press;\n- Room-backed history, bookmarks and downloads, and a saved tab session;\n- page dialogs, site permissions, context menus, find in page;\n- add-on permission prompts, with only the bundled uBlock auto-accepted;\n- downloads streamed from Gecko's own response into MediaStore.\n\nSettings keep their SharedPreferences keys, so the search engine and the\ntelemetry choice survive the upgrade. The signing password is no longer\nhardcoded in the build file.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aba5db58d60ebbc08bae764a125699fa2d54546f"
      },
      {
        "hash": "99845221cdb59a9f3a805c6d3bf93f30044c7b71",
        "shortHash": "9984522",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:57:27+03:00",
        "subject": "Keep Android releases out of the desktop updater and offer APKs on Android",
        "body": "Android and desktop releases share the repository, so the newest release\ncould be either. The desktop updater now skips android- and mobile- tags,\nthe download button picks the newest APK release on Android and the\nnewest desktop release elsewhere, and /android/latest.apk redirects to\nthe current APK.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/99845221cdb59a9f3a805c6d3bf93f30044c7b71"
      },
      {
        "hash": "53a5ad8c8f617cb71242c0b24fac03b452fc96c8",
        "shortHash": "53a5ad8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:11:07+03:00",
        "subject": "Keep only Lepton's icon rules and turn them on",
        "body": "Hilal shipped all of Firefox-UI-Fix behind hilal.uifix.enabled, which\nnothing set, so none of its 31k lines ran. Replace it with Lepton's Icons\nsection (menus, context menus, panels, library) from upstream d800e21,\nenable it with upstream's recommended userChrome.icon.* prefs, and ship\nexactly the SVGs it references: 17 were missing, 58 were unused.\n\nscripts/sync-lepton-icons.sh regenerates the stylesheet and icons from\nupstream's compiled CSS. The Lepton overrides file and its settings\nstrings go away with the rest.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53a5ad8c8f617cb71242c0b24fac03b452fc96c8"
      },
      {
        "hash": "ea967c6b8501137e01d9072c93cdfb9c0ea63df5",
        "shortHash": "ea967c6",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:11:07+03:00",
        "subject": "Remove the Tahoe theme and leftover compact mode styles",
        "body": "The Tahoe glass theme was off by default and its actor was already gone.\nDrop hilal-tahoe.css, its pref, the shell's message to the missing\nHilalTahoe actor, the compact mode and Safari sidebar CSS in sidebar.css\nthat nothing turned on any more, and their settings strings.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ea967c6b8501137e01d9072c93cdfb9c0ea63df5"
      },
      {
        "hash": "eade111cc7d7f06fc4f4c3df15a2ad7c1c6e8c56",
        "shortHash": "eade111",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-30T03:10:51+03:00",
        "subject": "Ignore the local intro video project",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eade111cc7d7f06fc4f4c3df15a2ad7c1c6e8c56"
      },
      {
        "hash": "8f71711578da4f6db14e532557eaf4e06591bbc3",
        "shortHash": "8f71711",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:25:02+03:00",
        "subject": "Open the tab context menu at the pointer",
        "body": "The shell opened tabContextMenu anchored below the tab row; Firefox\nopens its context menus at the pointer. Mouse invocations now use\nopenPopupAtScreen with the event's coordinates, and keyboard\ninvocations, which have none, keep the row anchor. On macOS the menu\nis native, so its final position could only be checked through the\ncall arguments, not by measuring the popup.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f71711578da4f6db14e532557eaf4e06591bbc3"
      },
      {
        "hash": "2589c1bac86264ae8007a705cc3b9c608c8d4fa8",
        "shortHash": "2589c1b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:21:39+03:00",
        "subject": "Localize the shell's labels and tooltips",
        "body": "The shell hardcoded its suggestion labels (\"Results\", \"SWITCH TO TAB\",\n\"Search with ...\"), layout menu entries and several tooltips in\nEnglish. Back and reload pointed at Firefox ids that do not exist on\nESR, and the close button used a menu item string that never reaches\nan HTML title. All of these now use Hilal Fluent messages, with Turkish\ntranslations, including the toolbar tooltips that had none. Messages on\nicon buttons carry only attributes so Fluent leaves the icon in place.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2589c1bac86264ae8007a705cc3b9c608c8d4fa8"
      },
      {
        "hash": "ee5fd87fa6ebbb539f08ff46386dd14789edc4f0",
        "shortHash": "ee5fd87",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:17:42+03:00",
        "subject": "Remove dead Boosts hooks from the shell",
        "body": "Boosts is not part of the Material shell build, so gHilalBoosts never\nexists; the theme menu item, page action handler and accent-color branch\nthat referred to it could never run.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee5fd87fa6ebbb539f08ff46386dd14789edc4f0"
      },
      {
        "hash": "c18efb8703ec9ef6f5a4bc1d7065789d73fc312a",
        "shortHash": "c18efb8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:14:43+03:00",
        "subject": "Mark private windows in the shell and keep their address bar empty",
        "body": "The shell's chrome looked identical in private and normal windows; once\na site replaced about:privatebrowsing nothing showed that the window\nwas private. The top bar now carries Firefox's private browsing\nindicator and label. The address bar also showed \"about:privatebrowsing\"\ninstead of staying empty; blank pages are now detected with Firefox's\nisBlankPageURL.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c18efb8703ec9ef6f5a4bc1d7065789d73fc312a"
      },
      {
        "hash": "81f401a13b138f1bb5a4498d469bc198cf389e12",
        "shortHash": "81f401a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:11:47+03:00",
        "subject": "Hide the shell during video and other DOM fullscreen",
        "body": "Firefox hides its toolbars when a page goes fullscreen, but the shell's\ntop bar, sidebar and the padded, rounded content frame stayed, so\nfullscreen video was boxed into 1012x768 of a 1280x830 window. The\nshell is now hidden and the frame removed while inDOMFullscreen is set.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/81f401a13b138f1bb5a4498d469bc198cf389e12"
      },
      {
        "hash": "9aeaab0404bcd963bcab4c7f2ce5ebed86aa043b",
        "shortHash": "9aeaab0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T01:07:15+03:00",
        "subject": "Send urlbar focus to the shell and fix pinned extension sync on ESR",
        "body": "Firefox focuses its own urlbar for new windows, new tabs and commands\nsuch as File > Open Location, but that urlbar sits in the hidden\ntoolbar, so the focus was lost and typed text went nowhere. Those calls\nnow focus the shell's address bar, and the initial focus decision for\na new window is repeated once the shell exists.\n\nPinned extension buttons were never moved into the shell because\nCustomizableUI.getWidgetNode is not public on ESR; the exception also\naborted the rest of the sync. The public getWidget().forWindow() API is\nused instead.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9aeaab0404bcd963bcab4c7f2ce5ebed86aa043b"
      },
      {
        "hash": "d4f84d9d22640989c0b58790062d68e7f743b312",
        "shortHash": "d4f84d9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T00:58:11+03:00",
        "subject": "Leave tab and reload shortcuts to Firefox's own commands",
        "body": "The shell handled Accel+T/W/R itself by key letter only, so\nAccel+Shift+T opened a blank tab instead of reopening the closed one,\nAccel+Shift+W closed a tab instead of the window, Accel+Shift+R did a\nnormal reload, and closing skipped Firefox's multi-tab warning and\nlast-tab handling. Only shortcuts that would otherwise focus the\nhidden native urlbar are taken over now: Accel+L, Alt+D on Windows and\nLinux, and Accel+T so the new tab focuses the shell's address bar.\n\nAddresses sent from the Hilal new tab page now go through the same\nnavigation path as the address bar instead of a system-principal load.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d4f84d9d22640989c0b58790062d68e7f743b312"
      },
      {
        "hash": "12d92185635e84c5f732c33015ac6df2f73c26c3",
        "shortHash": "12d9218",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T00:54:47+03:00",
        "subject": "Show the downloads button and main menu in the shell toolbar",
        "body": "The shell hid Firefox's toolbar without carrying over the main menu\nbutton, so on Windows and Linux, which have no menu bar by default,\nprint, find, history, add-ons and new private window were unreachable\nfrom the UI. Downloads also gave no feedback because the downloads\nbutton lived in the hidden toolbar. Both native buttons now sit at the\nend of the shell's top bar, so their panels anchor there and the\ndownloads button keeps Firefox's show-when-needed behaviour.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/12d92185635e84c5f732c33015ac6df2f73c26c3"
      },
      {
        "hash": "5c32eb4955b20b59a4ede2c8bb34ece106837c90",
        "shortHash": "5c32eb4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T00:51:28+03:00",
        "subject": "Anchor site info and permission prompts to the shell's address bar",
        "body": "The shell hides Firefox's urlbar, so every doorhanger (location, camera,\npassword saving, add-on installs) lost its anchor and opened at the\nwindow's top-left corner. PopupNotifications now falls back to the\nshell's security icon when Firefox's own fallbacks are hidden.\n\nThat icon could not be clicked, leaving no way to see a site's\ncertificate or permissions; it now opens the identity panel and is\nreachable by keyboard. It also showed a lock for any https URL; it now\nfollows Firefox's identity state, so mixed content, certificate errors\nand overrides are not presented as secure.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c32eb4955b20b59a4ede2c8bb34ece106837c90"
      },
      {
        "hash": "718f2e01f1379fbf0814844abb0bd60b0ed9ae7a",
        "shortHash": "718f2e0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-21T00:45:21+03:00",
        "subject": "Make the shell address bar follow Firefox's loading and privacy rules",
        "body": "The shell's own address bar loaded every typed address with the system\nprincipal through gBrowser.loadURI, guessed addresses with a\n\"has a dot and no space\" rule (so localhost:8000 became a search and\nfile.txt became https://file.txt) and fell back to Google when no\nengine was found. It now resolves input with Services.uriFixup, loads\nthrough openTrustedLinkIn like the address bar, and refuses typed\njavascript: URLs.\n\nLive search suggestions were fetched on every keystroke regardless of\nbrowser.search.suggest.enabled, which Hilal's privacy levels turn off,\nand in private windows, with a hardcoded Google endpoint as fallback.\nThey now honour those prefs and the private-window rule.\n\nFocusing an empty address bar no longer opens a list of open tabs, and\nthe current tab is not offered as a \"switch to tab\" result.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/718f2e01f1379fbf0814844abb0bd60b0ed9ae7a"
      },
      {
        "hash": "7b9325fb1e2546e8cc8ba552748a8fbf53b569e5",
        "shortHash": "7b9325f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T23:43:33+03:00",
        "subject": "Rewrite the welcome screen as a short, plain setup flow",
        "body": "The previous screen stacked badges, glows, pills and a summary card over\nfour crowded steps, shipped a 730 KB stylesheet, and maximized the\nwindow when it closed. It is replaced by an intro and three steps:\ntheme and tab layout, privacy level and search engine, then optional\nstarter workspaces, default browser and import. Accent colors and\npinned sites stay in Settings.\n\nThe privacy descriptions now match what each level sets. Balanced was\ndescribed as enabling fingerprinting resistance, disabling WebGL and\nclearing cookies on close; it does none of these.\n\nThe markup avoids header/main/footer and resets Beer's global button\nstyles, which otherwise turned the overlay into a page grid and drew\na full-window ripple ellipse. Search engines come from SearchService,\nsince Services.search does not exist on ESR. The window buttons are\nstill borrowed for the header and restored on close, and the unused\nwelcome screenshots are dropped from the jar.",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b9325fb1e2546e8cc8ba552748a8fbf53b569e5"
      },
      {
        "hash": "eca090e8894baa199089353b55e1da9209f18b71",
        "shortHash": "eca090e",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T23:25:10+03:00",
        "subject": "Adopt the Material 3 Expressive shell on Firefox ESR 153",
        "body": "Port the shell from feature/material3-expressive-ui onto the ESR base.\nOnly the Material work itself was carried over: the branch's stale\ncopies of upstream files (including 627 lines reverted in updater.cpp),\nthe Mach port IPC hack, the statfs patch and the sandbox/GPU-process\nprefs were left out.\n\nAs on the branch, the shell replaces Boosts, Tahoe, the sidebar\nredesign, compact mode and the Lepton prefs, so their patches and the\nBoosts layout backend are gone.\n\nFixes found while testing the build:\n- Welcome: lost the macOS window buttons and the menubar copy of them\n  when the overlay closed; set sidebar.revamp=true, which would bring\n  back the native sidebar next to the shell's; wrote the tab layout to\n  a pref the shell does not read; showed the old 10-step copy because\n  Fluent strings overrode the 4-step headings; offered Boosts as an\n  accent mode; rendered the GitHub tile invisible.\n- Shell borrowed the #TabsToolbar window buttons that AIWindow anchors\n  on (TypeError at startup); it now takes the #nav-bar copy.\n- Settings: the M3E component bundle was never packaged, so no switch\n  rendered; Material buttons listened for XUL \"command\" events and\n  did nothing; upstream pane stylesheets were dropped; Boosts, compact\n  mode and native sidebar controls were wired to nothing; titles and\n  buttons fell back to hardcoded Turkish; the Bangs form used the\n  removed XUL grid and overflowed.\n\nEvery upstream file is now owned by exactly one patch, so patches no\nlonger depend on each other's context. The applied tree matches the\nbuild that was tested.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eca090e8894baa199089353b55e1da9209f18b71"
      },
      {
        "hash": "ed1022a0c99606bcba5180df80d45f6ade4a8f6a",
        "shortHash": "ed1022a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T21:22:01+03:00",
        "subject": "Support an engine/ symlinked to an external disk on macOS",
        "body": "Ignore engine when it is a symlink, include mozconfigs/base from the\nrepository rather than $topsrcdir/.., and drop the objdir name\nhardcoded to a Darwin 25.5 host so mach picks the default.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed1022a0c99606bcba5180df80d45f6ade4a8f6a"
      },
      {
        "hash": "c567dc487d59c7d2e36f77a5b166332574532f26",
        "shortHash": "c567dc4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T21:22:01+03:00",
        "subject": "hil: move an existing engine to a new pin instead of recloning",
        "body": "setup recloned all of Firefox when upstream.lock changed, and apply\nonly created upstream-base when it was missing, so 'apply --force'\nafter a pin bump reset the tree to the old base. setup now fetches the\nnew commit into the existing checkout (keeping ignored build\ndirectories and refusing to discard local edits), and apply refuses to\nrun when upstream-base does not match the lock.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c567dc487d59c7d2e36f77a5b166332574532f26"
      },
      {
        "hash": "7678eb46e0b0ac32f683338c0f9ada5d2ce40308",
        "shortHash": "7678eb4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:45:04+03:00",
        "subject": "Bring the Material 3 Expressive website redesign to main",
        "body": "Ports the www/ changes from feature/material3-expressive-ui (Beer CSS,\nMaterial Symbols, redesigned download dialog, changelog build fixes for\nshallow clones) on top of main, keeping what main added after the\nbranch diverged: the Android download entries, mobile docs, privacy\npolicy page, telemetry endpoint and the keystore/secret ignore rules.\n\nThe branch copy claimed \"no telemetry\" outright. The Android app sends\nopt-out anonymous statistics, so the hero, privacy story and FAQ now say\nthat only the desktop browser sends no telemetry.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7678eb46e0b0ac32f683338c0f9ada5d2ce40308"
      },
      {
        "hash": "cf72ac0257a0ea453c2f7f03825e55a764da7f38",
        "shortHash": "cf72ac0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:37:41+03:00",
        "subject": "Rebase onto Firefox ESR 153.5.1",
        "body": "Hilal now tracks the Extended Support Release instead of a Nightly\nsnapshot. The patches were written for 153.0a1, the base ESR 153 was\nbranched from, so the rebase was small; ESR receives security and\nstability fixes for a year without feature churn.\n\nConflicts resolved: Hilal version display, the Hilal userContext rules\nin urlbar-searchbar.css, appended prefs in firefox.js, and the Boosts\nfields in nsPresContext.h and SVGImageContext.h, which now coexist with\nthe StyleLinkParameters members added on ESR.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cf72ac0257a0ea453c2f7f03825e55a764da7f38"
      },
      {
        "hash": "277925d47e25e11542bae6b4cf55cab2b3bf263d",
        "shortHash": "277925d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:29:00+03:00",
        "subject": "Strip whitespace-only changes from patches",
        "body": "compact-mode-preferences.patch reindented 337 unrelated lines of\nfirefox.js, and several other patches carried similar noise. These hunks\nconflict with every upstream change nearby. Indentation-sensitive files\n(moz.build, Python, YAML, Fluent, jar manifests) were left untouched.\nIgnoring whitespace, the applied tree is unchanged.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/277925d47e25e11542bae6b4cf55cab2b3bf263d"
      },
      {
        "hash": "a37db220121da00651f1e5f9fff7862f06025be2",
        "shortHash": "a37db22",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:05:08+03:00",
        "subject": "Remove transparent macOS chrome",
        "body": "The patch forced every top-level window non-opaque regardless of the\npref and modified WebRender, nsCocoaWindow and StaticPrefList, which\nmade it a crash source and a rebase burden. macOS now uses the same\nopaque surfaces as the other platforms.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a37db220121da00651f1e5f9fff7862f06025be2"
      },
      {
        "hash": "fe8b4fc3b3cfdecb69d82fd9b87292780820afbb",
        "shortHash": "fe8b4fc",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:01:34+03:00",
        "subject": "Keep only Hilal signing certificates in the updater overlay",
        "body": "The other 55 files were unchanged upstream copies, and the moz.build\nchange is already carried by secure-update-signatures.patch.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fe8b4fc3b3cfdecb69d82fd9b87292780820afbb"
      },
      {
        "hash": "c78fd407d55434a56a99873c76c365151e14cdd6",
        "shortHash": "c78fd40",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:00:17+03:00",
        "subject": "Replace themes/shared snapshot with Hilal-only overlay and a patch",
        "body": "The overlay shipped 455 copies of upstream files, 448 of them unchanged.\nOn any newer base they silently reverted upstream fixes. The 7 files\nHilal actually modifies are now a patch, so upstream changes surface as\nconflicts. The applied tree on 153.0a1 is byte-identical.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c78fd407d55434a56a99873c76c365151e14cdd6"
      },
      {
        "hash": "954bb0d79a8056380c08cbc170883dc65f200712",
        "shortHash": "954bb0d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-10-20T20:00:17+03:00",
        "subject": "Restore upstream pin to 153.0a1, the base the patch stack targets",
        "body": "The pin was moved to 157.0a1 in 565690b, but the rebased patches only\nlanded on the Material 3 Expressive branch, leaving 23 of 31 patches\nfailing to apply on main.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/954bb0d79a8056380c08cbc170883dc65f200712"
      },
      {
        "hash": "bbfc33118f3f78ff0c39498cf7ff6c5040ce71cd",
        "shortHash": "bbfc331",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-21T20:21:19+03:00",
        "subject": "Fix desktop profile initialization by setting MOZ_APP_PROFILE to Hilal",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbfc33118f3f78ff0c39498cf7ff6c5040ce71cd"
      },
      {
        "hash": "9c7432cc0b7d01ecc4a73268e844b35324588374",
        "shortHash": "9c7432c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-20T01:30:55+03:00",
        "subject": "chore(android): bump version to 1.1.0 (versionCode 3)",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c7432cc0b7d01ecc4a73268e844b35324588374"
      },
      {
        "hash": "96b2fbc57de29387663e358bb218b211f186508a",
        "shortHash": "96b2fbc",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-20T00:24:53+03:00",
        "subject": "feat(android): support deep linking and external application intents",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/96b2fbc57de29387663e358bb218b211f186508a"
      },
      {
        "hash": "7c1a098264867c2763fd882c3c85e017f2093a2e",
        "shortHash": "7c1a098",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-20T00:09:12+03:00",
        "subject": "fix(android): resolve content cut-off under docked Omnibox and bottom bar",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c1a098264867c2763fd882c3c85e017f2093a2e"
      },
      {
        "hash": "1f3ca960f82dee0504bf2c2b55e9c11efe207878",
        "shortHash": "1f3ca96",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-20T00:04:27+03:00",
        "subject": "fix(android): resolve share crash in OptionsBottomSheet",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f3ca960f82dee0504bf2c2b55e9c11efe207878"
      },
      {
        "hash": "4cf3d61e80770734687aa88df51a125fda81a907",
        "shortHash": "4cf3d61",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-20T00:01:03+03:00",
        "subject": "fix(android): resolve share crash and streamline Omnibox editing UX",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4cf3d61e80770734687aa88df51a125fda81a907"
      },
      {
        "hash": "84a558143f3c44fdcd20519d9a0767e18df64165",
        "shortHash": "84a5581",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-13T12:30:24+03:00",
        "subject": "security: enforce strict TELEMETRY_ADMIN_SECRET without hardcoded fallback",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/84a558143f3c44fdcd20519d9a0767e18df64165"
      },
      {
        "hash": "395b8d02b62ed30f2863026e31824cb9b0244eea",
        "shortHash": "395b8d0",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-13T12:27:12+03:00",
        "subject": "fix(telemetry): restrict telemetry stats behind admin secret key",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/395b8d02b62ed30f2863026e31824cb9b0244eea"
      },
      {
        "hash": "6ebbb0b7fdd42b6bdc08455000701ef0275761c1",
        "shortHash": "6ebbb0b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-13T12:20:14+03:00",
        "subject": "feat: add first run installation tracking, anonymous installation ID, and live stats",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6ebbb0b7fdd42b6bdc08455000701ef0275761c1"
      },
      {
        "hash": "29b0d6203848ecf8d5d57bcdfc117eff5c5f1426",
        "shortHash": "29b0d62",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-13T12:09:21+03:00",
        "subject": "feat: add zero-sdk anonymous telemetry endpoint and privacy opt-out toggle",
        "body": "- Add TelemetryManager in Android with pure Kotlin HttpURLConnection and 24h throttling\n- Add user-facing Anonymous Usage Reports toggle in SettingsScreen under Privacy & Security\n- Add /api/telemetry serverless endpoint in Vercel to sanitize Zero-PII and forward to Firestore /hilal-browser collection\n- Add rewrite rule in vercel.json for /api/telemetry",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29b0d6203848ecf8d5d57bcdfc117eff5c5f1426"
      },
      {
        "hash": "5c0f76f0519e29ef17de82d9de6519aef43ae8b9",
        "shortHash": "5c0f76f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-12T21:22:00+03:00",
        "subject": "feat(android): add default ublock origin, add-ons manager, tab vault, and customizable new tab",
        "body": "- Bundle uBlock Origin extension by default and auto-enable on launch\n- Add Firefox WebExtensions management screen with AMO link and custom XPI installer\n- Redesign minimal new tab page with customizable shortcuts grid and workspace badge\n- Implement Candy Browser-style Tab Vault with coverflow depth transforms and spring dismiss\n- Decouple top and bottom toolbar scroll-hide behaviors and fix floating omnibox layout\n- Add custom search engine management with %s query parameter formatting",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c0f76f0519e29ef17de82d9de6519aef43ae8b9"
      },
      {
        "hash": "9c3e3349132b319e059e9e44bd83786dc399ce0a",
        "shortHash": "9c3e334",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-12T21:00:39+03:00",
        "subject": "feat(android): implement tactile haptics and pixelplayer-style bouncy spring motion",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c3e3349132b319e059e9e44bd83786dc399ce0a"
      },
      {
        "hash": "434a74f3ca2e821e9af6d3320bd2fe182e629530",
        "shortHash": "434a74f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-12T20:51:06+03:00",
        "subject": "feat(android): rewrite ui and ux with material 3 expressive design",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/434a74f3ca2e821e9af6d3320bd2fe182e629530"
      },
      {
        "hash": "2c2309390e868d22009c93a243b09aeab9d5a118",
        "shortHash": "2c23093",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T22:53:09+03:00",
        "subject": "refactor(www): restore full docs page layout and integrate mobile architecture subcategory",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c2309390e868d22009c93a243b09aeab9d5a118"
      },
      {
        "hash": "06eece43011c31afa08e43a085428645cd0da154",
        "shortHash": "06eece4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T22:40:03+03:00",
        "subject": "fix(ci): handle shallow clones and missing tags gracefully in changelog builder",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/06eece43011c31afa08e43a085428645cd0da154"
      },
      {
        "hash": "a12776cc6c11d5e8647fe2d46e874a1a7290c05b",
        "shortHash": "a12776c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T22:37:11+03:00",
        "subject": "feat(www): add mobile developer docs, privacy policy, and android release support",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a12776cc6c11d5e8647fe2d46e874a1a7290c05b"
      },
      {
        "hash": "a6ea631c553502a349ca09aa8ca395d76e1e278b",
        "shortHash": "a6ea631",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T22:36:51+03:00",
        "subject": "docs(android): add play store metadata, graphics, and mobile architecture docs",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a6ea631c553502a349ca09aa8ca395d76e1e278b"
      },
      {
        "hash": "accb406e836cb18102319372a5a34c800d0bb09b",
        "shortHash": "accb406",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T20:24:58+03:00",
        "subject": "feat(android): bump compileSdk and targetSdk to 36, increment versionCode to 2",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/accb406e836cb18102319372a5a34c800d0bb09b"
      },
      {
        "hash": "fb16875c8605f79aa211a2e85a42e7a8da7fc188",
        "shortHash": "fb16875",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T19:56:04+03:00",
        "subject": "feat(android): configure release signing with upload keystore and ignore keystores",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb16875c8605f79aa211a2e85a42e7a8da7fc188"
      },
      {
        "hash": "d55a101101e4cbcaab7117cf0922f2334e3402ea",
        "shortHash": "d55a101",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:26:11+03:00",
        "subject": "Merge pull request #36 from VastSea0/feat/android-browser",
        "body": "feat(android): introduce Hilal Browser for Android with GeckoView and M3E",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d55a101101e4cbcaab7117cf0922f2334e3402ea"
      },
      {
        "hash": "5620c6730ab7610fd61e0c8769ce3eea9749c43a",
        "shortHash": "5620c67",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:24:50+03:00",
        "subject": "feat(android): add private browsing mode, Google Play developer link, release workflow, and version 1.0.0",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5620c6730ab7610fd61e0c8769ce3eea9749c43a"
      },
      {
        "hash": "21c895810bcef6d8425e2e40c58f8cbe53823387",
        "shortHash": "21c8958",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:03:31+03:00",
        "subject": "feat(android): add Compose Previews for all screens and components in light and dark modes",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/21c895810bcef6d8425e2e40c58f8cbe53823387"
      },
      {
        "hash": "cecab3cfdce65dcb89fb9f0f5720ce3ce4a7fd14",
        "shortHash": "cecab3c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:00:13+03:00",
        "subject": "feat(android): redesign Settings screen with M3E grouped rows, fullscreen webview, and typography upgrades",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cecab3cfdce65dcb89fb9f0f5720ce3ce4a7fd14"
      },
      {
        "hash": "ed861e9730c15b3a8b104c7c3326f8b544e5cb0d",
        "shortHash": "ed861e9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:00:11+03:00",
        "subject": "feat(android): update TabsTray with workspace emojis, swipe-to-dismiss, and options sheet actions",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed861e9730c15b3a8b104c7c3326f8b544e5cb0d"
      },
      {
        "hash": "f8fc0de63615f81cecd993f111bba960478fff46",
        "shortHash": "f8fc0de",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T08:00:02+03:00",
        "subject": "feat(android): add BangsScreen, HistoryScreen, and BookmarksScreen with swipe actions",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f8fc0de63615f81cecd993f111bba960478fff46"
      },
      {
        "hash": "09f4dc88ff5fa60246acd5d35f93f4808601c6f3",
        "shortHash": "09f4dc8",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T07:59:03+03:00",
        "subject": "feat(android): add models for bookmarks, history, and workspace emoji",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/09f4dc88ff5fa60246acd5d35f93f4808601c6f3"
      },
      {
        "hash": "e8bd28a23f4329f0d317271b13a532e721251e2b",
        "shortHash": "e8bd28a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T07:28:45+03:00",
        "subject": "feat(android): add dark theme toggle, GeckoView content blocking and full localization",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e8bd28a23f4329f0d317271b13a532e721251e2b"
      },
      {
        "hash": "82eaeaf86296f9bfb99d98741aec4974f3c150b1",
        "shortHash": "82eaeaf",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T07:28:40+03:00",
        "subject": "feat(android): implement M3 Expressive morphing loading indicator and genuine shortcut icons",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/82eaeaf86296f9bfb99d98741aec4974f3c150b1"
      },
      {
        "hash": "cb60d505d01ead30c88fbad576e3b50f4990c9e9",
        "shortHash": "cb60d50",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T07:28:34+03:00",
        "subject": "feat(android): add Turkish and English string resources for UI localization",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb60d505d01ead30c88fbad576e3b50f4990c9e9"
      },
      {
        "hash": "2bf0edb71ce2365f8d6a33a11917ab3ba6fb933d",
        "shortHash": "2bf0edb",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-09T07:16:13+03:00",
        "subject": "feat(android): introduce Hilal Browser for Android with GeckoView and M3E",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2bf0edb71ce2365f8d6a33a11917ab3ba6fb933d"
      },
      {
        "hash": "565690bd3672f36035f8a1c2dfd8680f75145014",
        "shortHash": "565690b",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T07:13:23+03:00",
        "subject": "chore: update Firefox upstream version to 157.0a1",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/565690bd3672f36035f8a1c2dfd8680f75145014"
      },
      {
        "hash": "1f1d74fdbef8c7e81a8d313927d62e5f3ba87df8",
        "shortHash": "1f1d74f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T07:12:08+03:00",
        "subject": "remove obsolete project documentation",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f1d74fdbef8c7e81a8d313927d62e5f3ba87df8"
      },
      {
        "hash": "56915631df94bf7e1dc81d51a6f50e8a92a39eaf",
        "shortHash": "5691563",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T07:00:55+03:00",
        "subject": "docs(www): rewrite copy across landing page to be direct, natural, and authentic",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/56915631df94bf7e1dc81d51a6f50e8a92a39eaf"
      },
      {
        "hash": "cbd8f3274531afad949586733cf2ccf9242bcaca",
        "shortHash": "cbd8f32",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:58:08+03:00",
        "subject": "feat(www): fetch and display real repository contributors on landing and changelog pages",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cbd8f3274531afad949586733cf2ccf9242bcaca"
      },
      {
        "hash": "c1af69a30ce04d32c338d97d09b0dfd3ca4ddcd0",
        "shortHash": "c1af69a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:56:18+03:00",
        "subject": "docs(www): emphasize customizable interface over Tahoe theme",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1af69a30ce04d32c338d97d09b0dfd3ca4ddcd0"
      },
      {
        "hash": "6e26f957cad9ad932487cac3fcd382a6ce7dd9a0",
        "shortHash": "6e26f95",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:55:15+03:00",
        "subject": "refactor(www): remove redundant nested card wrappers around screenshots",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6e26f957cad9ad932487cac3fcd382a6ce7dd9a0"
      },
      {
        "hash": "ed4a1390a4129f40c2c0bdb82ab52c674f048121",
        "shortHash": "ed4a139",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:53:40+03:00",
        "subject": "refactor(www): streamline floating navbar and harmonize changelog page styling",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed4a1390a4129f40c2c0bdb82ab52c674f048121"
      },
      {
        "hash": "de4bdb4c4a96e96b4cb9c235e2680bff4c85860f",
        "shortHash": "de4bdb4",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:52:44+03:00",
        "subject": "chore: update changelog data with latest feature commit and increment commit count",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/de4bdb4c4a96e96b4cb9c235e2680bff4c85860f"
      },
      {
        "hash": "4611aae44c4ef4a5340e4ed4ab2591d13e16d995",
        "shortHash": "4611aae",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:52:27+03:00",
        "subject": "feat: implement automated changelog generation and display page for web documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4611aae44c4ef4a5340e4ed4ab2591d13e16d995"
      },
      {
        "hash": "b454a46a46e4a871a66c7e33267d80983ba6f15e",
        "shortHash": "b454a46",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-06T06:42:13+03:00",
        "subject": "Update application update channels and URLs to hilal-browser.vercel.app",
        "body": "Migrate update policy URL, branding download/release endpoints, about dialog links, smoke tests, and documentation from the expired gkdevstudio.org domain to hilal-browser.vercel.app.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b454a46a46e4a871a66c7e33267d80983ba6f15e"
      },
      {
        "hash": "936f28ac9520540e952f13129144aacc956b4ab0",
        "shortHash": "936f28a",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T17:02:00+03:00",
        "subject": "feat(tahoe): restore dual tabstrip for Tahoe Safari mode and mark as experimental",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/936f28ac9520540e952f13129144aacc956b4ab0"
      },
      {
        "hash": "4d3bb801eafb00acb0e4094e022c2fbc65813b1f",
        "shortHash": "4d3bb80",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:55:43+03:00",
        "subject": "chore: update hero chip text and localize key highlights section label",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4d3bb801eafb00acb0e4094e022c2fbc65813b1f"
      },
      {
        "hash": "5c0997298f857ed70631dfff01aa73f3d58bcd57",
        "shortHash": "5c09972",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:55:32+03:00",
        "subject": "fix(ui): hide tab labels in vertical pinned tab grid to display only icons",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c0997298f857ed70631dfff01aa73f3d58bcd57"
      },
      {
        "hash": "48b9aef721ca8634c5bf97458bc588f167ee2917",
        "shortHash": "48b9aef",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:54:47+03:00",
        "subject": "refactor: migrate DownloadModal to Material Design 3 and update copy",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/48b9aef721ca8634c5bf97458bc588f167ee2917"
      },
      {
        "hash": "fc0b74367b8ab17af4eaae9bb210334a9113cbb8",
        "shortHash": "fc0b743",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:53:03+03:00",
        "subject": "refactor: overhaul landing page with modernized UI, optimized asset loading, and expanded feature documentation",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fc0b74367b8ab17af4eaae9bb210334a9113cbb8"
      },
      {
        "hash": "c5bafe95647627369a8506854c5fb45a61d6764d",
        "shortHash": "c5bafe9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:47:06+03:00",
        "subject": "fix(ui): disable horizontal tabs in branding prefs and enforce single-line vertical tabs",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c5bafe95647627369a8506854c5fb45a61d6764d"
      },
      {
        "hash": "e07e4ee13612f5b6d29d813cb9825b021d5f7a09",
        "shortHash": "e07e4ee",
        "author": "Egehan KAHRAMAN",
        "date": "2026-08-30T16:35:04+03:00",
        "subject": "feat: isolate Tahoe Safari shell and restore standard Hilal UI as primary",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e07e4ee13612f5b6d29d813cb9825b021d5f7a09"
      },
      {
        "hash": "fc3bacd6032f1495193e815b09421bf604bb9966",
        "shortHash": "fc3bacd",
        "author": "VastSea0",
        "date": "2026-06-24T16:09:35+03:00",
        "subject": "feat: add build and doctor commands to hil CLI and update Windows build documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fc3bacd6032f1495193e815b09421bf604bb9966"
      },
      {
        "hash": "7a6d266d6cb58875bfb61e8d3d4fae639e3a0108",
        "shortHash": "7a6d266",
        "author": "VastSea0",
        "date": "2026-06-22T16:13:14+03:00",
        "subject": "ci: optimize Windows and Linux build caching and parallelism",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7a6d266d6cb58875bfb61e8d3d4fae639e3a0108"
      }
    ],
    "highlights": {
      "added": [
        "Boosts are back, rebuilt from Zen Browser's Boosts (MPL 2.0). Per site, you can recolor a page without touching its images, invert it, change its contrast, brightness and saturation, set its font, text size and case, hide elements with Zap, keep only what matters with Focus, and add your own CSS. Open them with the bolt button in the address bar.",
        "Boosts can be shared as a link, and opening a shared link in Hilal offers to add the Boost. Boosts can also be exported and imported as files.",
        "Night-only Boosts apply only while Hilal is in dark mode."
      ],
      "changed": [
        "The desktop browser is now based on Firefox ESR 153.5.1 instead of Nightly snapshots, so it receives a year of security and stability fixes through small ESR updates.",
        "New Material 3 Expressive shell with its own top bar, address bar, and vertical or horizontal tabs. The address bar follows Firefox's loading and privacy rules, site information and permission prompts open from it, and the downloads button and main menu are in the toolbar.",
        "The welcome screen is now a short setup flow.",
        "Shell labels and tooltips are localized.",
        "Lepton (Firefox-UI-Fix) is reduced to its icon rules.",
        "Compact mode is rebuilt for the Material shell.",
        "The Tahoe theme and transparent macOS chrome."
      ],
      "fixed": [
        "The shell hides during fullscreen video.",
        "Private windows are marked in the shell and keep an empty address bar.",
        "The tab context menu opens at the pointer.",
        "Tab and reload shortcuts use Firefox's own commands."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.4.0-alpha.1",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.6...v0.4.0-alpha.1"
  },
  {
    "tag": "android-v2.0.0",
    "version": "2.0.0",
    "isDev": false,
    "date": "2026-10-30T21:58:14+03:00",
    "commitCount": 3,
    "commits": [
      {
        "hash": "a5cbc0d12d08560d2a36420f90340a98771d6bb6",
        "shortHash": "a5cbc0d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-19T23:56:08+03:00",
        "subject": "android: redesign Omnibox with site identity badge, syntax highlighting, smart paste, and action parking",
        "body": "- Site identity chip: display live high-res favicon with HTTPS lock badge\n  on web pages, private incognito badge in private tabs, and search engine\n  badge in edit mode\n- URL syntax highlighting: bold prominent domain with muted path/query\n- Action parking: contextual animated Stop button when loading, Share and\n  Refresh actions when idle\n- Smart clipboard paste: automatically suggest clipboard URL in edit mode\n- onStop hook: wire up GeckoSession.stop() to cancel loading immediately",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5cbc0d12d08560d2a36420f90340a98771d6bb6"
      },
      {
        "hash": "67a352c8f427bdca2557a2e1c70b6d070c573baf",
        "shortHash": "67a352c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-19T23:43:19+03:00",
        "subject": "android: add tab previews, addon icons, download manager notifications, and new tab customization",
        "body": "- Tab previews: capture GeckoView pixels as scaled bitmap thumbnails on page\n  finish and tray open; display in TabsTray with live website favicons\n- Addon management: display official AMO icons for featured and installed\n  extensions; add progress spinner and toast/haptic feedback on install\n- Download manager: implement onExternalResponse with Android DownloadManager,\n  providing native download tray notifications and progress tracking\n- New tab customization: replace letter placeholders with high-res domain\n  favicons; add wallpaper theme palette selector with smooth gradients",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67a352c8f427bdca2557a2e1c70b6d070c573baf"
      },
      {
        "hash": "70fbe927f4c6c84f00e61dacfcbf108f1b2d78ec",
        "shortHash": "70fbe92",
        "author": "Egehan KAHRAMAN",
        "date": "2026-09-19T23:05:10+03:00",
        "subject": "android: replace fake animations with genuine spring physics",
        "body": "- BouncyModifier: Animatable spring loop replaces animateFloatAsState,\n  press/release use separate tuned springs (dampingRatio 0.52 / MediumBouncy)\n- BrowserBottomBar: per-button Animatable weights, pressed expands, siblings\n  compress, all spring back concurrently; removes delay(220) hack\n- TabsTray: tab card tilt/scale driven by animateFloatAsState spring instead\n  of hardcoded 0.98/1.02; animateItem() on LazyVerticalGrid for enter/exit\n- MainActivity: TabsTray wrapped in AnimatedVisibility with slideInVertically\n  spring + fadeIn; bar hide uses EaseInQuart tween, bar reveal uses\n  LowBouncy spring (asymmetric)\n- Omnibox: floating pill gets animateContentSize spring, animated border\n  color and elevation on focus",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/70fbe927f4c6c84f00e61dacfcbf108f1b2d78ec"
      }
    ],
    "highlights": {
      "added": [
        "Tap to type an address or search; suggestions appear right above your thumb.",
        "Swipe left or right to switch tabs. The page follows your finger.",
        "Swipe up for the tab overview.",
        "Long press to paste and go, copy, or share.",
        "The bar hides while you read and comes back when you scroll up.",
        "History, bookmarks and open tabs are saved and restored.",
        "Downloads keep the site's login and appear in your Downloads folder.",
        "Sites can ask for location, camera, microphone and notifications, and you decide each time.",
        "Add-ons ask before they get new permissions. uBlock Origin is included.",
        "Website dialogs, sign-in prompts, dropdowns and file uploads work.",
        "Light, dark and wallpaper colors; optional dark websites.",
        "Vibration only when a swipe is far enough to act, and it can be turned off."
      ],
      "changed": [],
      "fixed": []
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/android-v2.0.0",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/mobile-v1.0.0...android-v2.0.0"
  },
  {
    "tag": "mobile-v1.0.0",
    "version": "1.0.0",
    "isDev": false,
    "date": "2026-09-09T08:26:11+03:00",
    "commitCount": 0,
    "commits": [],
    "highlights": null,
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/mobile-v1.0.0",
    "compareUrl": null
  },
  {
    "tag": "v0.3.0-alpha.6",
    "version": "0.3.0-alpha.6",
    "isDev": false,
    "date": "2026-06-21T22:12:52+03:00",
    "commitCount": 6,
    "commits": [
      {
        "hash": "2b96b8f140b920ebfd1e6fea173908be6d954d2f",
        "shortHash": "2b96b8f",
        "author": "VastSea0",
        "date": "2026-06-21T22:12:52+03:00",
        "subject": "release: bump version to v0.3.0-alpha.6",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2b96b8f140b920ebfd1e6fea173908be6d954d2f"
      },
      {
        "hash": "7de60df7b6377cdd4c4f8fe3f5bf8733e6f461e7",
        "shortHash": "7de60df",
        "author": "VastSea0",
        "date": "2026-06-21T17:00:28+03:00",
        "subject": "feat: implement dynamic Tahoe scroll reflection and page background synchronization with zoom-aware updates",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7de60df7b6377cdd4c4f8fe3f5bf8733e6f461e7"
      },
      {
        "hash": "b22bed38ebf1ad24a3d700100b85d5c4b78ff502",
        "shortHash": "b22bed3",
        "author": "VastSea0",
        "date": "2026-06-20T05:56:58+03:00",
        "subject": "update readme",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b22bed38ebf1ad24a3d700100b85d5c4b78ff502"
      },
      {
        "hash": "f87050b9a23d050c08ee16d328f900dc36234ee7",
        "shortHash": "f87050b",
        "author": "VastSea0",
        "date": "2026-06-20T05:53:20+03:00",
        "subject": "Simplify README",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f87050b9a23d050c08ee16d328f900dc36234ee7"
      },
      {
        "hash": "b3d92e0b8b40ac85f44c0c5d7397ea9b698eb478",
        "shortHash": "b3d92e0",
        "author": "VastSea0",
        "date": "2026-06-20T05:51:42+03:00",
        "subject": "fix(ci): stabilize Linux and Windows builds",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b3d92e0b8b40ac85f44c0c5d7397ea9b698eb478"
      },
      {
        "hash": "d4ea95117c3e709bcfb1b73ca55d0f7136062cf2",
        "shortHash": "d4ea951",
        "author": "VastSea0",
        "date": "2026-06-18T00:29:36+03:00",
        "subject": "fix(ci): fix persistent build failures",
        "body": "- Remove engine source cache: 3-4 GB was hitting eviction limits and\n  hil setup would delete it anyway on a commit mismatch; clone is\n  now unconditional and consistent.\n\n- Fix sccache cache key: was using github.run_id (unique per run) so\n  the primary key never matched. New key is scoped to upstream.lock\n  hash so sccache restores across builds at the same Firefox revision.\n  Added v2 prefix to bust stale keys from prior failed runs.\n\n- Enable SCCACHE_GHA_ENABLED on the build step so mach build actually\n  uses the sccache server started in the setup step.\n\n- Extend Linux timeout from 180 to 360 minutes. A cold Firefox build\n  takes 180-300+ minutes; the old limit guaranteed timeouts.\n\n- Add job limit to mozconfigs/linux (-j3). Unconstrained parallelism\n  on 4-core/16 GB runners OOMs during linking.\n\n- Expand Linux disk cleanup to free an additional 5-8 GB (CodeQL,\n  Ruby, PyPy, CUDA, Miniconda, Docker images).",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d4ea95117c3e709bcfb1b73ca55d0f7136062cf2"
      }
    ],
    "highlights": {
      "added": [
        "Integrated zoom-aware scroll reflection and automatic background synchronization updates for Tahoe mode."
      ],
      "changed": [],
      "fixed": []
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.6",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.5...v0.3.0-alpha.6"
  },
  {
    "tag": "v0.3.0-alpha.5",
    "version": "0.3.0-alpha.5",
    "isDev": false,
    "date": "2026-06-16T22:12:27+03:00",
    "commitCount": 9,
    "commits": [
      {
        "hash": "4523a3e88eaa60bc577203adc4bf096748614d84",
        "shortHash": "4523a3e",
        "author": "VastSea0",
        "date": "2026-06-16T22:12:27+03:00",
        "subject": "fix(release): resolve build workflow issues and bump version to v0.3.0-alpha.5",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4523a3e88eaa60bc577203adc4bf096748614d84"
      },
      {
        "hash": "24c23d360a7ec25190964f7bc3992a5660701f78",
        "shortHash": "24c23d3",
        "author": "VastSea0",
        "date": "2026-06-16T22:03:58+03:00",
        "subject": "docs: rebrand Huma Browser to Hilal Browser and overhaul README documentation",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/24c23d360a7ec25190964f7bc3992a5660701f78"
      },
      {
        "hash": "614b89a653901250e55034f79e7079b37591f1e6",
        "shortHash": "614b89a",
        "author": "VastSea0",
        "date": "2026-06-16T21:58:38+03:00",
        "subject": "refactor: standardize color picker geometry and update arc rendering to use cubic bezier curves",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/614b89a653901250e55034f79e7079b37591f1e6"
      },
      {
        "hash": "3693bf4b4d6c151994ce2507b82f83077d979c59",
        "shortHash": "3693bf4",
        "author": "VastSea0",
        "date": "2026-06-16T21:57:57+03:00",
        "subject": "feat: implement visual feedback, scroll reflection, and Oklab color blending with refactored Hilal color picker logic",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3693bf4b4d6c151994ce2507b82f83077d979c59"
      },
      {
        "hash": "dc44bc32eb25d8177c5cbe22574f5b6d7b26b2c0",
        "shortHash": "dc44bc3",
        "author": "VastSea0",
        "date": "2026-06-16T21:53:17+03:00",
        "subject": "refactor: implement advanced Oklab-based color blending for Hilal page boosts",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dc44bc32eb25d8177c5cbe22574f5b6d7b26b2c0"
      },
      {
        "hash": "73a76e3c6a8d0f541899b8495d6ffc19bae83698",
        "shortHash": "73a76e3",
        "author": "VastSea0",
        "date": "2026-06-16T03:23:31+03:00",
        "subject": "feat: implement dynamic Tahoe page background boosting based on site accent colors",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73a76e3c6a8d0f541899b8495d6ffc19bae83698"
      },
      {
        "hash": "f65ed7b016bc27758f0828f6670476e9b7956d0b",
        "shortHash": "f65ed7b",
        "author": "VastSea0",
        "date": "2026-06-16T02:58:02+03:00",
        "subject": "style: replace content frame rotation animation with clean scale pulse in site customizer",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f65ed7b016bc27758f0828f6670476e9b7956d0b"
      },
      {
        "hash": "08040ca78754d28e766689ba57bba4fc2a362016",
        "shortHash": "08040ca",
        "author": "VastSea0",
        "date": "2026-06-16T02:51:28+03:00",
        "subject": "style: increase opacity of urlbar dropdown background for improved readability",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/08040ca78754d28e766689ba57bba4fc2a362016"
      },
      {
        "hash": "3fa4dcffad3952f5bc5fa096b29f239c85c26c0a",
        "shortHash": "3fa4dcf",
        "author": "VastSea0",
        "date": "2026-06-16T02:46:09+03:00",
        "subject": "feat: hide workspace name in urlbar by default and tab colored lines globally",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3fa4dcffad3952f5bc5fa096b29f239c85c26c0a"
      }
    ],
    "highlights": {
      "added": [],
      "changed": [],
      "fixed": [
        "Fixed release workflow build and packaging configurations for Linux (AppImage dependency resolution) and Windows (MozillaBuild Python execution pathway)."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.5",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.4...v0.3.0-alpha.5"
  },
  {
    "tag": "v0.3.0-alpha.4",
    "version": "0.3.0-alpha.4",
    "isDev": false,
    "date": "2026-06-16T02:35:46+03:00",
    "commitCount": 59,
    "commits": [
      {
        "hash": "022cd7931e5310693bc0abf814dca3283d01cd05",
        "shortHash": "022cd79",
        "author": "VastSea0",
        "date": "2026-06-16T02:35:10+03:00",
        "subject": "Bump version to 0.3.0-alpha.4",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/022cd7931e5310693bc0abf814dca3283d01cd05"
      },
      {
        "hash": "a0d31fd6562ca4353bab8ee44bc9bc53b4e24f8d",
        "shortHash": "a0d31fd",
        "author": "Egehan KAHRAMAN",
        "date": "2026-06-16T02:21:39+03:00",
        "subject": "video file",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a0d31fd6562ca4353bab8ee44bc9bc53b4e24f8d"
      },
      {
        "hash": "915dcf624427f116a4a608b9d76e1d4775231320",
        "shortHash": "915dcf6",
        "author": "VastSea0",
        "date": "2026-06-16T02:06:28+03:00",
        "subject": "feat: implement dynamic scroll reflection background and refine Tahoe Safari UI visual styles",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/915dcf624427f116a4a608b9d76e1d4775231320"
      },
      {
        "hash": "ee251ca593659a393d179bf731e8414eb61de3e0",
        "shortHash": "ee251ca",
        "author": "VastSea0",
        "date": "2026-06-15T23:10:48+03:00",
        "subject": "refactor: constrain scroll reflection canvas to tabbox dimensions and simplify draw logic",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee251ca593659a393d179bf731e8414eb61de3e0"
      },
      {
        "hash": "f5c9245fe7a6e66417d9c88a0adc1414ff1f4320",
        "shortHash": "f5c9245",
        "author": "VastSea0",
        "date": "2026-06-15T16:52:58+03:00",
        "subject": "revert: replace WebGL liquid glass with standard CSS frosted-glass for suggestions dropdown",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f5c9245fe7a6e66417d9c88a0adc1414ff1f4320"
      },
      {
        "hash": "fb1158ca4bebf3ce9c54ba02e1c262071c7bc7c4",
        "shortHash": "fb1158c",
        "author": "VastSea0",
        "date": "2026-06-15T15:04:39+03:00",
        "subject": "feat: WebGL-based liquid glass effect for suggestions dropdown",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb1158ca4bebf3ce9c54ba02e1c262071c7bc7c4"
      },
      {
        "hash": "be341e65a5f60b94cc1bfc94596ea2f9d4ed3782",
        "shortHash": "be341e6",
        "author": "VastSea0",
        "date": "2026-06-15T13:35:16+03:00",
        "subject": "style: update mask and transform properties for hilal-tahoe theme overlay",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/be341e65a5f60b94cc1bfc94596ea2f9d4ed3782"
      },
      {
        "hash": "3b4b1cd8bcbee338821ad7bc16bd931d6da0e2a9",
        "shortHash": "3b4b1cd",
        "author": "VastSea0",
        "date": "2026-06-15T13:26:53+03:00",
        "subject": "feat: add support for right-aligned compact sidebar and improve scroll reflection rendering in Tahoe mode",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3b4b1cd8bcbee338821ad7bc16bd931d6da0e2a9"
      },
      {
        "hash": "1f205c2f920c1ee37f9067589db031691e910184",
        "shortHash": "1f205c2",
        "author": "VastSea0",
        "date": "2026-06-15T13:16:49+03:00",
        "subject": "feat: add blur, saturation, and scaling effects to scroll reflection for smoother visual transition",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1f205c2f920c1ee37f9067589db031691e910184"
      },
      {
        "hash": "67254ae6a56099a748f451512411b9756d14f999",
        "shortHash": "67254ae",
        "author": "VastSea0",
        "date": "2026-06-15T13:10:07+03:00",
        "subject": "feat: implement scroll reflection for Hilal Tahoe layout using WindowActor and canvas snapshotting",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67254ae6a56099a748f451512411b9756d14f999"
      },
      {
        "hash": "f186575b50042fca021781d328da9a954579cbba",
        "shortHash": "f186575",
        "author": "VastSea0",
        "date": "2026-06-15T10:36:10+03:00",
        "subject": "feat: use tab element as drag feedback image in Tahoe horizontal tabs",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f186575b50042fca021781d328da9a954579cbba"
      },
      {
        "hash": "e5db985080cd03c43a6f7ed9ccaba6b8adfe4c98",
        "shortHash": "e5db985",
        "author": "VastSea0",
        "date": "2026-06-15T02:41:09+03:00",
        "subject": "Fix overlay file patch conflicts in tahoe-safari-shell.patch",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e5db985080cd03c43a6f7ed9ccaba6b8adfe4c98"
      },
      {
        "hash": "e6bbd60312af55db55588a0e70d9baaebd36aafc",
        "shortHash": "e6bbd60",
        "author": "VastSea0",
        "date": "2026-06-15T02:17:30+03:00",
        "subject": "Fix Tahoe address bar suggestions dropdown background selector and overlays",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e6bbd60312af55db55588a0e70d9baaebd36aafc"
      },
      {
        "hash": "d7c4802a3e01ccb5c25f109404756936290c6362",
        "shortHash": "d7c4802",
        "author": "VastSea0",
        "date": "2026-06-15T02:00:36+03:00",
        "subject": "feat: implement liquid glass styling for horizontal tab drag and drop operations",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d7c4802a3e01ccb5c25f109404756936290c6362"
      },
      {
        "hash": "d26a79f520afbdd7f8afc3448dea348a9ab92745",
        "shortHash": "d26a79f",
        "author": "VastSea0",
        "date": "2026-06-15T01:51:36+03:00",
        "subject": "feat: implement drag-and-drop support for safari sidebar tabs with visual feedback",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d26a79f520afbdd7f8afc3448dea348a9ab92745"
      },
      {
        "hash": "b0e7d67b71d77e4ea7eb733dae7c8485b9cc4a6f",
        "shortHash": "b0e7d67",
        "author": "VastSea0",
        "date": "2026-06-15T01:34:58+03:00",
        "subject": "refactor: update hilal-tahoe theme layout for sidebar positioning and tab bar styling",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0e7d67b71d77e4ea7eb733dae7c8485b9cc4a6f"
      },
      {
        "hash": "5488c2845bdccf13d47864940c4ef5a051f7e2e7",
        "shortHash": "5488c28",
        "author": "VastSea0",
        "date": "2026-06-15T01:18:38+03:00",
        "subject": "fix: stretch Tahoe sidebar panel to window bounds",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5488c2845bdccf13d47864940c4ef5a051f7e2e7"
      },
      {
        "hash": "98b43f970b15f37bf7e29cdd06429d44a2d4edd5",
        "shortHash": "98b43f9",
        "author": "VastSea0",
        "date": "2026-06-15T01:07:46+03:00",
        "subject": "fix: measure Tahoe content geometry dynamically",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/98b43f970b15f37bf7e29cdd06429d44a2d4edd5"
      },
      {
        "hash": "be064fe2c61ea44e52929f48743c5de1127c8e4f",
        "shortHash": "be064fe",
        "author": "VastSea0",
        "date": "2026-06-15T00:54:49+03:00",
        "subject": "fix: flatten Tahoe webview frame in sidebar mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/be064fe2c61ea44e52929f48743c5de1127c8e4f"
      },
      {
        "hash": "687034bcdb536e3092f41d91f4d23c9607fa34c4",
        "shortHash": "687034b",
        "author": "VastSea0",
        "date": "2026-06-15T00:39:13+03:00",
        "subject": "fix: constrain Tahoe page bleed to content area",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/687034bcdb536e3092f41d91f4d23c9607fa34c4"
      },
      {
        "hash": "78b9219acb3fa33f1b97eb165657fcd4bb13556d",
        "shortHash": "78b9219",
        "author": "VastSea0",
        "date": "2026-06-15T00:30:05+03:00",
        "subject": "fix: align Tahoe sidebar bleed with webview edge",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b9219acb3fa33f1b97eb165657fcd4bb13556d"
      },
      {
        "hash": "9bed404db35a5dce6425b7bb95e52d2e947cae0f",
        "shortHash": "9bed404",
        "author": "VastSea0",
        "date": "2026-06-15T00:26:57+03:00",
        "subject": "refactor: migrate HilalTahoe messaging to per-page background color updates and implement tab drag-and-drop visuals",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9bed404db35a5dce6425b7bb95e52d2e947cae0f"
      },
      {
        "hash": "af9bbd4d143154729908fcddd106d8813053cdf6",
        "shortHash": "af9bbd4",
        "author": "VastSea0",
        "date": "2026-06-14T23:37:30+03:00",
        "subject": "feat: add HilalTahoe JSWindowActor to synchronize sidebar-aware browser underlap offsets",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af9bbd4d143154729908fcddd106d8813053cdf6"
      },
      {
        "hash": "b91e41b51bd0b1362d7a587c174aaa2f7f97fc88",
        "shortHash": "b91e41b",
        "author": "VastSea0",
        "date": "2026-06-14T17:34:38+03:00",
        "subject": "feat: implement horizontal tab strip mode in Hilal browser with dynamic toolbar widget management",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b91e41b51bd0b1362d7a587c174aaa2f7f97fc88"
      },
      {
        "hash": "a4820ffb19af7074ad97b22f14b32f1fe01779de",
        "shortHash": "a4820ff",
        "author": "VastSea0",
        "date": "2026-06-14T16:55:58+03:00",
        "subject": "feat: enhance hilal-tahoe theme styling and urlbar layout for side-sidebar mode",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4820ffb19af7074ad97b22f14b32f1fe01779de"
      },
      {
        "hash": "993a1a5b1b6965a9c791181a27c0d9d1d00d3a76",
        "shortHash": "993a1a5",
        "author": "VastSea0",
        "date": "2026-06-14T16:36:09+03:00",
        "subject": "refactor: redesign Tahoe Safari shell with improved sidebar controls and tab layout styling",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/993a1a5b1b6965a9c791181a27c0d9d1d00d3a76"
      },
      {
        "hash": "ac98643b153e791f89989e4ff4743081328717b4",
        "shortHash": "ac98643",
        "author": "VastSea0",
        "date": "2026-06-14T16:19:49+03:00",
        "subject": "Fix tabstrip layout and observer registration when toggling horizontal tabs in vertical tabs mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ac98643b153e791f89989e4ff4743081328717b4"
      },
      {
        "hash": "14aaaede5136eaa8da76914316a766b5819e8fae",
        "shortHash": "14aaaed",
        "author": "VastSea0",
        "date": "2026-06-14T04:51:51+03:00",
        "subject": "style: position normal sidebar to enclose traffic lights and fix empty compact mode sidebar layout",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/14aaaede5136eaa8da76914316a766b5819e8fae"
      },
      {
        "hash": "b1288f18732da0201bfd5b94ed9ae90f37741e9c",
        "shortHash": "b1288f1",
        "author": "VastSea0",
        "date": "2026-06-14T04:47:16+03:00",
        "subject": "refactor: update sidebar and navigator-toolbox to implement V2 classic slide-up layout styles",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b1288f18732da0201bfd5b94ed9ae90f37741e9c"
      },
      {
        "hash": "ef73e638de01872a84c883c10fba75aa91601679",
        "shortHash": "ef73e63",
        "author": "VastSea0",
        "date": "2026-06-14T04:34:14+03:00",
        "subject": "feat: implement compact mode toggle and adjust safari shell sidebar layout dimensions",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef73e638de01872a84c883c10fba75aa91601679"
      },
      {
        "hash": "e89710d015b69f9e39fb554c8a26dd830b6048b9",
        "shortHash": "e89710d",
        "author": "VastSea0",
        "date": "2026-06-14T04:32:05+03:00",
        "subject": "feat: implement Safari-style sidebar shell and layout components with Tahoe theme support",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e89710d015b69f9e39fb554c8a26dd830b6048b9"
      },
      {
        "hash": "37b5578630ce0672d4cfc3276c42535144123705",
        "shortHash": "37b5578",
        "author": "VastSea0",
        "date": "2026-06-14T04:23:07+03:00",
        "subject": "feat: implement Safari-style browser shell with floating toolbar and sidebar adjustments",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/37b5578630ce0672d4cfc3276c42535144123705"
      },
      {
        "hash": "4ff38367b559beaa05ba90557fd4638f29abe84c",
        "shortHash": "4ff3836",
        "author": "VastSea0",
        "date": "2026-06-14T03:21:58+03:00",
        "subject": "Style vertical tabs sidebar to match Safari layout and neutral highlights in Tahoe mode",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ff38367b559beaa05ba90557fd4638f29abe84c"
      },
      {
        "hash": "2203592453ca94762d97a25f43b566a5fdedb6d2",
        "shortHash": "2203592",
        "author": "VastSea0",
        "date": "2026-06-14T03:15:23+03:00",
        "subject": "Fix macOS native vibrancy blur and compact toolbar overlap under Tahoe mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2203592453ca94762d97a25f43b566a5fdedb6d2"
      },
      {
        "hash": "4b575eb710da06a8619deb00d6cf7a4b07703c23",
        "shortHash": "4b575eb",
        "author": "VastSea0",
        "date": "2026-06-14T03:04:30+03:00",
        "subject": "Implement Tahoe Safari-inspired shell and fix glass transparency issues",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4b575eb710da06a8619deb00d6cf7a4b07703c23"
      },
      {
        "hash": "369a251356f7e363cbfa671993ff77b1c9d718dd",
        "shortHash": "369a251",
        "author": "VastSea0",
        "date": "2026-06-13T02:03:55+03:00",
        "subject": "fix compact mode layout heights and absolute traffic lights offset",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/369a251356f7e363cbfa671993ff77b1c9d718dd"
      },
      {
        "hash": "a9b93a74c318d10473497e66262d8a04da71f090",
        "shortHash": "a9b93a7",
        "author": "VastSea0",
        "date": "2026-06-13T01:53:19+03:00",
        "subject": "fix compact mode traffic lights fixed positioning and sidebar top padding spacing",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a9b93a74c318d10473497e66262d8a04da71f090"
      },
      {
        "hash": "a382d38b836a359e489fd1516bef04740f21115a",
        "shortHash": "a382d38",
        "author": "VastSea0",
        "date": "2026-06-13T01:44:51+03:00",
        "subject": "fix compact mode overlaps and traffic lights persistence",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a382d38b836a359e489fd1516bef04740f21115a"
      },
      {
        "hash": "b93699297ffaeee704ed3faf6d4f7e3a84f80cc5",
        "shortHash": "b936992",
        "author": "VastSea0",
        "date": "2026-06-13T01:34:11+03:00",
        "subject": "feat: absolute position macOS traffic lights in compact mode to ignore nav-bar padding",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b93699297ffaeee704ed3faf6d4f7e3a84f80cc5"
      },
      {
        "hash": "ee58fd366071094ba322aa2bc20a3f1b58f0c663",
        "shortHash": "ee58fd3",
        "author": "VastSea0",
        "date": "2026-06-13T01:32:22+03:00",
        "subject": "refactor: implement V2 Classic Slide-Up Toolbar with full-width layout and centered navigation controls",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ee58fd366071094ba322aa2bc20a3f1b58f0c663"
      },
      {
        "hash": "1d82647689bb5f805040b1d56d7371213100da2f",
        "shortHash": "1d82647",
        "author": "VastSea0",
        "date": "2026-06-13T00:43:38+03:00",
        "subject": "feat: refine sidebar layout with improved sizing, drag handling, and optimized toolbar interaction styling",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d82647689bb5f805040b1d56d7371213100da2f"
      },
      {
        "hash": "29112f0e14dc9b6706ab9de6460b15052818f95f",
        "shortHash": "29112f0",
        "author": "VastSea0",
        "date": "2026-06-13T00:28:32+03:00",
        "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29112f0e14dc9b6706ab9de6460b15052818f95f"
      },
      {
        "hash": "4ab1989e21f99c295d81980bcceb2fed2fb489e4",
        "shortHash": "4ab1989",
        "author": "VastSea0",
        "date": "2026-06-12T20:09:30+03:00",
        "subject": "Update sidebar layout and styling with glassmorphism and compact width",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4ab1989e21f99c295d81980bcceb2fed2fb489e4"
      },
      {
        "hash": "9c141613a81c95e45618f3b8cc9e8978bdf0fd04",
        "shortHash": "9c14161",
        "author": "VastSea0",
        "date": "2026-06-12T13:48:54+03:00",
        "subject": "Keep traffic lights visible inside compact sidebar when toolbar is hidden",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9c141613a81c95e45618f3b8cc9e8978bdf0fd04"
      },
      {
        "hash": "dff91bdddccc0807819580ebcc25ae80daeaaf93",
        "shortHash": "dff91bd",
        "author": "VastSea0",
        "date": "2026-06-12T13:48:54+03:00",
        "subject": "Keep traffic lights visible inside compact sidebar when toolbar is hidden",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dff91bdddccc0807819580ebcc25ae80daeaaf93"
      },
      {
        "hash": "593e290ba82b8610a7a4092f30ec6248c58ff450",
        "shortHash": "593e290",
        "author": "VastSea0",
        "date": "2026-06-12T13:41:00+03:00",
        "subject": "Move traffic lights into sidebar card when both sidebar and toolbar are visible",
        "body": "When the compact toolbar is shifted right (starts after the sidebar),\n#titlebar moves right with it, placing the traffic lights in the toolbar\ncard instead of the sidebar.\n\nFix: use position:absolute on #titlebar with a negative inset-inline-start\nequal to the toolbar's shift amount. This pulls #titlebar back to window\nx=0 (inside the sidebar card area) while taking it out of the toolbar's\nflex flow so #nav-bar continues to start cleanly at the toolbar card edge.\n\n#titlebar is transparent on macOS — only the native AppKit NSView traffic\nlight buttons are visible. The toolbox has overflow:visible when shown, so\n#titlebar can paint outside the toolbar card to the left. The\n.titlebar-buttonbox-container gets pointer-events:auto so traffic lights\nremain fully clickable.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/593e290ba82b8610a7a4092f30ec6248c58ff450"
      },
      {
        "hash": "aca430af61658536ce585dacc3b633c4df0bd9f6",
        "shortHash": "aca430a",
        "author": "VastSea0",
        "date": "2026-06-12T13:36:12+03:00",
        "subject": "Rework compact sidebar+toolbar co-existence layout",
        "body": "Previous approach: push sidebar top down by 64px when toolbar is visible.\nThis blocked the macOS traffic lights and looked unnatural.\n\nNew approach: keep sidebar at top:0 (traffic lights render naturally at the\ntop of the sidebar card on macOS), and instead shift the toolbar's left\nedge to start after the sidebar width so the two never overlap.\n\nA CSS custom property --hilal-compact-sidebar-width (52px icon-only,\n280px vertical-tabs) drives the toolbar offset calculation so there is\na single rule that works for both sidebar configurations:\n\n  left: calc(sidebar-width + 12px)\n  width: calc(100vw - sidebar-width - 24px)\n\nFor the right-side sidebar variant, only the width is reduced from the\nright; left stays at 12px.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aca430af61658536ce585dacc3b633c4df0bd9f6"
      },
      {
        "hash": "2047454ecf749515e89949d54f28da42f77ed913",
        "shortHash": "2047454",
        "author": "VastSea0",
        "date": "2026-06-12T13:27:54+03:00",
        "subject": "Fix URL bar ghost: target nav-bar and urlbar directly in compact hide state",
        "body": "The URL bar in Nova-mode Firefox is a <panel popover> element rendered\nin the browser top layer. Top-layer elements are completely immune to\nancestor transform, clip-path, overflow and opacity — they always render\nat their layout position, bypassing the toolbox slide entirely.\n\nclip-path: inset(0) and overflow: hidden on the toolbox ancestor have\nno effect on the URL bar for this reason.\n\nFix: use #navigator-toolbox:not(.hilal-compact-visible) to directly\nset opacity:0 and visibility:hidden on #nav-bar and .urlbar themselves.\nThe 0.15s transition is shorter than the 0.3s toolbox slide so content\nfully fades out before the toolbox finishes moving, with no ghost frame.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2047454ecf749515e89949d54f28da42f77ed913"
      },
      {
        "hash": "82795088aa30ca0b0856d51f0273655eaad2e6ca",
        "shortHash": "8279508",
        "author": "VastSea0",
        "date": "2026-06-12T13:23:00+03:00",
        "subject": "Fix URL bar text/icon glitch during compact toolbar hide animation",
        "body": "The URL bar has  which promotes it to its own\nGPU compositing layer.  on a transformed parent cannot\nclip promoted child compositor layers - the URL bar content lingered\non screen as a ghost after the toolbox started sliding upward.\n\n creates a compositor-level mask that correctly\nclips ALL child layers including the URL bar's promoted layer, so text,\nicons and the URL bar background disappear in sync with the toolbox slide.\n\n is cleared to  in the visible state so URL bar\nautocomplete dropdowns are not cut off when the toolbar is shown.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/82795088aa30ca0b0856d51f0273655eaad2e6ca"
      },
      {
        "hash": "9a37ca8db01268a48302b9e4329a9c8f4c0e06f4",
        "shortHash": "9a37ca8",
        "author": "VastSea0",
        "date": "2026-06-12T03:24:25+03:00",
        "subject": "Fix compact mode toolbar/sidebar overlap and URL bar content bleed",
        "body": "- overflow:hidden on the hidden toolbox clips URL bar icons and text\n  that would bleed outside the sliding element during the hide animation.\n  overflow:visible is restored when the toolbox is shown so autocomplete\n  dropdowns from the URL bar still appear normally.\n\n- CSS :has() rule offsets the compact sidebar top by 64px when the\n  floating toolbar is also visible, preventing both elements from\n  occupying the same top-corner and blocking the macOS traffic lights.\n  The top offset animates back to 0 when the toolbar hides.\n\n- Co-schedule sidebar and toolbar hides inside the same setTimeout\n  callback so both animate out in the exact same frame rather than\n  potentially staggering by one frame when the mouse leaves the\n  shared hover zone.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9a37ca8db01268a48302b9e4329a9c8f4c0e06f4"
      },
      {
        "hash": "c018b5395310ff46fb2bc4a29a817fcfde401567",
        "shortHash": "c018b53",
        "author": "VastSea0",
        "date": "2026-06-12T03:03:53+03:00",
        "subject": "Ensure regular unpinned vertical tab backgrounds fill 100% size after layout toggling",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c018b5395310ff46fb2bc4a29a817fcfde401567"
      },
      {
        "hash": "c56a95adfcdbb8c6efa23759bb30896dc89520bf",
        "shortHash": "c56a95a",
        "author": "VastSea0",
        "date": "2026-06-12T03:00:15+03:00",
        "subject": "Ensure vertical pinned tab backgrounds fill 100% card size after layout toggling",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c56a95adfcdbb8c6efa23759bb30896dc89520bf"
      },
      {
        "hash": "bf37007ca11df52d2f342ec03b2cdc0cd713e09e",
        "shortHash": "bf37007",
        "author": "VastSea0",
        "date": "2026-06-12T02:54:42+03:00",
        "subject": "Fix duplicate pinned tab creation by checking pinned tabs cache on onboarding finish",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf37007ca11df52d2f342ec03b2cdc0cd713e09e"
      },
      {
        "hash": "f5b9a318306702c75dafacd830ef4696087409c7",
        "shortHash": "f5b9a31",
        "author": "VastSea0",
        "date": "2026-06-12T02:54:11+03:00",
        "subject": "Fix vertical pinned tab backgrounds being vertically squished in sidebar",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f5b9a318306702c75dafacd830ef4696087409c7"
      },
      {
        "hash": "8d0e72145bcc23699ff79de03f3c54f2b517069a",
        "shortHash": "8d0e721",
        "author": "VastSea0",
        "date": "2026-06-12T02:49:39+03:00",
        "subject": "refactor: update pinned site lookup and implement sidebar compact mode logic",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d0e72145bcc23699ff79de03f3c54f2b517069a"
      },
      {
        "hash": "200e68fdcdb7b0679f5392045eee2c4c58f98c61",
        "shortHash": "200e68f",
        "author": "VastSea0",
        "date": "2026-06-12T02:41:55+03:00",
        "subject": "feat: improve HilalWelcome UI stability, persist site pinning, and adjust compact mode logic",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/200e68fdcdb7b0679f5392045eee2c4c58f98c61"
      },
      {
        "hash": "7959f225f6bbc4164413f8bf1f9a8cc4ff60ae62",
        "shortHash": "7959f22",
        "author": "VastSea0",
        "date": "2026-06-12T02:28:13+03:00",
        "subject": "feat: persist preference selections in HilalWelcome and update UI transparency and sidebar visibility state",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7959f225f6bbc4164413f8bf1f9a8cc4ff60ae62"
      },
      {
        "hash": "991734dea99d9b30e9657f778c5ecdc4fe889b4f",
        "shortHash": "991734d",
        "author": "VastSea0",
        "date": "2026-06-12T02:16:39+03:00",
        "subject": "feat: introduce welcome stage awareness and refined compact mode toggle logic in HilalCompactMode",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/991734dea99d9b30e9657f778c5ecdc4fe889b4f"
      },
      {
        "hash": "381efba06d2389f8b76b6f9f89333b5d29ebc725",
        "shortHash": "381efba",
        "author": "VastSea0",
        "date": "2026-06-12T00:51:55+03:00",
        "subject": "refactor: remove browser chrome hiding logic and redesign HilalWelcome UI components",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/381efba06d2389f8b76b6f9f89333b5d29ebc725"
      }
    ],
    "highlights": {
      "added": [
        "**Tahoe Safari-Inspired Shell**: Introduced Safari-style vertical and horizontal sidebar layout options, custom page-bleed parameters, and synchronized underlap offsets.",
        "**Dynamic Scroll Reflection**: Added content scroll reflection backgrounds for Tahoe mode using WindowActor signaling and canvas snapshotting.",
        "**Hilal Boosts (Site Customizer & Element Zapper)**: Integrated interactive tools for custom website style customizers and dynamic element removal.",
        "**Workspace Reordering**: Added drag-and-drop workspace sorting, tab-to-workspace drop support, and workspace context-menus.",
        "**Custom Keyboard Shortcuts Table**: Replaced static JSON override files with preference-based shortcut storage and built a settings UI panel.",
        "**Onboarding Personalization**: Rewrote onboarding welcome stages, persistent container configuration, and welcome layout presets."
      ],
      "changed": [
        "**V2 Classic Slide-Up Toolbar**: Switched compact toolbar hide behaviors to slide-up layout animations with centered browser chrome controls.",
        "**macOS Window Integration**: Constrained native traffic lights layout positioning in compact sidebar/toolbar modes to prevent control overlaps."
      ],
      "fixed": [
        "**Compact Layout Transitions**: Fixed URL bar ghosting, layout heights, and icon flickering during transitions.",
        "**Onboarding Duplicate Pins**: Prevented duplicate pinned site creation when finalizing the onboarding flow."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.4",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.3...v0.3.0-alpha.4"
  },
  {
    "tag": "v0.3.0-alpha.3",
    "version": "0.3.0-alpha.3",
    "isDev": false,
    "date": "2026-06-11T10:11:24+03:00",
    "commitCount": 12,
    "commits": [
      {
        "hash": "36ed74be6671114f349c693d36ac6ed347cd894d",
        "shortHash": "36ed74b",
        "author": "VastSea0",
        "date": "2026-06-11T10:11:24+03:00",
        "subject": "ci: move --enable-linker=lld to linux-only mozconfig, fixing windows build configure crash",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/36ed74be6671114f349c693d36ac6ed347cd894d"
      },
      {
        "hash": "86040b1af9807958c0ff05da0958a7289a4c4907",
        "shortHash": "86040b1",
        "author": "VastSea0",
        "date": "2026-06-10T23:55:40+03:00",
        "subject": "ci: remove sccache GHA backend and cache local sccache directories instead",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/86040b1af9807958c0ff05da0958a7289a4c4907"
      },
      {
        "hash": "ef3549b9e7182629796a9173b80386d99959f363",
        "shortHash": "ef3549b",
        "author": "VastSea0",
        "date": "2026-06-10T18:51:30+03:00",
        "subject": "ci: fix release authentication by explicitly passing GITHUB_TOKEN and add AUTOCLOBBER to base mozconfig",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef3549b9e7182629796a9173b80386d99959f363"
      },
      {
        "hash": "92bdf9ab8203661ac253cc7f78246ee4d9200306",
        "shortHash": "92bdf9a",
        "author": "VastSea0",
        "date": "2026-06-10T17:57:55+03:00",
        "subject": "refactor: simplify pinned site rendering logic and improve code formatting in HilalWelcome.js",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/92bdf9ab8203661ac253cc7f78246ee4d9200306"
      },
      {
        "hash": "f3281bedd5267c4da40ba7e5105a8f274a741920",
        "shortHash": "f3281be",
        "author": "VastSea0",
        "date": "2026-06-10T12:14:15+03:00",
        "subject": "feat: enable pinned workspaces by default and add pinned site builder to welcome UI",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f3281bedd5267c4da40ba7e5105a8f274a741920"
      },
      {
        "hash": "03a0db57b7f2932cd4abac6042509775dc8d690f",
        "shortHash": "03a0db5",
        "author": "VastSea0",
        "date": "2026-06-10T12:03:31+03:00",
        "subject": "ci: optimize builds with lld, disable lto, enable release, and make windows sccache setup robust",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/03a0db57b7f2932cd4abac6042509775dc8d690f"
      },
      {
        "hash": "d079e03743488d8fd912c469fd3d6454d8bc9b26",
        "shortHash": "d079e03",
        "author": "VastSea0",
        "date": "2026-06-10T11:45:22+03:00",
        "subject": "ci: platform selection, proper sccache setup, resilient artifact uploads",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d079e03743488d8fd912c469fd3d6454d8bc9b26"
      },
      {
        "hash": "238ddd3c15aef1c16e28601b2cd726c52e00e80e",
        "shortHash": "238ddd3",
        "author": "VastSea0",
        "date": "2026-06-10T11:03:12+03:00",
        "subject": "ci: fix linux sccache failure, fix windows OOM, upload all binaries immediately",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/238ddd3c15aef1c16e28601b2cd726c52e00e80e"
      },
      {
        "hash": "f50bc40791d17cac20fbf54784f03e13dae08fba",
        "shortHash": "f50bc40",
        "author": "VastSea0",
        "date": "2026-06-09T16:37:02+03:00",
        "subject": "ci: fix windows artifact paths and add immediate upload for binaries",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f50bc40791d17cac20fbf54784f03e13dae08fba"
      },
      {
        "hash": "aba9af9e8a5332ae0f52e7c0fdad4463f96b7ac3",
        "shortHash": "aba9af9",
        "author": "VastSea0",
        "date": "2026-06-09T13:21:08+03:00",
        "subject": "Update documentation to include instructions for compiling hil patch manager from source",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aba9af9e8a5332ae0f52e7c0fdad4463f96b7ac3"
      },
      {
        "hash": "52d08fcc1d017aaf38bd159e1384221e23c88a02",
        "shortHash": "52d08fc",
        "author": "VastSea0",
        "date": "2026-06-09T12:54:42+03:00",
        "subject": "Bump version to 0.3.0-alpha.3",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/52d08fcc1d017aaf38bd159e1384221e23c88a02"
      },
      {
        "hash": "71e334eaccc534ee62d198e680b6a0dd5d60948b",
        "shortHash": "71e334e",
        "author": "VastSea0",
        "date": "2026-06-09T12:28:53+03:00",
        "subject": "Fix Windows build NSIS path lookup and enable sccache caching",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/71e334eaccc534ee62d198e680b6a0dd5d60948b"
      }
    ],
    "highlights": null,
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.3",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.2...v0.3.0-alpha.3"
  },
  {
    "tag": "v0.3.0-alpha.2",
    "version": "0.3.0-alpha.2",
    "isDev": false,
    "date": "2026-06-09T09:11:22+03:00",
    "commitCount": 40,
    "commits": [
      {
        "hash": "7526c9a9e4c87da03261e40cdc887f120eeb4d41",
        "shortHash": "7526c9a",
        "author": "VastSea0",
        "date": "2026-06-09T09:11:22+03:00",
        "subject": "fix: add NSIS to PATH for Windows builder",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7526c9a9e4c87da03261e40cdc887f120eeb4d41"
      },
      {
        "hash": "5be0ffcb3912fdb81103d269261cb5d69168b43c",
        "shortHash": "5be0ffc",
        "author": "VastSea0",
        "date": "2026-06-09T01:20:58+03:00",
        "subject": "release: bump version to 0.3.0-alpha.2",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5be0ffcb3912fdb81103d269261cb5d69168b43c"
      },
      {
        "hash": "99a1703df1b017b3bdeea8524fa0594d790c34e6",
        "shortHash": "99a1703",
        "author": "VastSea0",
        "date": "2026-06-08T16:17:18+03:00",
        "subject": "docs: remove AI-generated marketing language throughout",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/99a1703df1b017b3bdeea8524fa0594d790c34e6"
      },
      {
        "hash": "da3d4d6e6a278287ce487c1c9f721f819e0a9495",
        "shortHash": "da3d4d6",
        "author": "VastSea0",
        "date": "2026-06-08T05:45:46+03:00",
        "subject": "test: add integration test for theme-color extraction and auto accent",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da3d4d6e6a278287ce487c1c9f721f819e0a9495"
      },
      {
        "hash": "709a6b7bc55a64a3f3a69a389b9dab917cf5b58e",
        "shortHash": "709a6b7",
        "author": "VastSea0",
        "date": "2026-06-08T04:50:39+03:00",
        "subject": "fix: harden HilalBoosts state handling",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/709a6b7bc55a64a3f3a69a389b9dab917cf5b58e"
      },
      {
        "hash": "b09534d39b5b5d77539842edbacde16efd3fdfb6",
        "shortHash": "b09534d",
        "author": "VastSea0",
        "date": "2026-06-08T02:45:25+03:00",
        "subject": "refactor: update patches for automated color extraction and preference controls",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b09534d39b5b5d77539842edbacde16efd3fdfb6"
      },
      {
        "hash": "ed7f47b608e02a4ac4e4a9a5844671bc34465b23",
        "shortHash": "ed7f47b",
        "author": "VastSea0",
        "date": "2026-06-08T02:13:08+03:00",
        "subject": "feat: implement automated theme color extraction and UI palette generation for HilalBoosts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ed7f47b608e02a4ac4e4a9a5844671bc34465b23"
      },
      {
        "hash": "8dc25c33cc8028fa704dc95d3c69f4501200d02e",
        "shortHash": "8dc25c3",
        "author": "VastSea0",
        "date": "2026-06-08T02:07:45+03:00",
        "subject": "feat: add preferences and UI checkboxes for site customizer and dynamic tinting features",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8dc25c33cc8028fa704dc95d3c69f4501200d02e"
      },
      {
        "hash": "c20dbdb4ebefc407e069c99d703727254e14b8ab",
        "shortHash": "c20dbdb",
        "author": "VastSea0",
        "date": "2026-06-08T00:10:41+03:00",
        "subject": "fix: remove background styling for toolbars on macOS when in custom window mode",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c20dbdb4ebefc407e069c99d703727254e14b8ab"
      },
      {
        "hash": "ce7369adbb96831a3972716f925aa91799f8ef85",
        "shortHash": "ce7369a",
        "author": "VastSea0",
        "date": "2026-06-08T00:05:00+03:00",
        "subject": "refactor: migrate color-mix color space to oklch and add URL bar styling to Hilal UI overrides",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ce7369adbb96831a3972716f925aa91799f8ef85"
      },
      {
        "hash": "7b546e4c92cfdc9c0e6dfd37e988a192620df82e",
        "shortHash": "7b546e4",
        "author": "VastSea0",
        "date": "2026-06-07T23:56:03+03:00",
        "subject": "feat: implement dynamic browser UI coloring and add toggle controls to Hilal Boosts interface",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b546e4c92cfdc9c0e6dfd37e988a192620df82e"
      },
      {
        "hash": "c4971188ceec1a48bce881fd7a779eb25e691ca2",
        "shortHash": "c497118",
        "author": "VastSea0",
        "date": "2026-06-07T23:43:10+03:00",
        "subject": "feat: overhaul HilalBoosts UI with custom color picker panel and integrate domain-based host retrieval",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c4971188ceec1a48bce881fd7a779eb25e691ca2"
      },
      {
        "hash": "912239b8afc9727f55b80c40cbbec8b0c89dc33a",
        "shortHash": "912239b",
        "author": "VastSea0",
        "date": "2026-06-07T23:22:21+03:00",
        "subject": "feat: register actor events and implement document-based initialization throttling for HilalBoosts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/912239b8afc9727f55b80c40cbbec8b0c89dc33a"
      },
      {
        "hash": "2c686249e64ac64fb347f51e503e589c50b88512",
        "shortHash": "2c68624",
        "author": "VastSea0",
        "date": "2026-06-07T23:17:31+03:00",
        "subject": "refactor: simplify domain resolution logic in HilalBoosts by traversing parent documents instead of browsing contexts",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c686249e64ac64fb347f51e503e589c50b88512"
      },
      {
        "hash": "c9e7849b4fc230d47c7856f2e35510aadff01ec3",
        "shortHash": "c9e7849",
        "author": "VastSea0",
        "date": "2026-06-07T23:09:47+03:00",
        "subject": "refactor: key Hilal boosts by domain instead of browsing context ID for cross-tab persistence",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c9e7849b4fc230d47c7856f2e35510aadff01ec3"
      },
      {
        "hash": "8f946bf94c60b1ec10d65b1e2b99f470e71d22fe",
        "shortHash": "8f946bf",
        "author": "VastSea0",
        "date": "2026-06-07T23:04:56+03:00",
        "subject": "refactor: replace CSS filter-based boosts with backend-driven layout-level color processing via messaging actors",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8f946bf94c60b1ec10d65b1e2b99f470e71d22fe"
      },
      {
        "hash": "23918968a979820c50e269898f1fbcf490cfa69c",
        "shortHash": "2391896",
        "author": "VastSea0",
        "date": "2026-06-07T22:34:03+03:00",
        "subject": "refactor: implement GPU-accelerated CSS filter-based page styling and enhance color picker interactivity with dynamic arc overlays",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23918968a979820c50e269898f1fbcf490cfa69c"
      },
      {
        "hash": "bf13c9837ddf9e079c4e4efc046311f9cc68d6ea",
        "shortHash": "bf13c98",
        "author": "VastSea0",
        "date": "2026-06-07T22:04:18+03:00",
        "subject": "feat: implement enhanced site customizer panel for Hilal Boosts with advanced color selection and gradient controls",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf13c9837ddf9e079c4e4efc046311f9cc68d6ea"
      },
      {
        "hash": "0fe2ebd0730a47d379bffea9dfd25533aca37f0e",
        "shortHash": "0fe2ebd",
        "author": "VastSea0",
        "date": "2026-06-07T19:45:07+03:00",
        "subject": "Enhance HilalBoosts initialization and preferences reading safety",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0fe2ebd0730a47d379bffea9dfd25533aca37f0e"
      },
      {
        "hash": "5f222d7e28413b94c882e25771c8266605058653",
        "shortHash": "5f222d7",
        "author": "VastSea0",
        "date": "2026-06-07T19:43:14+03:00",
        "subject": "Fix JSWindowActor event listener registration in HilalBoosts.js",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5f222d7e28413b94c882e25771c8266605058653"
      },
      {
        "hash": "11bbe45f55b1c7d69276f877e4fbe86ae24d6f4a",
        "shortHash": "11bbe45",
        "author": "VastSea0",
        "date": "2026-06-07T19:41:44+03:00",
        "subject": "Implement Hilal Boosts (Site Customizer and Element Zapper)",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/11bbe45f55b1c7d69276f877e4fbe86ae24d6f4a"
      },
      {
        "hash": "31d4df2e51bbf04b3d8c77b0e8647f3f426b273c",
        "shortHash": "31d4df2",
        "author": "VastSea0",
        "date": "2026-06-07T19:20:06+03:00",
        "subject": "Add workspace drag-and-drop sorting and tab-to-workspace drop support in redesigned sidebar",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/31d4df2e51bbf04b3d8c77b0e8647f3f426b273c"
      },
      {
        "hash": "2bd38b198a064beed0d14e04a5050301fec24a8f",
        "shortHash": "2bd38b1",
        "author": "VastSea0",
        "date": "2026-06-07T19:14:44+03:00",
        "subject": "Implement drag-and-drop and context menu reordering for workspaces",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2bd38b198a064beed0d14e04a5050301fec24a8f"
      },
      {
        "hash": "6bbf2525214bf4a21cb3e1038404bc63129ac113",
        "shortHash": "6bbf252",
        "author": "VastSea0",
        "date": "2026-06-07T19:10:52+03:00",
        "subject": "feat: prevent compact mode elements from auto-hiding while popups are active",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6bbf2525214bf4a21cb3e1038404bc63129ac113"
      },
      {
        "hash": "4df2deb8c37fe008b7b1fa43d2e5f5b91c481334",
        "shortHash": "4df2deb",
        "author": "VastSea0",
        "date": "2026-06-07T17:36:46+03:00",
        "subject": "refactor: modernize keyboard shortcut preferences UI and update default modifier keys to alt",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4df2deb8c37fe008b7b1fa43d2e5f5b91c481334"
      },
      {
        "hash": "063c4e489be2901b6c595c6779400900d953ecf8",
        "shortHash": "063c4e4",
        "author": "VastSea0",
        "date": "2026-06-07T01:57:17+03:00",
        "subject": "feat: replace JSON file-based shortcut overrides with preference-based storage and expand workspace-related keyboard commands",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/063c4e489be2901b6c595c6779400900d953ecf8"
      },
      {
        "hash": "26d16fa3261eac4a79354529145aa189563f568c",
        "shortHash": "26d16fa",
        "author": "VastSea0",
        "date": "2026-06-07T01:42:11+03:00",
        "subject": "refactor: rename shortcut reset button and structure shortcut list with a table element",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/26d16fa3261eac4a79354529145aa189563f568c"
      },
      {
        "hash": "106d50f2c34f605d5e6ad86a00417239df9275b3",
        "shortHash": "106d50f",
        "author": "VastSea0",
        "date": "2026-06-07T01:11:02+03:00",
        "subject": "docs: add star history chart to README",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/106d50f2c34f605d5e6ad86a00417239df9275b3"
      },
      {
        "hash": "31770a907588224a7979d1646ad168dbded1ad5f",
        "shortHash": "31770a9",
        "author": "VastSea0",
        "date": "2026-06-07T01:08:33+03:00",
        "subject": "feat: implement customizable keyboard shortcuts management and UI integration",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/31770a907588224a7979d1646ad168dbded1ad5f"
      },
      {
        "hash": "cc50fd1c4c544781519f4f9b0e864f3af479ab8d",
        "shortHash": "cc50fd1",
        "author": "VastSea0",
        "date": "2026-06-07T00:32:57+03:00",
        "subject": "feat: implement custom keyboard shortcuts management system with preferences UI",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc50fd1c4c544781519f4f9b0e864f3af479ab8d"
      },
      {
        "hash": "b30fdcae6940b02a14a1432024e438082ab8ddcc",
        "shortHash": "b30fdca",
        "author": "VastSea0",
        "date": "2026-06-06T23:18:22+03:00",
        "subject": "feat: add browser chrome test scenarios for Hilal workspace and compact mode functionality",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b30fdcae6940b02a14a1432024e438082ab8ddcc"
      },
      {
        "hash": "9824da07b3780cfdc505e7bbb236441f5cc7070d",
        "shortHash": "9824da0",
        "author": "VastSea0",
        "date": "2026-06-06T22:47:02+03:00",
        "subject": "feat: implement keyboard-navigable command palette style download modal with improved UX",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9824da07b3780cfdc505e7bbb236441f5cc7070d"
      },
      {
        "hash": "4743e650b1ffd48e20e25a8330e1c2c61e019f6b",
        "shortHash": "4743e65",
        "author": "VastSea0",
        "date": "2026-06-06T22:35:26+03:00",
        "subject": "feat: enable multi-locale support and add localization management utilities",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4743e650b1ffd48e20e25a8330e1c2c61e019f6b"
      },
      {
        "hash": "7d586701f3c5f8549deacee457c56b7bba0b1272",
        "shortHash": "7d58670",
        "author": "VastSea0",
        "date": "2026-06-06T22:32:14+03:00",
        "subject": "Rewrite download modal from scratch to enforce single-trigger download",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d586701f3c5f8549deacee457c56b7bba0b1272"
      },
      {
        "hash": "539ede22fa18e6b6eb53272e29f5f1e862956636",
        "shortHash": "539ede2",
        "author": "VastSea0",
        "date": "2026-06-06T22:30:36+03:00",
        "subject": "Redesign download modal with premium glassmorphism and animated progress flows",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/539ede22fa18e6b6eb53272e29f5f1e862956636"
      },
      {
        "hash": "57a4546f9e0501c66f415671d89a334d722004b3",
        "shortHash": "57a4546",
        "author": "VastSea0",
        "date": "2026-06-06T22:28:49+03:00",
        "subject": "Change navbar wrapper to fixed positioning to always track scrolling",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/57a4546f9e0501c66f415671d89a334d722004b3"
      },
      {
        "hash": "b0450346cbee15fa5c1df5612675cd5732bdaca6",
        "shortHash": "b045034",
        "author": "VastSea0",
        "date": "2026-06-06T22:27:24+03:00",
        "subject": "Make navbar dynamically float on scroll and add card stagger animations",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0450346cbee15fa5c1df5612675cd5732bdaca6"
      },
      {
        "hash": "b672ef3c269ff46c073cd598225d54d4356b144c",
        "shortHash": "b672ef3",
        "author": "VastSea0",
        "date": "2026-06-06T22:24:43+03:00",
        "subject": "Redesign website landing page matching Arc visual language guidelines",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b672ef3c269ff46c073cd598225d54d4356b144c"
      },
      {
        "hash": "0ce44f8d15eb966321de3a3296cba55cf844e61d",
        "shortHash": "0ce44f8",
        "author": "VastSea0",
        "date": "2026-06-06T22:05:52+03:00",
        "subject": "feat: implement floating capsule navigation bar and add mesh/noise background visual styles",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ce44f8d15eb966321de3a3296cba55cf844e61d"
      },
      {
        "hash": "4de79d10fd35540a5f8bf4eee3256760f89dee18",
        "shortHash": "4de79d1",
        "author": "VastSea0",
        "date": "2026-06-06T21:54:59+03:00",
        "subject": "feat: add support for tarball/zip build artifacts and implement mesh backgrounds with noise overlays",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4de79d10fd35540a5f8bf4eee3256760f89dee18"
      }
    ],
    "highlights": null,
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.2",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.3.0-alpha.1...v0.3.0-alpha.2"
  },
  {
    "tag": "v0.3.0-alpha.1",
    "version": "0.3.0-alpha.1",
    "isDev": false,
    "date": "2026-06-05T13:16:20+03:00",
    "commitCount": 86,
    "commits": [
      {
        "hash": "c3aa4f82cfd368d729b3ac2f8af6f9b81e87885c",
        "shortHash": "c3aa4f8",
        "author": "VastSea0",
        "date": "2026-06-05T13:16:20+03:00",
        "subject": "Fix branding icon search path in build-appimage.sh",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c3aa4f82cfd368d729b3ac2f8af6f9b81e87885c"
      },
      {
        "hash": "53325cb548edc74254b3254ae92b68932e1c01d8",
        "shortHash": "53325cb",
        "author": "VastSea0",
        "date": "2026-06-05T10:38:10+03:00",
        "subject": "Free up disk space on Linux runner before compilation",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/53325cb548edc74254b3254ae92b68932e1c01d8"
      },
      {
        "hash": "624fc8b0a007ea2bf318a7618e49c730088c0142",
        "shortHash": "624fc8b",
        "author": "VastSea0",
        "date": "2026-06-05T10:09:03+03:00",
        "subject": "Fix Linux build job to trigger full build before packaging",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/624fc8b0a007ea2bf318a7618e49c730088c0142"
      },
      {
        "hash": "0da197dce5fcb1b5569fd08b0b5cf11bf69ec11d",
        "shortHash": "0da197d",
        "author": "VastSea0",
        "date": "2026-06-05T01:10:09+03:00",
        "subject": "Optimize patch manager performance and release workflow caching",
        "body": "",
        "category": "perf",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0da197dce5fcb1b5569fd08b0b5cf11bf69ec11d"
      },
      {
        "hash": "f78784102aa934f22a704ba5b5792cb016a52804",
        "shortHash": "f787841",
        "author": "VastSea0",
        "date": "2026-06-05T00:33:36+03:00",
        "subject": "fix: update MozillaBuild setup link to Latest",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f78784102aa934f22a704ba5b5792cb016a52804"
      },
      {
        "hash": "2d42ef3a22280ea913e33224d025a69ab62a3ec8",
        "shortHash": "2d42ef3",
        "author": "VastSea0",
        "date": "2026-06-05T00:29:30+03:00",
        "subject": "fix: update MozillaBuild setup to download and install silently in Windows job",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d42ef3a22280ea913e33224d025a69ab62a3ec8"
      },
      {
        "hash": "069fe89e4c82221e00e2c442ed8623f3a252a6c5",
        "shortHash": "069fe89",
        "author": "VastSea0",
        "date": "2026-06-05T00:13:37+03:00",
        "subject": "release: update Flatpak source tag to v0.3.0-alpha.1",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/069fe89e4c82221e00e2c442ed8623f3a252a6c5"
      },
      {
        "hash": "005fa2acece00fd4686ec7f621289952c70e04cd",
        "shortHash": "005fa2a",
        "author": "VastSea0",
        "date": "2026-06-05T00:10:13+03:00",
        "subject": "release: bump version to 0.3.0-alpha.1",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/005fa2acece00fd4686ec7f621289952c70e04cd"
      },
      {
        "hash": "7e0cc1ed6ec6065e9f27de6fd72f8a198ce81152",
        "shortHash": "7e0cc1e",
        "author": "VastSea0",
        "date": "2026-06-05T00:06:24+03:00",
        "subject": "feat: add Linux and Windows release build workflows to GitHub Actions and remove obsolete audit documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7e0cc1ed6ec6065e9f27de6fd72f8a198ce81152"
      },
      {
        "hash": "b866b52117e91487790db73380d5f72b33806902",
        "shortHash": "b866b52",
        "author": "VastSea0",
        "date": "2026-06-04T22:57:37+03:00",
        "subject": "feat: update language selection logic to use Services.locale and add macOS distribution documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b866b52117e91487790db73380d5f72b33806902"
      },
      {
        "hash": "f1fe8cd10cea3eb5a6b2b4ddbf8cb52a15b18b21",
        "shortHash": "f1fe8cd",
        "author": "VastSea0",
        "date": "2026-06-04T21:29:03+03:00",
        "subject": "fix: clarify development readiness checks",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f1fe8cd10cea3eb5a6b2b4ddbf8cb52a15b18b21"
      },
      {
        "hash": "9671f2b940549ce106380b9ec1a3a18e90e53962",
        "shortHash": "9671f2b",
        "author": "VastSea0",
        "date": "2026-06-04T20:38:18+03:00",
        "subject": "feat: replace browser preview component with interactive screenshot cards in HilalWelcome",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9671f2b940549ce106380b9ec1a3a18e90e53962"
      },
      {
        "hash": "6988a274269ac0b201dbf43aaab2debe3a9db238",
        "shortHash": "6988a27",
        "author": "VastSea0",
        "date": "2026-06-04T20:04:39+03:00",
        "subject": "fix: enforce release metadata chain",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6988a274269ac0b201dbf43aaab2debe3a9db238"
      },
      {
        "hash": "8fe1a8e4fbc63bead481db5da50fc3fb56690f82",
        "shortHash": "8fe1a8e",
        "author": "VastSea0",
        "date": "2026-06-04T15:04:35+03:00",
        "subject": "fix: update hil setup comment after removing legacy fallback",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fe1a8e4fbc63bead481db5da50fc3fb56690f82"
      },
      {
        "hash": "b6bb7a7587f2b80f29d17a2361429de2c02ec64b",
        "shortHash": "b6bb7a7",
        "author": "VastSea0",
        "date": "2026-06-04T15:02:29+03:00",
        "subject": "test: update smoke test to use custom HTML, set window size, and improve screenshot validation",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b6bb7a7587f2b80f29d17a2361429de2c02ec64b"
      },
      {
        "hash": "5f7045fbee2a3c11abfe86fd9ce5d16cc300f922",
        "shortHash": "5f7045f",
        "author": "VastSea0",
        "date": "2026-06-04T15:02:10+03:00",
        "subject": "feat: add validate command to hil to check manifest integrity and update release metadata checks",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5f7045fbee2a3c11abfe86fd9ce5d16cc300f922"
      },
      {
        "hash": "c12a2e7492f0e423eedd14a37bfd7abe9d0d8f0a",
        "shortHash": "c12a2e7",
        "author": "VastSea0",
        "date": "2026-06-04T15:00:29+03:00",
        "subject": "feat: add smoke test script for browser release verification and introduce stable readiness documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c12a2e7492f0e423eedd14a37bfd7abe9d0d8f0a"
      },
      {
        "hash": "03a3ff6c5859b393f5446453d4615014baaff298",
        "shortHash": "03a3ff6",
        "author": "VastSea0",
        "date": "2026-06-04T14:56:47+03:00",
        "subject": "docs: add reference screenshots for compact layout mode configurations",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/03a3ff6c5859b393f5446453d4615014baaff298"
      },
      {
        "hash": "bf74d3d26620f2ee05bf4a6cda6ecec4b19b3dd9",
        "shortHash": "bf74d3d",
        "author": "VastSea0",
        "date": "2026-06-04T13:34:46+03:00",
        "subject": "fix: make welcome layout previews realistic",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf74d3d26620f2ee05bf4a6cda6ecec4b19b3dd9"
      },
      {
        "hash": "431230f2bedd25b844be03f3974ff9d95cbff40a",
        "shortHash": "431230f",
        "author": "VastSea0",
        "date": "2026-06-04T13:24:20+03:00",
        "subject": "feat: add welcome layout personalization",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/431230f2bedd25b844be03f3974ff9d95cbff40a"
      },
      {
        "hash": "c1a2c77a5bd0bf4a121d65110922d1d7676f4752",
        "shortHash": "c1a2c77",
        "author": "VastSea0",
        "date": "2026-06-04T02:26:44+03:00",
        "subject": "fix: enable aboutwelcome page in browser branding preferences",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c1a2c77a5bd0bf4a121d65110922d1d7676f4752"
      },
      {
        "hash": "3bd81ae0f96f5671ae1e87123e7a5f4f60637bd3",
        "shortHash": "3bd81ae",
        "author": "VastSea0",
        "date": "2026-06-04T02:20:56+03:00",
        "subject": "Update compact-mode-preferences.patch to default-enable compact mode",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3bd81ae0f96f5671ae1e87123e7a5f4f60637bd3"
      },
      {
        "hash": "6b32531a0da444feaf06a386533984648094e0c8",
        "shortHash": "6b32531",
        "author": "VastSea0",
        "date": "2026-06-04T02:12:48+03:00",
        "subject": "feat: implement auto-hiding floating top toolbar and refine compact sidebar tab aesthetics.",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b32531a0da444feaf06a386533984648094e0c8"
      },
      {
        "hash": "1bf0cce5509cc74693e37297d1584910ead09bfa",
        "shortHash": "1bf0cce",
        "author": "VastSea0",
        "date": "2026-06-04T01:42:07+03:00",
        "subject": "Update l10n strings and compact-mode defaults",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1bf0cce5509cc74693e37297d1584910ead09bfa"
      },
      {
        "hash": "8c90e7352d99f85f30dcb19243fe8071d1383c04",
        "shortHash": "8c90e73",
        "author": "VastSea0",
        "date": "2026-06-04T01:40:32+03:00",
        "subject": "feat: enable compact mode by default and hide toolbox in preferences",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c90e7352d99f85f30dcb19243fe8071d1383c04"
      },
      {
        "hash": "91967caeb437a8836bacd94a7c6d094d9dde26d1",
        "shortHash": "91967ca",
        "author": "VastSea0",
        "date": "2026-06-04T01:36:45+03:00",
        "subject": "feat: add uBlock Origin extension and update certificate configuration for release channels",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91967caeb437a8836bacd94a7c6d094d9dde26d1"
      },
      {
        "hash": "761b5dfe71264b482a54abd4ff0e7fd857e92167",
        "shortHash": "761b5df",
        "author": "VastSea0",
        "date": "2026-06-04T01:36:34+03:00",
        "subject": "feat: include uBlock Origin and update update channel certificate logic",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/761b5dfe71264b482a54abd4ff0e7fd857e92167"
      },
      {
        "hash": "0d62345ed4998e04046f8f937385503649f176bf",
        "shortHash": "0d62345",
        "author": "VastSea0",
        "date": "2026-06-04T01:28:58+03:00",
        "subject": "Refresh patches: fix sidebar redesign context, reset-toolbar fix, l10n strings",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d62345ed4998e04046f8f937385503649f176bf"
      },
      {
        "hash": "7b49d772df452e2fb2617b5aabbd59fd49325325",
        "shortHash": "7b49d77",
        "author": "VastSea0",
        "date": "2026-06-04T01:22:16+03:00",
        "subject": "Fix sidebar redesign: apply patch inline, add missing compact/language l10n strings",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7b49d772df452e2fb2617b5aabbd59fd49325325"
      },
      {
        "hash": "7dbe84fa107f256a29d868a2126bc46b93e396d7",
        "shortHash": "7dbe84f",
        "author": "VastSea0",
        "date": "2026-06-04T01:22:00+03:00",
        "subject": "feat: add sidebar configuration prefs",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7dbe84fa107f256a29d868a2126bc46b93e396d7"
      },
      {
        "hash": "d9018e5cd403cf75d899fbe2d67f1cb17ccba06c",
        "shortHash": "d9018e5",
        "author": "VastSea0",
        "date": "2026-06-04T01:10:53+03:00",
        "subject": "refactor: update welcome flow copy and terminology across English and Turkish locales",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d9018e5cd403cf75d899fbe2d67f1cb17ccba06c"
      },
      {
        "hash": "59050d10e1a6c0f219f03a7901b320658ce8b9b5",
        "shortHash": "59050d1",
        "author": "VastSea0",
        "date": "2026-06-04T01:10:53+03:00",
        "subject": "refactor: update welcome flow copy and terminology across English and Turkish locales",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/59050d10e1a6c0f219f03a7901b320658ce8b9b5"
      },
      {
        "hash": "ef9d607c33079d4160a7990c368a6298d542c4ce",
        "shortHash": "ef9d607",
        "author": "VastSea0",
        "date": "2026-06-04T01:10:45+03:00",
        "subject": "feat: add shared theme assets and icons for browser UI components and app marketplace",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef9d607c33079d4160a7990c368a6298d542c4ce"
      },
      {
        "hash": "eb41353730f9e2e08be5fba2268010044f47229c",
        "shortHash": "eb41353",
        "author": "VastSea0",
        "date": "2026-06-04T01:10:02+03:00",
        "subject": "feat: update HilalWelcome integration",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eb41353730f9e2e08be5fba2268010044f47229c"
      },
      {
        "hash": "fb3222361e9a3d7f864c1797e62c00ab1bb5be07",
        "shortHash": "fb32223",
        "author": "VastSea0",
        "date": "2026-06-04T01:04:03+03:00",
        "subject": "feat: add UI assets, styling tokens, and core themes for browser redesign",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/fb3222361e9a3d7f864c1797e62c00ab1bb5be07"
      },
      {
        "hash": "d014d04ad23b6a0256396b4dda038dce8aab862d",
        "shortHash": "d014d04",
        "author": "VastSea0",
        "date": "2026-06-04T01:03:54+03:00",
        "subject": "feat: add comprehensive browser theme assets, CSS styles, and icon resources",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d014d04ad23b6a0256396b4dda038dce8aab862d"
      },
      {
        "hash": "ab399b605d0f8265387fb82cdaf690ec11ebbcd9",
        "shortHash": "ab399b6",
        "author": "VastSea0",
        "date": "2026-06-04T00:44:58+03:00",
        "subject": "Fix toolbar reset: move initialization before async addon callback",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ab399b605d0f8265387fb82cdaf690ec11ebbcd9"
      },
      {
        "hash": "ef1c80fbfab18c547f40374e963f9bb18f248370",
        "shortHash": "ef1c80f",
        "author": "VastSea0",
        "date": "2026-06-04T00:38:43+03:00",
        "subject": "fix(toolbar): defer toolbar reset until theme database is ready",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ef1c80fbfab18c547f40374e963f9bb18f248370"
      },
      {
        "hash": "727fa2c79c8e0e9f1f15e4eb1b3b7776eeade457",
        "shortHash": "727fa2c",
        "author": "VastSea0",
        "date": "2026-06-04T00:32:46+03:00",
        "subject": "Fix AsyncTabSwitcher and Tabbrowser errors during tab switching",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/727fa2c79c8e0e9f1f15e4eb1b3b7776eeade457"
      },
      {
        "hash": "bae098c6d2c11745b81ab602634b713193072205",
        "shortHash": "bae098c",
        "author": "VastSea0",
        "date": "2026-06-04T00:24:21+03:00",
        "subject": "Reset toolbar layout to defaults on first run",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bae098c6d2c11745b81ab602634b713193072205"
      },
      {
        "hash": "43c70c00a207900d7817e70580af5a429d0f4989",
        "shortHash": "43c70c0",
        "author": "VastSea0",
        "date": "2026-06-03T23:41:54+03:00",
        "subject": "Add browser/components/preferences/hilal.inc.xhtml to manifest.toml",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/43c70c00a207900d7817e70580af5a429d0f4989"
      },
      {
        "hash": "c6e410d145f6c0222e6884d8117b3536081ce2b6",
        "shortHash": "c6e410d",
        "author": "VastSea0",
        "date": "2026-06-03T22:48:05+03:00",
        "subject": "ci: add release metadata guardrails",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c6e410d145f6c0222e6884d8117b3536081ce2b6"
      },
      {
        "hash": "478aab8539a0f405431a63fafd1d484a19c81f20",
        "shortHash": "478aab8",
        "author": "VastSea0",
        "date": "2026-06-03T22:48:01+03:00",
        "subject": "docs: refresh Hilal browser audit report",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/478aab8539a0f405431a63fafd1d484a19c81f20"
      },
      {
        "hash": "9340bd7bb12fcf8afed22edb4649505b363a5d29",
        "shortHash": "9340bd7",
        "author": "VastSea0",
        "date": "2026-06-03T22:30:15+03:00",
        "subject": "chore: register Hilal distribution components and UI overrides in manifest.toml and update audit report",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9340bd7bb12fcf8afed22edb4649505b363a5d29"
      },
      {
        "hash": "e8d9074a5d5fa2bb94028ccf164d4d62ac1ed7aa",
        "shortHash": "e8d9074",
        "author": "VastSea0",
        "date": "2026-06-03T22:21:28+03:00",
        "subject": "Merge branch 'main' of github.com:VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e8d9074a5d5fa2bb94028ccf164d4d62ac1ed7aa"
      },
      {
        "hash": "c539f40106fff87161b0122eafe9a4ef0f4a77e6",
        "shortHash": "c539f40",
        "author": "VastSea0",
        "date": "2026-06-03T22:17:13+03:00",
        "subject": "feat: add state tracking to prevent redundant patch application unless forced",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c539f40106fff87161b0122eafe9a4ef0f4a77e6"
      },
      {
        "hash": "d8779258921e2fce8b11e69372599005831a1ab9",
        "shortHash": "d877925",
        "author": "VastSea0",
        "date": "2026-06-03T22:17:07+03:00",
        "subject": "chore: update CSS dependencies and refine localization documentation",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d8779258921e2fce8b11e69372599005831a1ab9"
      },
      {
        "hash": "57a8769f510ee293d5003843c54ea653b71f6784",
        "shortHash": "57a8769",
        "author": "Egehan KAHRAMAN",
        "date": "2026-06-03T22:05:38+03:00",
        "subject": "Merge pull request #33 from VastSea0/feat/rust-patch-manager",
        "body": "Implement Rust-based hil Patch Manager CLI",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/57a8769f510ee293d5003843c54ea653b71f6784"
      },
      {
        "hash": "5df096a001b955721f5973a806b20ef841fe46fd",
        "shortHash": "5df096a",
        "author": "VastSea0",
        "date": "2026-06-03T22:04:40+03:00",
        "subject": "Update documentation and PR template for the new hil patch manager architecture",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5df096a001b955721f5973a806b20ef841fe46fd"
      },
      {
        "hash": "df76843740073941fdbd84d23d874b977fc0d069",
        "shortHash": "df76843",
        "author": "VastSea0",
        "date": "2026-06-03T21:41:24+03:00",
        "subject": "Update gitignore rules and include architectural report to finalize hil patch manager workflow (closes #32)",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/df76843740073941fdbd84d23d874b977fc0d069"
      },
      {
        "hash": "d73a83b5540a6f168d18ca8e4f213111e074685e",
        "shortHash": "d73a83b",
        "author": "VastSea0",
        "date": "2026-06-03T21:41:21+03:00",
        "subject": "Update workspace developer documentation for the hil tool workflow",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d73a83b5540a6f168d18ca8e4f213111e074685e"
      },
      {
        "hash": "4362a60e6f56c445ce6bd76c972cb61ba424bcfa",
        "shortHash": "4362a60",
        "author": "VastSea0",
        "date": "2026-06-03T21:41:18+03:00",
        "subject": "Update CI workflows to compile and execute the hil patch manager",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4362a60e6f56c445ce6bd76c972cb61ba424bcfa"
      },
      {
        "hash": "b41ad7e2526b4752b89507d88c142045dd0a86a5",
        "shortHash": "b41ad7e",
        "author": "VastSea0",
        "date": "2026-06-03T21:41:16+03:00",
        "subject": "Update platform build and helper scripts to use the hil tool",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b41ad7e2526b4752b89507d88c142045dd0a86a5"
      },
      {
        "hash": "49cc50aeef363e680d1fc29522602b7e8ed49b3e",
        "shortHash": "49cc50a",
        "author": "VastSea0",
        "date": "2026-06-03T21:40:51+03:00",
        "subject": "Deprecate and remove legacy shell scripts",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/49cc50aeef363e680d1fc29522602b7e8ed49b3e"
      },
      {
        "hash": "c290d6d3d26760511da3cd7e5128a5b7c4087bd5",
        "shortHash": "c290d6d",
        "author": "VastSea0",
        "date": "2026-06-03T21:40:47+03:00",
        "subject": "Implement Rust-based hil patch manager CLI",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c290d6d3d26760511da3cd7e5128a5b7c4087bd5"
      },
      {
        "hash": "871be22d9bdb9ea951c0adf6a746b36a0de8a848",
        "shortHash": "871be22",
        "author": "VastSea0",
        "date": "2026-06-03T21:40:44+03:00",
        "subject": "Migrate all patches, branding, and preference assets to unified changes/ tree",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/871be22d9bdb9ea951c0adf6a746b36a0de8a848"
      },
      {
        "hash": "163682ad8cbf51225bf341893674897737aeb804",
        "shortHash": "163682a",
        "author": "VastSea0",
        "date": "2026-06-03T21:40:29+03:00",
        "subject": "Add declarative manifest.toml and upstream.lock configurations",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/163682ad8cbf51225bf341893674897737aeb804"
      },
      {
        "hash": "64e4bec146af4b864ea189c0218e807146778132",
        "shortHash": "64e4bec",
        "author": "VastSea0",
        "date": "2026-06-03T00:43:18+03:00",
        "subject": "fix compact mode sidebar spacing and visibility logic",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/64e4bec146af4b864ea189c0218e807146778132"
      },
      {
        "hash": "572642a940982073bdd9f3f891f9c7ebb59a0045",
        "shortHash": "572642a",
        "author": "VastSea0",
        "date": "2026-06-03T00:40:28+03:00",
        "subject": "feat: enhance compact sidebar functionality, update release workflow with SBOM and checksum generation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/572642a940982073bdd9f3f891f9c7ebb59a0045"
      },
      {
        "hash": "7cf587ce0a0e013cc6fda11d30745defdb438502",
        "shortHash": "7cf587c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-06-03T00:38:43+03:00",
        "subject": "Merge pull request #15 from mmapro12/main",
        "body": "Enhance Firefox setup script with fast clone option",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7cf587ce0a0e013cc6fda11d30745defdb438502"
      },
      {
        "hash": "e1d512868131891e1a119aaefb4ef9978a73a9da",
        "shortHash": "e1d5128",
        "author": "Egehan KAHRAMAN",
        "date": "2026-06-03T00:37:33+03:00",
        "subject": "Merge branch 'main' into main",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e1d512868131891e1a119aaefb4ef9978a73a9da"
      },
      {
        "hash": "5550fc57594eeec56194fa911ca1ad14c8c3a201",
        "shortHash": "5550fc5",
        "author": "VastSea0",
        "date": "2026-06-03T00:23:59+03:00",
        "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5550fc57594eeec56194fa911ca1ad14c8c3a201"
      },
      {
        "hash": "f16a09b731adb07df0c27e6f09e177e5dbef697b",
        "shortHash": "f16a09b",
        "author": "VastSea0",
        "date": "2026-06-03T00:23:11+03:00",
        "subject": "fix: regenerate high-resolution Windows icon assets",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f16a09b731adb07df0c27e6f09e177e5dbef697b"
      },
      {
        "hash": "a5d048a4e10e102735c77ec4698bca21e3817f61",
        "shortHash": "a5d048a",
        "author": "VastSea0",
        "date": "2026-06-03T00:21:49+03:00",
        "subject": "refactor: update Hilal source patches and refresh asset generation script",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a5d048a4e10e102735c77ec4698bca21e3817f61"
      },
      {
        "hash": "1b06353b1406e875cc23c007ebecff172f7edff9",
        "shortHash": "1b06353",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-31T22:17:54+03:00",
        "subject": "Merge pull request #31 from GreenKod/feature/packaging-pipeline",
        "body": "Feature/packaging pipeline",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1b06353b1406e875cc23c007ebecff172f7edff9"
      },
      {
        "hash": "2399d58b9656ab3ef6ec38e9cb8a812d5c2ef47b",
        "shortHash": "2399d58",
        "author": "greenkod",
        "date": "2026-05-31T20:09:09+03:00",
        "subject": "refactor: update build-flatpak.sh script comments and error messages to English",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2399d58b9656ab3ef6ec38e9cb8a812d5c2ef47b"
      },
      {
        "hash": "ff24cc01257cc2aaa1fab4fe7e525312226fd925",
        "shortHash": "ff24cc0",
        "author": "greenkod",
        "date": "2026-05-31T19:59:47+03:00",
        "subject": "fix: update metadata license to MPL-2.0 in metainfo.xml",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ff24cc01257cc2aaa1fab4fe7e525312226fd925"
      },
      {
        "hash": "500f939a23dcaa2754b6e41e7a220014faa6e385",
        "shortHash": "500f939",
        "author": "GreenKod",
        "date": "2026-05-31T19:55:02+03:00",
        "subject": "Add secrets check to release workflow",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/500f939a23dcaa2754b6e41e7a220014faa6e385"
      },
      {
        "hash": "449aad67813c28a7ff5f957dbb2daa079700534e",
        "shortHash": "449aad6",
        "author": "GreenKod",
        "date": "2026-05-31T19:53:04+03:00",
        "subject": "Refactor code signing secrets checks in release.yml",
        "body": "Updated the conditional checks for code signing secrets in the release workflow.",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/449aad67813c28a7ff5f957dbb2daa079700534e"
      },
      {
        "hash": "e38d6186f8e1ea699e20755517261b833340779b",
        "shortHash": "e38d618",
        "author": "GreenKod",
        "date": "2026-05-31T19:50:14+03:00",
        "subject": "Refactor macOS signing workflow in release.yml",
        "body": "Refactor macOS signing workflow to use environment variables for secrets and streamline steps.",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e38d6186f8e1ea699e20755517261b833340779b"
      },
      {
        "hash": "8c5589091c35686e32c40e28d2524c63952e8627",
        "shortHash": "8c55890",
        "author": "GreenKod",
        "date": "2026-05-31T19:46:53+03:00",
        "subject": "ci(release): introduce draft-based multi-stage release pipeline",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c5589091c35686e32c40e28d2524c63952e8627"
      },
      {
        "hash": "da9426034b9d34b055d7d66ef95fa4a89f28b903",
        "shortHash": "da94260",
        "author": "GreenKod",
        "date": "2026-05-31T19:32:47+03:00",
        "subject": "Merge branch 'VastSea0:main' into feature/packaging-pipeline",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da9426034b9d34b055d7d66ef95fa4a89f28b903"
      },
      {
        "hash": "226eabcac220a0ed4d529ff22048684023bac273",
        "shortHash": "226eabc",
        "author": "greenkod",
        "date": "2026-05-31T19:29:43+03:00",
        "subject": "feat: add unified packaging pipeline for Flatpak and AppImage",
        "body": "Introduce a unified and automated packaging workflow for Hilal, supporting both Flatpak and AppImage distributions.\n\n- Extend build-linux.sh with dedicated commands for Flatpak and AppImage build/install workflows.\n- Add AppImage automation script (build-appimage.sh) for reproducible portable packaging.\n- Introduce Flatpak manifest (org.gkdevstudio.Hilal.json) to enable sandboxed desktop distribution.\n- Add config.yml for persistent build state tracking (build counter).\n- Add test.sh to validate packaging pipeline and improve build reliability.\n- Improve validation and user feedback across build scripts to reduce silent failures.\n\nThis improves consistency between packaging formats and simplifies release automation.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/226eabcac220a0ed4d529ff22048684023bac273"
      },
      {
        "hash": "bd5045df2458fbdae63334b1722fdff404ea7018",
        "shortHash": "bd5045d",
        "author": "VastSea0",
        "date": "2026-05-31T01:21:56+03:00",
        "subject": "Add gif",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd5045df2458fbdae63334b1722fdff404ea7018"
      },
      {
        "hash": "aada7336a8a8c37165dad73d8c63ede76f24985f",
        "shortHash": "aada733",
        "author": "VastSea0",
        "date": "2026-05-31T00:07:23+03:00",
        "subject": "fix: restore sidebar background to system color on macOS, revert Gemini AI integration",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aada7336a8a8c37165dad73d8c63ede76f24985f"
      },
      {
        "hash": "119f8ac946f801164fe96903d5c6810913536027",
        "shortHash": "119f8ac",
        "author": "VastSea0",
        "date": "2026-05-30T23:42:52+03:00",
        "subject": "fix: deobfuscate host mapping at runtime in autocomplete muxer (Issue #23)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/119f8ac946f801164fe96903d5c6810913536027"
      },
      {
        "hash": "8d24cb58d7d1d1c7a9930df40284f9d5223060ff",
        "shortHash": "8d24cb5",
        "author": "VastSea0",
        "date": "2026-05-30T23:42:46+03:00",
        "subject": "fix: initialize clean new tabs in active workspace container (Issue #26)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8d24cb58d7d1d1c7a9930df40284f9d5223060ff"
      },
      {
        "hash": "6d38816d8dacaf761994fcc1b186448c2a318417",
        "shortHash": "6d38816",
        "author": "VastSea0",
        "date": "2026-05-30T23:42:41+03:00",
        "subject": "fix: prevent search intent leak on unknown bangs (Issue #25)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d38816d8dacaf761994fcc1b186448c2a318417"
      },
      {
        "hash": "09da01a71da6f6f8918c7fa35b51cd336b206c34",
        "shortHash": "09da01a",
        "author": "VastSea0",
        "date": "2026-05-30T23:26:08+03:00",
        "subject": "fix: resolve UI layout issues and insecure content warnings in Hilal UI overrides",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/09da01a71da6f6f8918c7fa35b51cd336b206c34"
      },
      {
        "hash": "2c8265afb03e69d205686d906d05e73b91e0818b",
        "shortHash": "2c8265a",
        "author": "greenkod",
        "date": "2026-05-30T19:26:17+03:00",
        "subject": "refactor: improve script documentation and enhance parameter handling in build-linux.sh",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2c8265afb03e69d205686d906d05e73b91e0818b"
      },
      {
        "hash": "3b121b229c44f161fb20676b10a2efd545fd5a28",
        "shortHash": "3b121b2",
        "author": "greenkod",
        "date": "2026-05-30T17:33:19+03:00",
        "subject": "feat: add no-lag option to build script for optimized CPU usage",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3b121b229c44f161fb20676b10a2efd545fd5a28"
      },
      {
        "hash": "07dc6f22eb7d083221b1b2406df587e2ddbc178f",
        "shortHash": "07dc6f2",
        "author": "greenkod",
        "date": "2026-05-30T16:40:20+03:00",
        "subject": "feat: enable sccache for compiler caching in Linux mozconfigs",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/07dc6f22eb7d083221b1b2406df587e2ddbc178f"
      },
      {
        "hash": "8c0abbe034b94e5d919c6e4408e27419dcda421f",
        "shortHash": "8c0abbe",
        "author": "VastSea0",
        "date": "2026-05-29T17:26:36+03:00",
        "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c0abbe034b94e5d919c6e4408e27419dcda421f"
      },
      {
        "hash": "d47b78522ff521f8a0eb604799191cbbf6255445",
        "shortHash": "d47b785",
        "author": "VastSea0",
        "date": "2026-05-29T17:26:26+03:00",
        "subject": "chore: initialize local git repository and update flathub configuration files",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d47b78522ff521f8a0eb604799191cbbf6255445"
      },
      {
        "hash": "740499b9918dc5ef041e0b4865d2ad4682db4d4d",
        "shortHash": "740499b",
        "author": "VastSea0",
        "date": "2026-05-29T17:26:00+03:00",
        "subject": "chore: project screenshots",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/740499b9918dc5ef041e0b4865d2ad4682db4d4d"
      },
      {
        "hash": "42ee9b330c18e95bd80d7993267e09713dd5730f",
        "shortHash": "42ee9b3",
        "author": "Muhammed Beshir",
        "date": "2026-05-26T13:21:18+03:00",
        "subject": "Enhance Firefox setup script with fast clone option",
        "body": "",
        "category": "perf",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42ee9b330c18e95bd80d7993267e09713dd5730f"
      }
    ],
    "highlights": null,
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.3.0-alpha.1",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.2.0-alpha.5...v0.3.0-alpha.1"
  },
  {
    "tag": "v0.2.0-alpha.5",
    "version": "0.2.0-alpha.5",
    "isDev": false,
    "date": "2026-05-29T12:28:56Z",
    "commitCount": 99,
    "commits": [
      {
        "hash": "10664a717478854d06b768d471bf4137d10ef49a",
        "shortHash": "10664a7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T12:28:56Z",
        "subject": "fix: install taskcluster Python package for Flatpak build",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/10664a717478854d06b768d471bf4137d10ef49a"
      },
      {
        "hash": "7eeb837c93f40f8365c9d4efdc00d14a74e0d1e1",
        "shortHash": "7eeb837",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T12:24:57Z",
        "subject": "fix: add --enable-bootstrap=no-update for Flatpak builds",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7eeb837c93f40f8365c9d4efdc00d14a74e0d1e1"
      },
      {
        "hash": "aa92fb23ece965a2c9636dcceee6594d5eb56f5b",
        "shortHash": "aa92fb2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T12:20:37Z",
        "subject": "fix: chain Flatpak build commands to persist BUILD_DIR env",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aa92fb23ece965a2c9636dcceee6594d5eb56f5b"
      },
      {
        "hash": "aca673dec4097c6f817a6a5e4962b9c364529c69",
        "shortHash": "aca673d",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T12:20:16Z",
        "subject": "fix: install cbindgen to writable D:\\hilal-browser/.cargo in Flatpak",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/aca673dec4097c6f817a6a5e4962b9c364529c69"
      },
      {
        "hash": "95b9d739f7b5c1554e12b011e47ddb1bb384f28f",
        "shortHash": "95b9d73",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T12:18:43Z",
        "subject": "fix: add cbindgen and network access for Flatpak build",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/95b9d739f7b5c1554e12b011e47ddb1bb384f28f"
      },
      {
        "hash": "0ff478870ba9a3a9480d8e321183ed48afe4ed96",
        "shortHash": "0ff4788",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T11:55:19Z",
        "subject": "fix: correct YAML indentation and tag commit in Flatpak manifest",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0ff478870ba9a3a9480d8e321183ed48afe4ed96"
      },
      {
        "hash": "b497cad592030a25ee4a659d008f4b794b970b75",
        "shortHash": "b497cad",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T11:50:31Z",
        "subject": "chore: update Flatpak manifest to v0.2.0-alpha.5 tag and Firefox commit",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b497cad592030a25ee4a659d008f4b794b970b75"
      },
      {
        "hash": "5cd04b8a3a0ecfec057e4e2327e3421b2a921a5c",
        "shortHash": "5cd04b8",
        "author": "VastSea0",
        "date": "2026-05-29T04:37:30+03:00",
        "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5cd04b8a3a0ecfec057e4e2327e3421b2a921a5c"
      },
      {
        "hash": "13cf4b2ff009cc5fdc73821816b862161d5dc77a",
        "shortHash": "13cf4b2",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-29T01:23:38Z",
        "subject": "chore: bump version to v0.2.0-alpha.5 and update changelog",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13cf4b2ff009cc5fdc73821816b862161d5dc77a"
      },
      {
        "hash": "877e7793ccf08113d6a1b360e5756cf1c6f70a7a",
        "shortHash": "877e779",
        "author": "VastSea0",
        "date": "2026-05-29T03:30:21+03:00",
        "subject": "feat: harden privacy features, implement workspace host obfuscation, improve sidebar UI initialization, and add automated MAR signing for release builds.",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/877e7793ccf08113d6a1b360e5756cf1c6f70a7a"
      },
      {
        "hash": "29d66380e90a6ed0f25fe001a9633936896c44e6",
        "shortHash": "29d6638",
        "author": "VastSea0",
        "date": "2026-05-29T03:17:56+03:00",
        "subject": "feat: customize Help and Feedback dialog links and preferences for Hilal Browser",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29d66380e90a6ed0f25fe001a9633936896c44e6"
      },
      {
        "hash": "42e5d50c72074d579f3cae93a2c13ee6b8a299bc",
        "shortHash": "42e5d50",
        "author": "VastSea0",
        "date": "2026-05-29T03:11:08+03:00",
        "subject": "feat: update About Dialog links to point to Hilal project resources",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42e5d50c72074d579f3cae93a2c13ee6b8a299bc"
      },
      {
        "hash": "0a1c3b494bece136b0ef7989d64160522a4cbf8e",
        "shortHash": "0a1c3b4",
        "author": "VastSea0",
        "date": "2026-05-29T03:06:47+03:00",
        "subject": "docs: update production signing documentation with detailed NSS setup, key rotation, and CI secret integration procedures",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0a1c3b494bece136b0ef7989d64160522a4cbf8e"
      },
      {
        "hash": "933966afe37f4159b3eaa8937d5ce3d9f1f7aa13",
        "shortHash": "933966a",
        "author": "VastSea0",
        "date": "2026-05-29T03:05:35+03:00",
        "subject": "feat: implement secure update signature verification for Hilal channels and allow unsigned MARs for development",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/933966afe37f4159b3eaa8937d5ce3d9f1f7aa13"
      },
      {
        "hash": "797fa99edbfaf2333f95dd826a378373cf695abe",
        "shortHash": "797fa99",
        "author": "VastSea0",
        "date": "2026-05-29T00:48:27+03:00",
        "subject": "Add macOS code signing, notarization, and CI integration",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/797fa99edbfaf2333f95dd826a378373cf695abe"
      },
      {
        "hash": "214bfd51f53d6163ba6dfef071c1c561f1ead64e",
        "shortHash": "214bfd5",
        "author": "VastSea0",
        "date": "2026-05-29T00:38:15+03:00",
        "subject": "feat: implement sidebar footer and custom shortcut preferences for Hilal Browser",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/214bfd51f53d6163ba6dfef071c1c561f1ead64e"
      },
      {
        "hash": "3df0d4c692d521f2fdf4470b14d6626489c3f3fb",
        "shortHash": "3df0d4c",
        "author": "VastSea0",
        "date": "2026-05-29T00:27:56+03:00",
        "subject": "ci: align verify-patches workflow with README badge and PR template",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3df0d4c692d521f2fdf4470b14d6626489c3f3fb"
      },
      {
        "hash": "37855f0c8c47b35c7e38fff6454df62393fd97aa",
        "shortHash": "37855f0",
        "author": "VastSea0",
        "date": "2026-05-29T00:19:58+03:00",
        "subject": "feat: integrate external Firefox UI fixes with management scripts and CSS overrides",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/37855f0c8c47b35c7e38fff6454df62393fd97aa"
      },
      {
        "hash": "d68db2f12187d4598897f494b86e692ce837d5ba",
        "shortHash": "d68db2f",
        "author": "VastSea0",
        "date": "2026-05-29T00:06:49+03:00",
        "subject": "ci: add workflow to verify patch application against Firefox source tree",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d68db2f12187d4598897f494b86e692ce837d5ba"
      },
      {
        "hash": "06fb55e5f08f10874d592768f3731a7a6d824c5f",
        "shortHash": "06fb55e",
        "author": "VastSea0",
        "date": "2026-05-28T23:41:58+03:00",
        "subject": "refactor: optimize workspace initial page handling and add compact mode support for sidebar footer items",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/06fb55e5f08f10874d592768f3731a7a6d824c5f"
      },
      {
        "hash": "8c2601ab2e621df939cb218c1986b36467cdb437",
        "shortHash": "8c2601a",
        "author": "VastSea0",
        "date": "2026-05-28T22:48:51+03:00",
        "subject": "style: refine vertical pinned tabs to 3x3 perfect-square grid layout with 22px icons",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c2601ab2e621df939cb218c1986b36467cdb437"
      },
      {
        "hash": "f89fc007d00765065e6588aa12280eddc34df065",
        "shortHash": "f89fc00",
        "author": "VastSea0",
        "date": "2026-05-28T22:10:35+03:00",
        "subject": "refactor: improve sanitization, robust state handling, and add interactive confirmation for force-apply scripts",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f89fc007d00765065e6588aa12280eddc34df065"
      },
      {
        "hash": "42bf2cadd3e769667d6c7d8a34876aedd9bfad17",
        "shortHash": "42bf2ca",
        "author": "VastSea0",
        "date": "2026-05-28T21:35:00+03:00",
        "subject": "refactor: improve workspace tab state synchronization by updating or appending entries instead of overwriting them",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42bf2cadd3e769667d6c7d8a34876aedd9bfad17"
      },
      {
        "hash": "d847f038cef988bf04b018b206162baba4a3f977",
        "shortHash": "d847f03",
        "author": "VastSea0",
        "date": "2026-05-28T21:16:47+03:00",
        "subject": "style: refine compact sidebar tab sizing, spacing, and border-radius metrics",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d847f038cef988bf04b018b206162baba4a3f977"
      },
      {
        "hash": "39df002fe3b57bac3c692c0bde440dfb8e9401a9",
        "shortHash": "39df002",
        "author": "VastSea0",
        "date": "2026-05-28T21:09:54+03:00",
        "subject": "refactor: update container retargeting to support URI context and adjust sidebar tab aspect ratio and constraints",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/39df002fe3b57bac3c692c0bde440dfb8e9401a9"
      },
      {
        "hash": "6b330748d65f595d993d9ab220154af8cdb08dc8",
        "shortHash": "6b33074",
        "author": "VastSea0",
        "date": "2026-05-28T20:59:10+03:00",
        "subject": "style: update compact sidebar pinned tabs grid layout and sizing for improved visibility",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6b330748d65f595d993d9ab220154af8cdb08dc8"
      },
      {
        "hash": "607dc72be03e5ce04d207a82e45e65e2e13b0d69",
        "shortHash": "607dc72",
        "author": "VastSea0",
        "date": "2026-05-28T20:54:49+03:00",
        "subject": "refactor: update vertical pinned tab grid layout and reset default UI preference settings",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/607dc72be03e5ce04d207a82e45e65e2e13b0d69"
      },
      {
        "hash": "bc0fb5091cc01b0311bcaf86897adbb2b4d2dac2",
        "shortHash": "bc0fb50",
        "author": "VastSea0",
        "date": "2026-05-28T20:47:29+03:00",
        "subject": "style: overhaul vertical sidebar UI with improved tab styling, grid-based pinned tabs, and refined session state handling for real URL loading",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bc0fb5091cc01b0311bcaf86897adbb2b4d2dac2"
      },
      {
        "hash": "8c538ed816defd5af76067f0a52f249f687c2c64",
        "shortHash": "8c538ed",
        "author": "VastSea0",
        "date": "2026-05-28T17:06:22+03:00",
        "subject": "style: override vertical tab styles to match hilal premium theme",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8c538ed816defd5af76067f0a52f249f687c2c64"
      },
      {
        "hash": "a2a33a515a2930c57864fca6a93f4ac3f275ca61",
        "shortHash": "a2a33a5",
        "author": "VastSea0",
        "date": "2026-05-28T16:54:44+03:00",
        "subject": "refactor: integrate native slotted tabstrip inside workspaces sidebar panel",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a2a33a515a2930c57864fca6a93f4ac3f275ca61"
      },
      {
        "hash": "e40862a7dcbff849dd6a36565db6ba2d9feb51c2",
        "shortHash": "e40862a",
        "author": "VastSea0",
        "date": "2026-05-28T16:41:19+03:00",
        "subject": "fix: enforce CSS visibility and transform properties for compact mode toolbar transitions",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e40862a7dcbff849dd6a36565db6ba2d9feb51c2"
      },
      {
        "hash": "655104250072defa0d5a4b36aefb5c2f53c40e6e",
        "shortHash": "6551042",
        "author": "VastSea0",
        "date": "2026-05-28T15:56:35+03:00",
        "subject": "feat: add preference to auto-hide top toolbar in compact mode with glassmorphic hover reveal animation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/655104250072defa0d5a4b36aefb5c2f53c40e6e"
      },
      {
        "hash": "77f7c17c4ac8bfd4b957a21828904fe01419ba1d",
        "shortHash": "77f7c17",
        "author": "VastSea0",
        "date": "2026-05-28T15:47:34+03:00",
        "subject": "refactor: update compact mode hover zone height and refine sidebar overlay transform logic",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/77f7c17c4ac8bfd4b957a21828904fe01419ba1d"
      },
      {
        "hash": "601a659c843093ca25c215ac7a47943429736223",
        "shortHash": "601a659",
        "author": "VastSea0",
        "date": "2026-05-28T15:38:02+03:00",
        "subject": "feat: add compact mode preference to control sidebar and toolbox visibility behavior",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/601a659c843093ca25c215ac7a47943429736223"
      },
      {
        "hash": "b2373c1005de743e04a478ee1c1216c84eb31a47",
        "shortHash": "b2373c1",
        "author": "VastSea0",
        "date": "2026-05-28T03:54:16+03:00",
        "subject": "fix(sidebar): resolve compact mode button opening history panel",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b2373c1005de743e04a478ee1c1216c84eb31a47"
      },
      {
        "hash": "1db3f4ce0ef862fb4451985ea3713807d4f6bf2b",
        "shortHash": "1db3f4c",
        "author": "VastSea0",
        "date": "2026-05-28T03:46:10+03:00",
        "subject": "feat: implement compact sidebar mode with auto-hide functionality and support for workspaces",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1db3f4ce0ef862fb4451985ea3713807d4f6bf2b"
      },
      {
        "hash": "2e2ea0038ca70422c62f3025af39f69f4658830a",
        "shortHash": "2e2ea00",
        "author": "VastSea0",
        "date": "2026-05-28T03:27:39+03:00",
        "subject": "feat: implement compact hover-triggered sidebar with floating overlay support for left and right positions",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e2ea0038ca70422c62f3025af39f69f4658830a"
      },
      {
        "hash": "2107481c84670f4403066389d06521bc97e8c163",
        "shortHash": "2107481",
        "author": "VastSea0",
        "date": "2026-05-28T03:27:30+03:00",
        "subject": "feat: integrate Hilal browser configuration, workspace bookmarks, and UI customization preferences",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2107481c84670f4403066389d06521bc97e8c163"
      },
      {
        "hash": "13ddfa7e9c7aca1ac44aa995f3c5f6aeacb80333",
        "shortHash": "13ddfa7",
        "author": "VastSea0",
        "date": "2026-05-28T03:14:10+03:00",
        "subject": "Refine sidebar hover behavior: adjust hover zone dimensions and delay timings",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/13ddfa7e9c7aca1ac44aa995f3c5f6aeacb80333"
      },
      {
        "hash": "dfb8bb5ff56daf8d31f8c7c3144ad22e447c1a28",
        "shortHash": "dfb8bb5",
        "author": "VastSea0",
        "date": "2026-05-28T02:50:44+03:00",
        "subject": "Implement hover-triggered sidebar visibility for Hilal compact mode",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dfb8bb5ff56daf8d31f8c7c3144ad22e447c1a28"
      },
      {
        "hash": "cd6b4855169e5a472d2454461dbd352948c4a803",
        "shortHash": "cd6b485",
        "author": "VastSea0",
        "date": "2026-05-28T02:11:06+03:00",
        "subject": "Add language selection feature: enable dynamic UI localization and prompt for restart",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cd6b4855169e5a472d2454461dbd352948c4a803"
      },
      {
        "hash": "a89295498d0761251d649e0dfea873425941c576",
        "shortHash": "a892954",
        "author": "VastSea0",
        "date": "2026-05-28T00:51:03+03:00",
        "subject": "Enhance Hilal compact mode: improve sidebar visibility and hover behavior",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a89295498d0761251d649e0dfea873425941c576"
      },
      {
        "hash": "559d54e64c3c7a1b8cd09aa6ab0407748828cd9d",
        "shortHash": "559d54e",
        "author": "VastSea0",
        "date": "2026-05-28T00:17:43+03:00",
        "subject": "Add Hilal compact mode: toolbar button hides sidebar, hover to reveal",
        "body": "The toolbar sidebar button now toggles compact mode (hilal.compact.enabled\npref). In compact mode the sidebar slides off-screen and web content\nexpands to full width. Hovering near the left edge slides the sidebar\nback in as a floating overlay, matching Zen Browser compact mode UX.\n\n- Add HilalCompactMode controller to browser-sidebar.js: manages the\n  hilal-compact-mode attribute on <html>, syncs toolbar button checked\n  state, and persists via pref observer.\n- Call HilalCompactMode.init() at end of SidebarController.init().\n- CustomizableWidgets: sidebar-button onCommand now calls\n  HilalCompactMode.toggle() instead of SidebarController internals.\n- browser-sets.js: toggleSidebarKb shortcut calls HilalCompactMode.toggle().\n- sidebar.css: compact mode CSS - fixed position sidebar slides off-screen,\n  hover reveals it with opacity + transform transition and drop shadow.\n  Splitter hidden, tabbox gets full width.\n- firefox.js: add hilal.compact.enabled default pref (false).",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/559d54e64c3c7a1b8cd09aa6ab0407748828cd9d"
      },
      {
        "hash": "a243ed466a304d5be25ec030844d83cc18eb33b1",
        "shortHash": "a243ed4",
        "author": "VastSea0",
        "date": "2026-05-28T00:02:35+03:00",
        "subject": "Fix toolbar sidebar button and keyboard shortcut for Hilal sidebar",
        "body": "When sidebar.revamp is false but hilal.workspaces.enabled or\nsidebar.verticalTabs is true, SidebarState launcherVisible and\nlauncherExpanded setters were bailing out early, leaving the toolbar\nbutton and keyboard shortcut inoperative.\n\nAdd hilalWorkspacesEnabled lazy pref getter to SidebarState.sys.mjs.\nAdd #hilalEnabled getter; broaden early-return guards to only bail\nwhen neither revampEnabled nor hilalEnabled is true.\n\nExtend browser-sidebar.js init block condition to also fire when\nhilalEnabled is true so sidebar-main is imported and initializeState\nis called. Extend updateToolbarButton to use revamp UI branch for\nHilal so the button shows correct labels and expanded state.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a243ed466a304d5be25ec030844d83cc18eb33b1"
      },
      {
        "hash": "bb93580ce43505b712d8f1f060f4a1d31ebe8c30",
        "shortHash": "bb93580",
        "author": "VastSea0",
        "date": "2026-05-27T23:51:22+03:00",
        "subject": "Update sidebar layout redesign patch to make toolbar button and shortcut compatible with redesigned sidebar",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb93580ce43505b712d8f1f060f4a1d31ebe8c30"
      },
      {
        "hash": "565b925cab0dd00cbd337fae100c1d9b328b1fcd",
        "shortHash": "565b925",
        "author": "VastSea0",
        "date": "2026-05-27T23:47:32+03:00",
        "subject": "Update sidebar layout redesign patch to adaptively hide workspaces switcher when disabled",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/565b925cab0dd00cbd337fae100c1d9b328b1fcd"
      },
      {
        "hash": "4a068bfc938e704c4928de8fe31b18114ad514a9",
        "shortHash": "4a068bf",
        "author": "VastSea0",
        "date": "2026-05-27T23:32:49+03:00",
        "subject": "fix workspace pinned and group tab visibility in new sidebar",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4a068bfc938e704c4928de8fe31b18114ad514a9"
      },
      {
        "hash": "b20f88a27816df19421f9e645cb2944d7072179c",
        "shortHash": "b20f88a",
        "author": "VastSea0",
        "date": "2026-05-27T17:20:23+03:00",
        "subject": "Refactor workspace retargeting logic: remove redundant scheduling in tab open handler and improve handling for transient initial pages.",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b20f88a27816df19421f9e645cb2944d7072179c"
      },
      {
        "hash": "c07f763694e88dcee247b1494727532cc1314d04",
        "shortHash": "c07f763",
        "author": "VastSea0",
        "date": "2026-05-27T16:44:44+03:00",
        "subject": "Fix new tab button icon: remove data-l10n-id, use formatValueSync for title/aria-label",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c07f763694e88dcee247b1494727532cc1314d04"
      },
      {
        "hash": "0b29b2d04e4d333d117a0362dfc1def2ba5f67e1",
        "shortHash": "0b29b2d",
        "author": "VastSea0",
        "date": "2026-05-27T16:35:20+03:00",
        "subject": "Fix sidebar header new tab icon, remove PINLENEN heading, increase pinned favicon to 36px",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0b29b2d04e4d333d117a0362dfc1def2ba5f67e1"
      },
      {
        "hash": "17d52097c69e907f4ce0e6e97b7dc0059431b868",
        "shortHash": "17d5209",
        "author": "VastSea0",
        "date": "2026-05-27T16:27:14+03:00",
        "subject": "feat: add sidebar configuration preferences and UI logic for Hilal workspaces and custom theme settings",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/17d52097c69e907f4ce0e6e97b7dc0059431b868"
      },
      {
        "hash": "91fc2a58a2ccdd03760b907825e8656f8bd47e3c",
        "shortHash": "91fc2a5",
        "author": "VastSea0",
        "date": "2026-05-27T15:52:17+03:00",
        "subject": "merge",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/91fc2a58a2ccdd03760b907825e8656f8bd47e3c"
      },
      {
        "hash": "793000c614489372756a0c3b51ae910b73d69449",
        "shortHash": "793000c",
        "author": "VastSea0",
        "date": "2026-05-27T15:32:54+03:00",
        "subject": "Implement robust dynamic built-in localization model",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/793000c614489372756a0c3b51ae910b73d69449"
      },
      {
        "hash": "8fdf433234f46c815097ca48ab371d87e86829ca",
        "shortHash": "8fdf433",
        "author": "VastSea0",
        "date": "2026-05-27T15:32:54+03:00",
        "subject": "Implement robust dynamic built-in localization model",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8fdf433234f46c815097ca48ab371d87e86829ca"
      },
      {
        "hash": "e57e748924fcb80ac82fbdae8036f867dd8fac6f",
        "shortHash": "e57e748",
        "author": "VastSea0",
        "date": "2026-05-27T14:58:08+03:00",
        "subject": "docs: update localization documentation with user language selection preference details",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e57e748924fcb80ac82fbdae8036f867dd8fac6f"
      },
      {
        "hash": "7aa61e33ab6e3cd74045c058c1180d061e6da5f7",
        "shortHash": "7aa61e3",
        "author": "VastSea0",
        "date": "2026-05-27T14:57:28+03:00",
        "subject": "feat: add UI for dynamic language selection and application restart in Hilal preferences",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7aa61e33ab6e3cd74045c058c1180d061e6da5f7"
      },
      {
        "hash": "d53b7e98504c1ffc8ed8b615d84e848e562e4ccf",
        "shortHash": "d53b7e9",
        "author": "VastSea0",
        "date": "2026-05-27T14:55:19+03:00",
        "subject": "feat: implement language selection interface and update main preferences logic",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d53b7e98504c1ffc8ed8b615d84e848e562e4ccf"
      },
      {
        "hash": "59579138f5ef9577356ef290829020c36e87418b",
        "shortHash": "5957913",
        "author": "VastSea0",
        "date": "2026-05-27T14:24:28+03:00",
        "subject": "refactor: overhaul langpack patching script to support automated branding and localization overlays for all bundled languages",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/59579138f5ef9577356ef290829020c36e87418b"
      },
      {
        "hash": "288f93355e1ac0480f0b405376bf9d2a7bf36b08",
        "shortHash": "288f933",
        "author": "VastSea0",
        "date": "2026-05-27T14:24:22+03:00",
        "subject": "refactor: implement generalized langpack patching script to support arbitrary localizations and branding overlays",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/288f93355e1ac0480f0b405376bf9d2a7bf36b08"
      },
      {
        "hash": "132a706c5fd6f4087ed31caff76721d464a8a660",
        "shortHash": "132a706",
        "author": "VastSea0",
        "date": "2026-05-27T14:24:17+03:00",
        "subject": "feat: enable multi-locale support and system locale default for Hilal browser",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/132a706c5fd6f4087ed31caff76721d464a8a660"
      },
      {
        "hash": "2fbf98afdc1e7de7a41282cdeb40b41fb1df4a6c",
        "shortHash": "2fbf98a",
        "author": "VastSea0",
        "date": "2026-05-27T03:49:55+03:00",
        "subject": "feat: enable sccache for compiler caching in macOS mozconfig",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2fbf98afdc1e7de7a41282cdeb40b41fb1df4a6c"
      },
      {
        "hash": "973f7ec3f39403771be7eb7cc0b96ca6ac1f8784",
        "shortHash": "973f7ec",
        "author": "VastSea0",
        "date": "2026-05-27T03:49:43+03:00",
        "subject": "chore: enable sccache in macos build config and update turkish language pack",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/973f7ec3f39403771be7eb7cc0b96ca6ac1f8784"
      },
      {
        "hash": "d0a628980a9faab26f7c03047c29598af81449b8",
        "shortHash": "d0a6289",
        "author": "VastSea0",
        "date": "2026-05-27T03:40:39+03:00",
        "subject": "feat: add automated Turkish language pack patching to build script",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d0a628980a9faab26f7c03047c29598af81449b8"
      },
      {
        "hash": "761bdf497b4bc2244800a3f64ad036931526601c",
        "shortHash": "761bdf4",
        "author": "VastSea0",
        "date": "2026-05-27T03:40:35+03:00",
        "subject": "feat: implement patch-langpack script to inject custom strings into Turkish locale and update apply.sh to execute it",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/761bdf497b4bc2244800a3f64ad036931526601c"
      },
      {
        "hash": "3f3949a7d00ffa62f36d5d54d5f9c06c1dd146a9",
        "shortHash": "3f3949a",
        "author": "VastSea0",
        "date": "2026-05-27T03:40:29+03:00",
        "subject": "feat: add automated Turkish language pack patching for Hilal sidebar strings",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3f3949a7d00ffa62f36d5d54d5f9c06c1dd146a9"
      },
      {
        "hash": "0c70a412d40e6f2172736834ed804d54bcc1cf44",
        "shortHash": "0c70a41",
        "author": "VastSea0",
        "date": "2026-05-27T03:40:25+03:00",
        "subject": "feat: add Turkish localization support for Hilal welcome screen and sidebar via automated language pack patching",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0c70a412d40e6f2172736834ed804d54bcc1cf44"
      },
      {
        "hash": "c84ac2f569ba9007057db14b56e9b9df28582908",
        "shortHash": "c84ac2f",
        "author": "VastSea0",
        "date": "2026-05-27T03:40:17+03:00",
        "subject": "feat: add Turkish language support for browser preferences, welcome screen, and sidebar via automated patching script",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c84ac2f569ba9007057db14b56e9b9df28582908"
      },
      {
        "hash": "5291221ff26d5c3a0c39e3f9bbcf011aa8e0c217",
        "shortHash": "5291221",
        "author": "VastSea0",
        "date": "2026-05-27T03:38:20+03:00",
        "subject": "chore: update Turkish language pack extension to latest version",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5291221ff26d5c3a0c39e3f9bbcf011aa8e0c217"
      },
      {
        "hash": "c46876b7880e453acc437898628d92bc0b08a13d",
        "shortHash": "c46876b",
        "author": "VastSea0",
        "date": "2026-05-27T03:30:27+03:00",
        "subject": "refactor: improve formatting and readablity of workspace preference fetching in UrlbarMuxerStandard",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c46876b7880e453acc437898628d92bc0b08a13d"
      },
      {
        "hash": "29731585768d0ad0c0826a0acfc878fa7c89584a",
        "shortHash": "2973158",
        "author": "VastSea0",
        "date": "2026-05-27T03:29:27+03:00",
        "subject": "fix: update line offset in workspace context isolation patch for UrlbarMuxerStandard.sys.mjs",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/29731585768d0ad0c0826a0acfc878fa7c89584a"
      },
      {
        "hash": "3565552d0aeed7c4eaba2e685b02ead26062205c",
        "shortHash": "3565552",
        "author": "VastSea0",
        "date": "2026-05-27T03:29:18+03:00",
        "subject": "chore: update workspace isolation and sidebar layout patch files",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3565552d0aeed7c4eaba2e685b02ead26062205c"
      },
      {
        "hash": "9408102d4881288ade2f484598bc4f3257f2cb23",
        "shortHash": "9408102",
        "author": "VastSea0",
        "date": "2026-05-27T03:16:25+03:00",
        "subject": "fix: validate URI schemes for HilalBangs and sidebar navigation, and optimize workspace state caching",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9408102d4881288ade2f484598bc4f3257f2cb23"
      },
      {
        "hash": "98a80e657231d14799f5439bf95dbb8fb2bcbe64",
        "shortHash": "98a80e6",
        "author": "VastSea0",
        "date": "2026-05-27T03:05:23+03:00",
        "subject": "feat: add dedicated releases archive page with navigation state",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/98a80e657231d14799f5439bf95dbb8fb2bcbe64"
      },
      {
        "hash": "c2969807704f4260112767301bbbe895d9a7e254",
        "shortHash": "c296980",
        "author": "VastSea0",
        "date": "2026-05-27T03:00:25+03:00",
        "subject": "refactor: simplify App component by removing static FAQ data and cleaning up UI strings and logic",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c2969807704f4260112767301bbbe895d9a7e254"
      },
      {
        "hash": "6f55eabceffe0be19d816509276284a1deef5a80",
        "shortHash": "6f55eab",
        "author": "VastSea0",
        "date": "2026-05-27T02:57:47+03:00",
        "subject": "feat: add privacy initialization and custom bang preference flags",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6f55eabceffe0be19d816509276284a1deef5a80"
      },
      {
        "hash": "9b5e6463876fc91023569a0efb5d4a31dc9ddd70",
        "shortHash": "9b5e646",
        "author": "VastSea0",
        "date": "2026-05-27T02:57:43+03:00",
        "subject": "feat: add hilal privacy initialization and bang customization prefs while updating extension scan scopes",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9b5e6463876fc91023569a0efb5d4a31dc9ddd70"
      },
      {
        "hash": "40e064cc24318764280aa434cd44831c242d223d",
        "shortHash": "40e064c",
        "author": "VastSea0",
        "date": "2026-05-27T02:57:39+03:00",
        "subject": "refactor: update browser patches to remove redundant URL loading logic and initialize new Hilal privacy and bang configuration preferences",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/40e064cc24318764280aa434cd44831c242d223d"
      },
      {
        "hash": "40184ec7038c89d6b076a12e4629d3b5d31325b7",
        "shortHash": "40184ec",
        "author": "VastSea0",
        "date": "2026-05-27T02:57:34+03:00",
        "subject": "refactor: update browser preferences, configure opaque backdrop fallback, and add initialization flags for Hilal features",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/40184ec7038c89d6b076a12e4629d3b5d31325b7"
      },
      {
        "hash": "0d796372ac3140eb81ffbee93307776a24efdca7",
        "shortHash": "0d79637",
        "author": "VastSea0",
        "date": "2026-05-27T02:57:30+03:00",
        "subject": "feat: implement privacy initialization, refine workspace state handling, and update browser configuration patches",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0d796372ac3140eb81ffbee93307776a24efdca7"
      },
      {
        "hash": "c282ff1635f80eb95b4455c98693fd096ce3ef1c",
        "shortHash": "c282ff1",
        "author": "VastSea0",
        "date": "2026-05-27T02:56:57+03:00",
        "subject": "refactor: implement one-time privacy initialization, improve workspace state management, add transparency fallback conditions, and refine type imports in App.tsx",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c282ff1635f80eb95b4455c98693fd096ce3ef1c"
      },
      {
        "hash": "0a0985671ab92b21e06bc92e75a18f079763e623",
        "shortHash": "0a09856",
        "author": "VastSea0",
        "date": "2026-05-27T02:40:53+03:00",
        "subject": "fix: correct line number in uBlock Origin patch for consistency",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0a0985671ab92b21e06bc92e75a18f079763e623"
      },
      {
        "hash": "eb543f6ce8ccdc83497e13081966cd9f5e799c6e",
        "shortHash": "eb543f6",
        "author": "VastSea0",
        "date": "2026-05-27T02:40:15+03:00",
        "subject": "fix: remove unnecessary whitespace in workspace context isolation logic",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/eb543f6ce8ccdc83497e13081966cd9f5e799c6e"
      },
      {
        "hash": "3fdc15bce24c0365dcc85c92a3cf4e058bcf32e3",
        "shortHash": "3fdc15b",
        "author": "VastSea0",
        "date": "2026-05-27T02:40:09+03:00",
        "subject": "feat: redesign sidebar layout for improved workspace management",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3fdc15bce24c0365dcc85c92a3cf4e058bcf32e3"
      },
      {
        "hash": "4d1862610c193e689f034d0792e6e7dd3467a4bd",
        "shortHash": "4d18626",
        "author": "VastSea0",
        "date": "2026-05-27T02:40:03+03:00",
        "subject": "feat: add custom bang preferences UI to Hilal Browser",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4d1862610c193e689f034d0792e6e7dd3467a4bd"
      },
      {
        "hash": "c67f3986500d07f3ec3b7fcce39f271f5b4a0a50",
        "shortHash": "c67f398",
        "author": "VastSea0",
        "date": "2026-05-27T02:39:58+03:00",
        "subject": "fix: remove unnecessary newline in uBlock Origin patch",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c67f3986500d07f3ec3b7fcce39f271f5b4a0a50"
      },
      {
        "hash": "a60c4e94bffa206f4b77bdf882cc8f4f67e71df2",
        "shortHash": "a60c4e9",
        "author": "VastSea0",
        "date": "2026-05-27T02:39:52+03:00",
        "subject": "feat: integrate Firefox-UI-Fix with dynamic settings UI",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a60c4e94bffa206f4b77bdf882cc8f4f67e71df2"
      },
      {
        "hash": "2a62a003f2ca486eca2aa5c01d9ada7c9a1ef924",
        "shortHash": "2a62a00",
        "author": "VastSea0",
        "date": "2026-05-27T02:39:46+03:00",
        "subject": "fix: update user-facing version to 0.2.0-alpha.4",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2a62a003f2ca486eca2aa5c01d9ada7c9a1ef924"
      },
      {
        "hash": "0b1d20ff7a071311d35ce9ecb380bc94458f4c09",
        "shortHash": "0b1d20f",
        "author": "VastSea0",
        "date": "2026-05-27T02:39:39+03:00",
        "subject": "feat: add dedicated Hilal settings category to preferences",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0b1d20ff7a071311d35ce9ecb380bc94458f4c09"
      },
      {
        "hash": "35d53d7b7f87d0a4d129eefbd9fa18c9c8964d2a",
        "shortHash": "35d53d7",
        "author": "VastSea0",
        "date": "2026-05-27T02:39:32+03:00",
        "subject": "fix: implement native blurred macOS chrome surfaces for Hilal Browser",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/35d53d7b7f87d0a4d129eefbd9fa18c9c8964d2a"
      },
      {
        "hash": "e1bd817fe93da17b243d909a683b6c0617f17fbe",
        "shortHash": "e1bd817",
        "author": "VastSea0",
        "date": "2026-05-27T02:29:56+03:00",
        "subject": "patches: split combined patch back into focused per-feature patches",
        "body": "Drop 0000-hilal-combined.patch (which included ~551 unrelated\nthird_party/rust Cargo.toml.orig entries) and restore the 18\nindividual focused patches from the pre-merge local branch.\n\nAlso restores the series file with proper ordering and comments.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e1bd817fe93da17b243d909a683b6c0617f17fbe"
      },
      {
        "hash": "abc8b432fb43e4f43a59b4a1224ca54835b1bb97",
        "shortHash": "abc8b43",
        "author": "VastSea0",
        "date": "2026-05-27T02:20:36+03:00",
        "subject": "Merge branch 'main' of https://github.com/VastSea0/hilal-browser",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/abc8b432fb43e4f43a59b4a1224ca54835b1bb97"
      },
      {
        "hash": "65b98019115bea96e139a890b5ba71d9aeb52b09",
        "shortHash": "65b9801",
        "author": "VastSea0",
        "date": "2026-05-27T02:15:33+03:00",
        "subject": "fix: stop auto-creating workspace bookmark folders",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/65b98019115bea96e139a890b5ba71d9aeb52b09"
      },
      {
        "hash": "32a5cce9298c7bed99cc39a5fbbfaa8523718b7a",
        "shortHash": "32a5cce",
        "author": "VastSea0",
        "date": "2026-05-27T02:14:35+03:00",
        "subject": "fix: pin Firefox checkout before applying patches",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/32a5cce9298c7bed99cc39a5fbbfaa8523718b7a"
      },
      {
        "hash": "b8b799f9b06dceeace80d44a0935a526827fd2be",
        "shortHash": "b8b799f",
        "author": "VastSea0",
        "date": "2026-05-27T02:14:32+03:00",
        "subject": "fix: show Firefox base version in About Hilal",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b8b799f9b06dceeace80d44a0935a526827fd2be"
      },
      {
        "hash": "2836a3bff08936fb35cb8bfadbec2506e9eee835",
        "shortHash": "2836a3b",
        "author": "VastSea0",
        "date": "2026-05-27T02:14:29+03:00",
        "subject": "fix: separate Hilal and Firefox update versions",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2836a3bff08936fb35cb8bfadbec2506e9eee835"
      },
      {
        "hash": "23b34d70341500a005c7faa98a27940593026b56",
        "shortHash": "23b34d7",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-26T22:30:13Z",
        "subject": "docs: update changelog with Firefox upstream sync to 153.0a1",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23b34d70341500a005c7faa98a27940593026b56"
      },
      {
        "hash": "b136fd90fa54694c5e6fb65906b2b9c86a7c82da",
        "shortHash": "b136fd9",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-25T23:57:52Z",
        "subject": "fix: regenerate patches from current firefox tree state",
        "body": "Replaces all 18 individual patches with a single combined patch\ngenerated via scripts/refresh.sh (git diff HEAD against upstream).\n\nIncludes all Hilal changes: preferences pane, UI fix integration,\nTurkish locale, privacy levels, bang customization, sidebar redesign,\nand workspace context isolation.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b136fd90fa54694c5e6fb65906b2b9c86a7c82da"
      },
      {
        "hash": "bae24848178dc888461b2bb8d95bdb5609e0c6fc",
        "shortHash": "bae2484",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-26T12:39:42Z",
        "subject": "Merge pull request #16 from VastSea0/codex/flatpak-flathub-prep",
        "body": "flatpak: add Flathub-ready packaging scaffold",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bae24848178dc888461b2bb8d95bdb5609e0c6fc"
      },
      {
        "hash": "4972376c21fc7ad0fe9d684bc768c3862dc599b1",
        "shortHash": "4972376",
        "author": "VastSea0",
        "date": "2026-05-26T15:37:30+03:00",
        "subject": "flatpak: add Flathub-ready packaging scaffold",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4972376c21fc7ad0fe9d684bc768c3862dc599b1"
      }
    ],
    "highlights": {
      "added": [
        "**Compact Mode with Auto-Hide Sidebar**: Added a hover-triggered compact sidebar, floating overlay mode, auto-hide controls, and workspace preference bindings.",
        "**Firefox-UI-Fix Integration**: Added Firefox-UI-Fix CSS, sync scripts, Hilal overrides, and preference toggles.",
        "**Sidebar Layout Redesign**: Changed tab sizing, pinned-tab grid layout, sidebar theme rules, and slotted tabstrip integration.",
        "**Language Selection Support**: Added `0020-hilal-language-selection.patch` for browser language preferences and Turkish language pack integration.",
        "**Update Signature Checks**: Added update signature verification and channel handling for unsigned MARs in development builds.",
        "**Custom About Dialog Links**: Updated the About dialog with Hilal project resource links and custom Help/Feedback dialog link integration.",
        "**Sidebar Footer & Custom Shortcuts**: Added sidebar footer and custom shortcut preferences with favicon support from Firefox's page-icon cache.",
        "**Production Signing Scripts**: Added macOS code signing, notarization scripts with NSS setup, key rotation, and CI secret integration.",
        "**Flatpak Build Support**: Added Flatpak build scripts, manifest, and desktop integration files."
      ],
      "changed": [
        "**Compact Mode Workspace Handling**: Changed initial page handling, sidebar item state, and session state logic for compact mode.",
        "**Privacy & Workspace Handling**: Added container site-data cleanup on deletion, workspace tab group collapsing, and state synchronization changes.",
        "**Patch System Refinements**: Refactored workspace context isolation, bang customization, and localization patches."
      ],
      "fixed": [
        "**Compact Mode Toolbar Transitions**: Enforced CSS visibility and transform properties for compact mode toolbar transitions.",
        "**Sidebar Button Behavior**: Resolved compact mode button opening history panel instead of sidebar toggle.",
        "**First-run Crashes & Layout**: Fixed startup sessionstore crashes and incorrect welcome screen rendering."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.2.0-alpha.5",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.2.0-alpha.4...v0.2.0-alpha.5"
  },
  {
    "tag": "v0.2.0-alpha.4",
    "version": "0.2.0-alpha.4",
    "isDev": false,
    "date": "2026-05-26T01:42:11+03:00",
    "commitCount": 24,
    "commits": [
      {
        "hash": "7c45ab1738e8375f22679bfca2324a1084956317",
        "shortHash": "7c45ab1",
        "author": "VastSea0",
        "date": "2026-05-26T01:42:11+03:00",
        "subject": "release: bump version to 0.2.0-alpha.4 and update changelog",
        "body": "",
        "category": "build",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c45ab1738e8375f22679bfca2324a1084956317"
      },
      {
        "hash": "a67cc2c9453332166eb661f486c9d3df74cfb9fc",
        "shortHash": "a67cc2c",
        "author": "VastSea0",
        "date": "2026-05-26T01:41:37+03:00",
        "subject": "chore: bump user-facing version to 0.2.0-alpha.4",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a67cc2c9453332166eb661f486c9d3df74cfb9fc"
      },
      {
        "hash": "a67d70f41b5cd9a0ba8d2c80eb14360324eae5c1",
        "shortHash": "a67d70f",
        "author": "VastSea0",
        "date": "2026-05-26T01:33:44+03:00",
        "subject": "fix(www): import React namespace in App.tsx to resolve typescript compilation errors",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a67d70f41b5cd9a0ba8d2c80eb14360324eae5c1"
      },
      {
        "hash": "cb82747ceb5f6cc393bcc86f80dbbe224b4bc621",
        "shortHash": "cb82747",
        "author": "VastSea0",
        "date": "2026-05-26T01:33:40+03:00",
        "subject": "fix: adjust patch 0016 to target the correct end of preferences.ftl",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cb82747ceb5f6cc393bcc86f80dbbe224b4bc621"
      },
      {
        "hash": "4dda001fee2b14b66632ecb9fa2a5ec80cd1b534",
        "shortHash": "4dda001",
        "author": "VastSea0",
        "date": "2026-05-26T01:29:46+03:00",
        "subject": "docs: update audit report to version 2.0 with current release readiness assessment",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4dda001fee2b14b66632ecb9fa2a5ec80cd1b534"
      },
      {
        "hash": "465862a36a06ee9a63cbcc481904568206ba5acf",
        "shortHash": "465862a",
        "author": "VastSea0",
        "date": "2026-05-26T01:25:20+03:00",
        "subject": "docs: simplify and update audit report structure for improved clarity and release readiness assessment",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/465862a36a06ee9a63cbcc481904568206ba5acf"
      },
      {
        "hash": "2d08316bd09a726747c63e6f8cea83cc52382abf",
        "shortHash": "2d08316",
        "author": "VastSea0",
        "date": "2026-05-26T00:47:06+03:00",
        "subject": "Add smart bang fallback",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2d08316bd09a726747c63e6f8cea83cc52382abf"
      },
      {
        "hash": "4e3fcf64c4587d5dae35010e67c801775112a73d",
        "shortHash": "4e3fcf6",
        "author": "VastSea0",
        "date": "2026-05-26T00:43:22+03:00",
        "subject": "Add dynamic sidebar shortcut favicons",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4e3fcf64c4587d5dae35010e67c801775112a73d"
      },
      {
        "hash": "7c3f24616d8c0a66e4f78b42e7b0086093955dee",
        "shortHash": "7c3f246",
        "author": "VastSea0",
        "date": "2026-05-26T00:16:59+03:00",
        "subject": "feat: localize all hardcoded strings in preferences panel and welcome screen (#9)",
        "body": "- Replace all hardcoded label= attributes in hilal.inc.xhtml with data-l10n-id\n- Add data-l10n-id to privacy level cards in HilalWelcome.js\n- Add comprehensive FTL strings to preferences.ftl: workspace options,\n  sidebar settings, custom shortcuts form, privacy level radios, UI\n  enhancement checkboxes\n- Add privacy level FTL strings to browser.ftl for the welcome screen\n- Regenerate 0005-hilal-l10n.patch to capture all new Fluent definitions",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c3f24616d8c0a66e4f78b42e7b0086093955dee"
      },
      {
        "hash": "d353ba1dc6ba90e173cc5d709cc45633569ff86d",
        "shortHash": "d353ba1",
        "author": "VastSea0",
        "date": "2026-05-25T23:53:43+03:00",
        "subject": "fix: prevent workspace tab operations while in customization mode (#14)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d353ba1dc6ba90e173cc5d709cc45633569ff86d"
      },
      {
        "hash": "5fddd1c0d807cc05d00a668ca171c49543ccdb56",
        "shortHash": "5fddd1c",
        "author": "VastSea0",
        "date": "2026-05-25T23:47:53+03:00",
        "subject": "feat: add workspace-specific bookmark folders and context-isolated URL filtering (#8)",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5fddd1c0d807cc05d00a668ca171c49543ccdb56"
      },
      {
        "hash": "8e6226257be069a21b990a184a3d4022855a818a",
        "shortHash": "8e62262",
        "author": "VastSea0",
        "date": "2026-05-25T23:15:36+03:00",
        "subject": "fix: use standard .js extension for relative server imports in ESM",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8e6226257be069a21b990a184a3d4022855a818a"
      },
      {
        "hash": "63ad3c98edabf0d7a8b904a0974714378628d902",
        "shortHash": "63ad3c9",
        "author": "VastSea0",
        "date": "2026-05-25T23:10:43+03:00",
        "subject": "fix: resolve Vercel ERR_MODULE_NOT_FOUND error by adding .ts extensions to relative server imports",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/63ad3c98edabf0d7a8b904a0974714378628d902"
      },
      {
        "hash": "1bd151bf94de4f270c67dce3c3a83f39984f9bb9",
        "shortHash": "1bd151b",
        "author": "VastSea0",
        "date": "2026-05-25T22:52:29+03:00",
        "subject": "feat: implement patch checksum validation in build script and reorganize Hilal preferences UI modules",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1bd151bf94de4f270c67dce3c3a83f39984f9bb9"
      },
      {
        "hash": "9848dc55cbc0a2eede8cd1e6b9015b7c5e63ad8c",
        "shortHash": "9848dc5",
        "author": "VastSea0",
        "date": "2026-05-25T20:48:29+03:00",
        "subject": "docs: add split theme preview to README.md and add interactive comparison slider to website",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9848dc55cbc0a2eede8cd1e6b9015b7c5e63ad8c"
      },
      {
        "hash": "8863ee90b599ddac7b50861532f4bbf491a438a0",
        "shortHash": "8863ee9",
        "author": "VastSea0",
        "date": "2026-05-25T20:45:55+03:00",
        "subject": "feat: add new Hilal branding assets for welcome screen preview",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8863ee90b599ddac7b50861532f4bbf491a438a0"
      },
      {
        "hash": "00e29c3edd0dc2c9cdd1833553e2ab6c950c767d",
        "shortHash": "00e29c3",
        "author": "VastSea0",
        "date": "2026-05-25T17:21:19+03:00",
        "subject": "docs: redesign README with badges, core features and centered logo",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/00e29c3edd0dc2c9cdd1833553e2ab6c950c767d"
      },
      {
        "hash": "44064b07a8a4d4fd46ebc910e8b030f223bee8b1",
        "shortHash": "44064b0",
        "author": "VastSea0",
        "date": "2026-05-25T17:03:19+03:00",
        "subject": "feat: update welcome-home-preview screenshot to reflect recent UI changes",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/44064b07a8a4d4fd46ebc910e8b030f223bee8b1"
      },
      {
        "hash": "bce11f1e4115a43a701767eda55128d4a8cc9e13",
        "shortHash": "bce11f1",
        "author": "VastSea0",
        "date": "2026-05-25T15:10:28+03:00",
        "subject": "refactor: remove legacy www-old directory and migrate backend update logic to the main www app",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bce11f1e4115a43a701767eda55128d4a8cc9e13"
      },
      {
        "hash": "1d8abc77038c13751e49c36d51bdf7b7061b81c4",
        "shortHash": "1d8abc7",
        "author": "VastSea0",
        "date": "2026-05-25T14:35:35+03:00",
        "subject": "feat: add GitHub issue templates and pull request template",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/1d8abc77038c13751e49c36d51bdf7b7061b81c4"
      },
      {
        "hash": "f0ee8a49c3a713faefb8f32deab95f6a4ed75e9c",
        "shortHash": "f0ee8a4",
        "author": "VastSea0",
        "date": "2026-05-25T14:27:03+03:00",
        "subject": "feat: use standardized SiDiscord icon from react-icons/si library",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f0ee8a49c3a713faefb8f32deab95f6a4ed75e9c"
      },
      {
        "hash": "42ea8b036767482dc189818cb3ace18069ecf112",
        "shortHash": "42ea8b0",
        "author": "VastSea0",
        "date": "2026-05-25T14:21:54+03:00",
        "subject": "feat: add Discord server link to landing page website",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/42ea8b036767482dc189818cb3ace18069ecf112"
      },
      {
        "hash": "a01b99cd6cbd3af243733e43115a91c070ff25b5",
        "shortHash": "a01b99c",
        "author": "VastSea0",
        "date": "2026-05-25T00:46:01+03:00",
        "subject": "fix: adjust macOS window margins and eliminate stacked paddings",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a01b99cd6cbd3af243733e43115a91c070ff25b5"
      },
      {
        "hash": "3749eb1badabf5526d07818d2e03cdc5afcd3dc4",
        "shortHash": "3749eb1",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-24T21:10:44Z",
        "subject": "feat: add Vercel deployment config for www landing page",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3749eb1badabf5526d07818d2e03cdc5afcd3dc4"
      }
    ],
    "highlights": {
      "added": [
        "**Workspace-Specific Bookmark Folders**: Each workspace now has a dedicated bookmark folder for context-isolated bookmarking, with URL filtering tied to the active workspace.",
        "**Bang Customization UI**: Added a Bangs settings panel in Hilal Preferences for default bangs and custom trigger, search URL, and home URL entries.",
        "**Bang Fallback**: Routed unknown bangs to DuckDuckGo's bang handler (`https://duckduckgo.com/?q=!bang+query`).",
        "**Dynamic Sidebar Shortcut Favicons**: Custom sidebar shortcuts now display favicons fetched from Firefox's `page-icon:` cache instead of performing a live web request, preserving privacy.",
        "**Full Localization of Preferences and Welcome Screen**: All hardcoded label strings in the preferences panel and welcome screen have been replaced with Fluent `data-l10n-id` bindings and new FTL definitions."
      ],
      "changed": [
        "**Firefox Upstream Sync**: Updated the Firefox base to version `153.0a1` (upstream commit `f596fa5fe90d`).",
        "**Patch Apply Checksum Validation**: `scripts/apply.sh` now computes a content hash of the entire patch series and skips re-applying patches if nothing has changed, speeding up incremental builds.",
        "**Hilal Preferences UI Reorganization**: Sidebar, workspace, privacy, and UI fix preference modules have been refactored into separate, focused blocks within `hilal.inc.xhtml`."
      ],
      "fixed": [
        "**Workspace Tab Operations in Customization Mode**: Prevented workspace tab move/retarget operations from running while the browser is in sidebar customization mode, which could corrupt tab state.",
        "**Patch Apply Conflicts**: Fixed a line-offset conflict in `0016-hilal-bang-customization.patch` caused by duplicate Fluent string definitions already introduced by `0005-hilal-l10n.patch`.",
        "**Website TypeScript Compilation**: Fixed a `Cannot find namespace 'React'` TypeScript compiler error in `www/src/App.tsx` by adding the React namespace import.",
        "**macOS Window Margins**: Adjusted macOS window margins and eliminated stacked paddings that were causing visual misalignment."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.2.0-alpha.4",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.2.0-alpha.3...v0.2.0-alpha.4"
  },
  {
    "tag": "v0.2.0-alpha.3",
    "version": "0.2.0-alpha.3",
    "isDev": false,
    "date": "2026-05-24T23:05:18+03:00",
    "commitCount": 56,
    "commits": [
      {
        "hash": "b9990e94d3d0be431497d34844db410eea166a1c",
        "shortHash": "b9990e9",
        "author": "VastSea0",
        "date": "2026-05-24T23:05:18+03:00",
        "subject": "feat: add privacy level selection to welcome flow",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b9990e94d3d0be431497d34844db410eea166a1c"
      },
      {
        "hash": "7358e4ef875e0b5390ce3738f1efcaa88916a588",
        "shortHash": "7358e4e",
        "author": "VastSea0",
        "date": "2026-05-24T20:24:38+03:00",
        "subject": "feat: implement LibreWolf-aligned privacy levels and add documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7358e4ef875e0b5390ce3738f1efcaa88916a588"
      },
      {
        "hash": "33b3f0a3693b22494188b97f6b4b894df32ca759",
        "shortHash": "33b3f0a",
        "author": "VastSea0",
        "date": "2026-05-24T20:18:17+03:00",
        "subject": "refactor: integrate privacy presets and implement sidebar footer customization features",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/33b3f0a3693b22494188b97f6b4b894df32ca759"
      },
      {
        "hash": "04e7e9243324f48620e1b80acc249578ebeb3590",
        "shortHash": "04e7e92",
        "author": "VastSea0",
        "date": "2026-05-24T19:43:54+03:00",
        "subject": "fix: ensure DownloadsButton anchor exists before showing downloads panel in sidebar layout",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04e7e9243324f48620e1b80acc249578ebeb3590"
      },
      {
        "hash": "deb3ced702a876e3b0f9afe5f02cfcdfe541e83f",
        "shortHash": "deb3ced",
        "author": "VastSea0",
        "date": "2026-05-24T19:39:21+03:00",
        "subject": "fix: set sidebar background to transparent in macOS transparent chrome patch",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/deb3ced702a876e3b0f9afe5f02cfcdfe541e83f"
      },
      {
        "hash": "5a31df3fc49faebb1c9180356cc415defe788530",
        "shortHash": "5a31df3",
        "author": "VastSea0",
        "date": "2026-05-24T19:36:15+03:00",
        "subject": "refactor: set sidebar workspace rail background to transparent in layout patch",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5a31df3fc49faebb1c9180356cc415defe788530"
      },
      {
        "hash": "6d4e89f27375547439dc879afae2a5251833f179",
        "shortHash": "6d4e89f",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-24T15:49:58Z",
        "subject": "feat: control sidebar width via JS-toggled vertical-tabs attribute, guard SidebarManager visibility in workspace mode",
        "body": "- vertical-tabs attribute set on both <sidebar-main> and #sidebar-main\n- Panel content removed from DOM via when() when vertical tabs off\n- SidebarManager skips visibility change when workspaces enabled",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6d4e89f27375547439dc879afae2a5251833f179"
      },
      {
        "hash": "0845e4fbe4747030a0fd45c9861489ad9c9c77f3",
        "shortHash": "0845e4f",
        "author": "VastSea0",
        "date": "2026-05-24T17:49:56+03:00",
        "subject": "www old",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0845e4fbe4747030a0fd45c9861489ad9c9c77f3"
      },
      {
        "hash": "9f3ba94e4fbe804edccdb4a7f5a52a6f3671f4f1",
        "shortHash": "9f3ba94",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-24T14:44:56Z",
        "subject": "fix: ensure vertical tabs context menu loads FTL and translates lazy l10n items",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9f3ba94e4fbe804edccdb4a7f5a52a6f3671f4f1"
      },
      {
        "hash": "7c8e780e302141f98153643ca76aa2409f605378",
        "shortHash": "7c8e780",
        "author": "VastSea0",
        "date": "2026-05-24T17:19:27+03:00",
        "subject": "chore: update dependencies and regenerate build artifacts in node_modules",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7c8e780e302141f98153643ca76aa2409f605378"
      },
      {
        "hash": "b666c5dcef2ec9398f18e28d139cdd1a90eb2f15",
        "shortHash": "b666c5d",
        "author": "VastSea0",
        "date": "2026-05-24T17:09:57+03:00",
        "subject": "feat: update glass UI styling for macOS and add tab context localization support",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b666c5dcef2ec9398f18e28d139cdd1a90eb2f15"
      },
      {
        "hash": "d3b884e376c28a83dea96de51effe3dd507352d3",
        "shortHash": "d3b884e",
        "author": "VastSea0",
        "date": "2026-05-24T16:52:12+03:00",
        "subject": "fix: tolerate missing update service in browser components and update icon assets to official browser styling",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d3b884e376c28a83dea96de51effe3dd507352d3"
      },
      {
        "hash": "7913095ad9601c30d365d7e23a3c51fdf0fd97ac",
        "shortHash": "7913095",
        "author": "VastSea0",
        "date": "2026-05-24T15:32:03+03:00",
        "subject": "Hilal Browser: fix regressions in redesigned sidebar layout",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7913095ad9601c30d365d7e23a3c51fdf0fd97ac"
      },
      {
        "hash": "9e7cf906e1543080eae27d3ac3b69496aff83cbc",
        "shortHash": "9e7cf90",
        "author": "VastSea0",
        "date": "2026-05-24T15:00:56+03:00",
        "subject": "Add Hilal sidebar layout redesign patch",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9e7cf906e1543080eae27d3ac3b69496aff83cbc"
      },
      {
        "hash": "c4a4be26b15783b71fbab95a091e025a1f756071",
        "shortHash": "c4a4be2",
        "author": "VastSea0",
        "date": "2026-05-24T14:38:10+03:00",
        "subject": "refactor: simplify customization attribute selectors from [customizing=\"true\"] to [customizing]",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c4a4be26b15783b71fbab95a091e025a1f756071"
      },
      {
        "hash": "6295ad9a8b672c8fcfbada18117c497b0e8089a7",
        "shortHash": "6295ad9",
        "author": "VastSea0",
        "date": "2026-05-24T14:06:57+03:00",
        "subject": "Fix JavaScript resource error by removing redundant Services imports in HilalBangs",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6295ad9a8b672c8fcfbada18117c497b0e8089a7"
      },
      {
        "hash": "cc323256c9f79dffa395410dd42d8e276362ef85",
        "shortHash": "cc32325",
        "author": "VastSea0",
        "date": "2026-05-24T14:04:41+03:00",
        "subject": "Implement missing UI and logic for Bangs customization settings page",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/cc323256c9f79dffa395410dd42d8e276362ef85"
      },
      {
        "hash": "9a7752ff30ea78cd5eda54ef1c2a10f977052810",
        "shortHash": "9a7752f",
        "author": "VastSea0",
        "date": "2026-05-24T03:39:05+03:00",
        "subject": "Fix sorting order of HilalBangs in moz.build to satisfy build system",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/9a7752ff30ea78cd5eda54ef1c2a10f977052810"
      },
      {
        "hash": "2ff1154c8fbae7600845faa0f4fbc8c6316e0cb3",
        "shortHash": "2ff1154",
        "author": "VastSea0",
        "date": "2026-05-24T03:37:14+03:00",
        "subject": "Fix patch application issues for privacy levels and bang customization",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ff1154c8fbae7600845faa0f4fbc8c6316e0cb3"
      },
      {
        "hash": "2a59976dbe21b8ec710ad571f7eede645c57d215",
        "shortHash": "2a59976",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-24T00:14:43Z",
        "subject": "feat: add Hilal Browser settings category to preferences with workspace controls",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2a59976dbe21b8ec710ad571f7eede645c57d215"
      },
      {
        "hash": "04bac0c3c03026e23473aa1f8ae986a0e4aa6d1a",
        "shortHash": "04bac0c",
        "author": "Egehan KAHRAMAN",
        "date": "2026-05-24T00:13:14Z",
        "subject": "feat: add bang customization settings UI and shared HilalBangs module",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/04bac0c3c03026e23473aa1f8ae986a0e4aa6d1a"
      },
      {
        "hash": "0c3930e9209d4f62134046b06b153e2b6f61a58e",
        "shortHash": "0c3930e",
        "author": "VastSea0",
        "date": "2026-05-24T02:11:20+03:00",
        "subject": "fix: prevent preferences from crashing when application update services are missing",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0c3930e9209d4f62134046b06b153e2b6f61a58e"
      },
      {
        "hash": "acb50c61c8feecc291c697f0b33522636277a769",
        "shortHash": "acb50c6",
        "author": "VastSea0",
        "date": "2026-05-24T02:10:00+03:00",
        "subject": "feat: implement browser update infrastructure with XML endpoint, release UI, and platform-specific data handling",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/acb50c61c8feecc291c697f0b33522636277a769"
      },
      {
        "hash": "78b386903df6a560ed0e04c2e1e6d593a08b696d",
        "shortHash": "78b3869",
        "author": "VastSea0",
        "date": "2026-05-24T02:06:05+03:00",
        "subject": "chore: upgrade to Next.js 16 and React 19, update TypeScript configuration, and implement async params for next-intl",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b386903df6a560ed0e04c2e1e6d593a08b696d"
      },
      {
        "hash": "26bdd5c9168a62a01a7eed88a9f43e196984407e",
        "shortHash": "26bdd5c",
        "author": "VastSea0",
        "date": "2026-05-24T02:05:53+03:00",
        "subject": "chore: upgrade website to Next.js 16/React 19, refactor middleware, and enhance browser UI transparency patches",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/26bdd5c9168a62a01a7eed88a9f43e196984407e"
      },
      {
        "hash": "83f2f0c3f7c9ec9f1877a89b1ae6afc2dc79b343",
        "shortHash": "83f2f0c",
        "author": "VastSea0",
        "date": "2026-05-24T02:00:56+03:00",
        "subject": "update pathces",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/83f2f0c3f7c9ec9f1877a89b1ae6afc2dc79b343"
      },
      {
        "hash": "5c4a26a2c7a3cbde332cfbc643980de995995796",
        "shortHash": "5c4a26a",
        "author": "VastSea0",
        "date": "2026-05-24T01:55:59+03:00",
        "subject": "feat: enable desktop application updater with custom policy and MAR build script",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5c4a26a2c7a3cbde332cfbc643980de995995796"
      },
      {
        "hash": "4bd5d430c9274d7d6e1fe64cdcf02a28b94d8720",
        "shortHash": "4bd5d43",
        "author": "VastSea0",
        "date": "2026-05-24T01:50:52+03:00",
        "subject": "docs: update hilal browser audit report findings",
        "body": "",
        "category": "docs",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4bd5d430c9274d7d6e1fe64cdcf02a28b94d8720"
      },
      {
        "hash": "e91a73637dd999febd40c9962016041f0db2d706",
        "shortHash": "e91a736",
        "author": "VastSea0",
        "date": "2026-05-24T01:42:43+03:00",
        "subject": "feat: add configurable privacy levels to preferences with workspace-specific enforcement",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e91a73637dd999febd40c9962016041f0db2d706"
      },
      {
        "hash": "d807f2a4b4315ba20f34e723cc10622206e6eaaf",
        "shortHash": "d807f2a",
        "author": "VastSea0",
        "date": "2026-05-24T01:42:36+03:00",
        "subject": "update report",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d807f2a4b4315ba20f34e723cc10622206e6eaaf"
      },
      {
        "hash": "bbc99a93c1931e1f9afe6c6a37df9985cd6ab7e6",
        "shortHash": "bbc99a9",
        "author": "VastSea0",
        "date": "2026-05-24T01:10:27+03:00",
        "subject": "fix(patches): correct line count in 0008 uBlock patch hunk header",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bbc99a93c1931e1f9afe6c6a37df9985cd6ab7e6"
      },
      {
        "hash": "d866552661c9af6c61aac04bd0ee46dc68e1dd61",
        "shortHash": "d866552",
        "author": "VastSea0",
        "date": "2026-05-24T01:08:41+03:00",
        "subject": "feat: set version to 0.2.0-alpha.3 and update changelog",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d866552661c9af6c61aac04bd0ee46dc68e1dd61"
      },
      {
        "hash": "d143f3241b8a58ba3a52a54ffe2e2ed6efe65866",
        "shortHash": "d143f32",
        "author": "VastSea0",
        "date": "2026-05-23T23:16:21+03:00",
        "subject": "chore: initialize test profile and add preference reorganization scripts",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d143f3241b8a58ba3a52a54ffe2e2ed6efe65866"
      },
      {
        "hash": "17a4b9fc097b894b6063a5291cf3165b021e4080",
        "shortHash": "17a4b9f",
        "author": "VastSea0",
        "date": "2026-05-23T23:03:23+03:00",
        "subject": "feat: initialize browser test profile and add preferences reorganization scaffold",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/17a4b9fc097b894b6063a5291cf3165b021e4080"
      },
      {
        "hash": "8546df1fce94f6de6cdc92789e3fb38b5c19c605",
        "shortHash": "8546df1",
        "author": "VastSea0",
        "date": "2026-05-23T22:50:50+03:00",
        "subject": "refactor: update Hilal workspace preferences and UI patches with associated test profile artifacts",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8546df1fce94f6de6cdc92789e3fb38b5c19c605"
      },
      {
        "hash": "23a798adda2b180aadce5e30082fed22a231d053",
        "shortHash": "23a798a",
        "author": "VastSea0",
        "date": "2026-05-23T22:11:39+03:00",
        "subject": "feat: initialize browser test profile and add audit report with workspace patch updates",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/23a798adda2b180aadce5e30082fed22a231d053"
      },
      {
        "hash": "78b7c6e2060fd29948e59a9f8699713211e89bfa",
        "shortHash": "78b7c6e",
        "author": "VastSea0",
        "date": "2026-05-22T22:09:27+03:00",
        "subject": "fix(welcome): resolve layout rendering and branding logo in welcome screen",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/78b7c6e2060fd29948e59a9f8699713211e89bfa"
      },
      {
        "hash": "e729e652b2e35a0b58fc3f8a308feb188371714e",
        "shortHash": "e729e65",
        "author": "VastSea0",
        "date": "2026-05-22T21:53:48+03:00",
        "subject": "Revert \"ui: center Awesomebar on New Tab, add copy-url button with feedback, hide empty tab groups\"",
        "body": "This reverts commit e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e729e652b2e35a0b58fc3f8a308feb188371714e"
      },
      {
        "hash": "e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428",
        "shortHash": "e57d18e",
        "author": "VastSea0",
        "date": "2026-05-22T21:25:31+03:00",
        "subject": "ui: center Awesomebar on New Tab, add copy-url button with feedback, hide empty tab groups",
        "body": "- HilalWorkspaces.js: add initNewTabCentering() to set/remove has-newtab-open\n  on the root element on tab select and navigation events; add gHilalBrowser\n  with copyCurrentURL() that uses nsIClipboardHelper and shows ConfirmationHint\n- hilal-ui-fix.css: position #urlbar-container fixed at 35vh when has-newtab-open\n  is set; shift center right by half sidebar width when navbar.as_sidebar is on;\n  style #urlbar with rounded corners and shadow; fade non-urlbar toolbar items;\n  hide tab-group[hidden=true]; style copy-url button and its copied state\n- patches/0001: add copy-url-button-box hbox after star-button-box in XUL",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e57d18e1a9a04afd8b2bcf3ecb24bc8cb9fb8428"
      },
      {
        "hash": "afe30dc6f584640f7ba05161a4cf4948fabd8206",
        "shortHash": "afe30dc",
        "author": "VastSea0",
        "date": "2026-05-22T21:01:42+03:00",
        "subject": "welcome: rewrite overlay to cover full chrome, redesign UI",
        "body": "",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/afe30dc6f584640f7ba05161a4cf4948fabd8206"
      },
      {
        "hash": "80562ac2f39b78c3985d023c3f034c13fcf982b1",
        "shortHash": "80562ac",
        "author": "VastSea0",
        "date": "2026-05-22T20:41:58+03:00",
        "subject": "fix startup sessionstore crash and SVG icon path issues",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/80562ac2f39b78c3985d023c3f034c13fcf982b1"
      },
      {
        "hash": "965e57ce4ad0e05bf3d8d586324efaf0b542119b",
        "shortHash": "965e57c",
        "author": "VastSea0",
        "date": "2026-05-22T20:35:27+03:00",
        "subject": "modularize workspaces code and add premium onboarding welcome screen",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/965e57ce4ad0e05bf3d8d586324efaf0b542119b"
      },
      {
        "hash": "67b671f13353839f77325b50dea0b05cdb62fc79",
        "shortHash": "67b671f",
        "author": "VastSea0",
        "date": "2026-05-22T20:22:09+03:00",
        "subject": "feat: implement premium onboarding welcome screen overlay for first run",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67b671f13353839f77325b50dea0b05cdb62fc79"
      },
      {
        "hash": "b0c8f83c470d8daed342ff10ad6921f5b142838a",
        "shortHash": "b0c8f83",
        "author": "VastSea0",
        "date": "2026-05-22T20:09:19+03:00",
        "subject": "patches: Prevent unknown bangs from redirecting to DuckDuckGo",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b0c8f83c470d8daed342ff10ad6921f5b142838a"
      },
      {
        "hash": "0e51908a372dc15fad905cd1cfbb173af5864741",
        "shortHash": "0e51908",
        "author": "VastSea0",
        "date": "2026-05-22T20:09:17+03:00",
        "subject": "workspaces: Harden deletion by explicitly purging container site data",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0e51908a372dc15fad905cd1cfbb173af5864741"
      },
      {
        "hash": "689fe898956c37c35bd46ef2b3ef9f7e0ea2b9e9",
        "shortHash": "689fe89",
        "author": "VastSea0",
        "date": "2026-05-22T20:09:16+03:00",
        "subject": "scripts: Pin uBlock Origin to 1.57.2 and add checksum verification",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/689fe898956c37c35bd46ef2b3ef9f7e0ea2b9e9"
      },
      {
        "hash": "b3536a297a2ded965f56d966500a78aeda250802",
        "shortHash": "b3536a2",
        "author": "VastSea0",
        "date": "2026-05-22T20:09:13+03:00",
        "subject": "www: Update Next.js, next-intl, and postcss to resolve security vulnerabilities",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b3536a297a2ded965f56d966500a78aeda250802"
      },
      {
        "hash": "da068a9caadfb85137109c9b502644522521b664",
        "shortHash": "da068a9",
        "author": "VastSea0",
        "date": "2026-05-22T19:42:56+03:00",
        "subject": "Revert \"feat(ui): center and auto-focus Awesomebar on New Tab page (closes #5)\"",
        "body": "This reverts commit a54903c9b34b30b832daf6b36dbf97d989991168.",
        "category": "style",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/da068a9caadfb85137109c9b502644522521b664"
      },
      {
        "hash": "96a3b57791d9bb290b8098c4bea24837ea849b5f",
        "shortHash": "96a3b57",
        "author": "VastSea0",
        "date": "2026-05-22T19:42:56+03:00",
        "subject": "Revert \"feat(ui): add dedicated Copy URL button in URL bar (closes #6)\"",
        "body": "This reverts commit a4aad20ba2fe251922e9fcbc41bd131e2d507e41.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/96a3b57791d9bb290b8098c4bea24837ea849b5f"
      },
      {
        "hash": "a4aad20ba2fe251922e9fcbc41bd131e2d507e41",
        "shortHash": "a4aad20",
        "author": "VastSea0",
        "date": "2026-05-20T22:12:44+03:00",
        "subject": "feat(ui): add dedicated Copy URL button in URL bar (closes #6)",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a4aad20ba2fe251922e9fcbc41bd131e2d507e41"
      },
      {
        "hash": "a54903c9b34b30b832daf6b36dbf97d989991168",
        "shortHash": "a54903c",
        "author": "VastSea0",
        "date": "2026-05-20T22:09:25+03:00",
        "subject": "feat(ui): center and auto-focus Awesomebar on New Tab page (closes #5)",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/a54903c9b34b30b832daf6b36dbf97d989991168"
      },
      {
        "hash": "d18a2116f228c0297c2cba445fe9a850a9a4e96a",
        "shortHash": "d18a211",
        "author": "VastSea0",
        "date": "2026-05-20T22:06:56+03:00",
        "subject": "fix(workspaces): collapse empty tab groups in workspace view (closes #4)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d18a2116f228c0297c2cba445fe9a850a9a4e96a"
      },
      {
        "hash": "b20703e004fcb278b2013e4ca1c741d48c8bebb9",
        "shortHash": "b20703e",
        "author": "VastSea0",
        "date": "2026-05-20T21:04:39+03:00",
        "subject": "fix(uifix): use native media query pref syntax to prevent CSS discard (closes #3)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b20703e004fcb278b2013e4ca1c741d48c8bebb9"
      },
      {
        "hash": "354c214cc6b38e5f7e6fc669fa83907813e5ed9b",
        "shortHash": "354c214",
        "author": "VastSea0",
        "date": "2026-05-20T16:50:21+03:00",
        "subject": "fix(ublock): enable automatic startup scanning and loading for pre-installed extensions (closes #2)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/354c214cc6b38e5f7e6fc669fa83907813e5ed9b"
      },
      {
        "hash": "b99a468a0f1762069e81bc48b43639899efb8f4e",
        "shortHash": "b99a468",
        "author": "VastSea0",
        "date": "2026-05-20T14:12:19+03:00",
        "subject": "fix(workspaces): prevent retargeting privileged browser schemes (closes #1)",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b99a468a0f1762069e81bc48b43639899efb8f4e"
      },
      {
        "hash": "8e6e2d0034bc62561f002d8cbf4a43dfea82779c",
        "shortHash": "8e6e2d0",
        "author": "VastSea0",
        "date": "2026-05-20T12:55:10+03:00",
        "subject": "feat: integrate Firefox-UI-Fix with dynamic settings UI",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8e6e2d0034bc62561f002d8cbf4a43dfea82779c"
      }
    ],
    "highlights": {
      "added": [
        "**Dynamic Firefox-UI-Fix Preferences Integration**: Integrated the Firefox-UI-Fix suite with dynamic options in the Settings UI (preferences page).",
        "**Desktop Application Update Plumbing**: Enabled Firefox's desktop updater for Hilal builds, bundled a Hilal `AppUpdateURL` policy, and added a helper for creating complete MAR updates.",
        "**Website Release Surface**: Added platform-aware latest release cards, visible changelog notes, release metadata JSON, and a Firefox updater XML route.",
        "**Onboarding Welcome Screen**: Added a first-run welcome overlay.",
        "**Bangs Search Fallback Control**: Prevented unknown bangs from redirecting to DuckDuckGo.",
        "**uBlock Origin Pinning & Verification**: Hardened uBlock Origin default installation by pinning to `1.57.2` with SHA-256 checksum verification during environment setup.",
        "**Container Site-Data Deletion**: Purged container site data when a workspace is deleted.",
        "**Browser Test Profile & Audit Report**: Added a developer test profile, preference test tooling, and a workspace audit report."
      ],
      "changed": [
        "**Website/www Security Update**: Upgraded the website to Next.js `16.2.6`, next-intl `4.12.0`, React `19.2.6`, and TypeScript `6.0.3`; migrated middleware to `proxy.ts` and fixed React hydration warnings.",
        "**Refactored Workspace Patches**: Modularized the workspaces codebase and refactored core workspace preference structures."
      ],
      "fixed": [
        "**Privileged Scheme Protection**: Fixed container retargeting issues by preventing navigation to privileged browser schemes (e.g. `about:config`, `chrome://...`).",
        "**uBlock Startup Load**: Fixed an issue where the pre-installed uBlock Origin extension would not load or scan immediately upon browser startup.",
        "**CSS Preference Discarding**: Resolved a styling discard bug in UI fixes by switching to native media query preference syntax.",
        "**Workspace Tab Group Collapsing**: Collapsed empty tab groups in workspace view.",
        "**First-run Crashes & Assets**: Fixed startup sessionstore crashes and incorrect welcome screen layout rendering, SVG icon paths, and branding logo display."
      ]
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.2.0-alpha.3",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.2.0-alpha.2...v0.2.0-alpha.3"
  },
  {
    "tag": "v0.2.0-alpha.2",
    "version": "0.2.0-alpha.2",
    "isDev": false,
    "date": "2026-05-19T23:46:00+03:00",
    "commitCount": 31,
    "commits": [
      {
        "hash": "7867c7f03c85f35d2c69bee9876e24e352f59404",
        "shortHash": "7867c7f",
        "author": "VastSea0",
        "date": "2026-05-19T23:46:00+03:00",
        "subject": "Add missing dsstore to Hilal branding overlay",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7867c7f03c85f35d2c69bee9876e24e352f59404"
      },
      {
        "hash": "2e20966b2f8a88bc302afabc4a61470c40a3ae2a",
        "shortHash": "2e20966",
        "author": "VastSea0",
        "date": "2026-05-19T23:44:51+03:00",
        "subject": "Fix macOS packaging openrsync dylib copy issue",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2e20966b2f8a88bc302afabc4a61470c40a3ae2a"
      },
      {
        "hash": "4385d0b998b31f32ed1900f80655fd6a9f8b5ec6",
        "shortHash": "4385d0b",
        "author": "VastSea0",
        "date": "2026-05-19T23:01:11+03:00",
        "subject": "feat: add Android build configuration files, automation script, and documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4385d0b998b31f32ed1900f80655fd6a9f8b5ec6"
      },
      {
        "hash": "55ad1ec20c040c3356905aa5bf9472c9c300822d",
        "shortHash": "55ad1ec",
        "author": "VastSea0",
        "date": "2026-05-19T22:25:14+03:00",
        "subject": "feat: move build/package workflows to local build scripts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/55ad1ec20c040c3356905aa5bf9472c9c300822d"
      },
      {
        "hash": "c9111ebe3a60cd97d8ff0287c4b9a242ef50dd3c",
        "shortHash": "c9111eb",
        "author": "VastSea0",
        "date": "2026-05-19T22:22:28+03:00",
        "subject": "feat: set version to 0.2.0-alpha.2 and add changelog",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c9111ebe3a60cd97d8ff0287c4b9a242ef50dd3c"
      },
      {
        "hash": "89c4dc87b07a60f4b38d9684bd77abe3685ed609",
        "shortHash": "89c4dc8",
        "author": "VastSea0",
        "date": "2026-05-19T22:15:06+03:00",
        "subject": "feat: pre-install uBlock Origin by default",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/89c4dc87b07a60f4b38d9684bd77abe3685ed609"
      },
      {
        "hash": "c81914464d4b258c8594922012734b2f6895b93c",
        "shortHash": "c819144",
        "author": "VastSea0",
        "date": "2026-05-19T22:07:40+03:00",
        "subject": "feat: add browser-wide Bangs! support",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/c81914464d4b258c8594922012734b2f6895b93c"
      },
      {
        "hash": "73951333f348014a9e5d1e37066ef4f4ac31006f",
        "shortHash": "7395133",
        "author": "VastSea0",
        "date": "2026-05-19T22:03:45+03:00",
        "subject": "Hide workspace names in the sidebar under all conditions",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73951333f348014a9e5d1e37066ef4f4ac31006f"
      },
      {
        "hash": "945a7e7c1413d4bd70e42498992afa6e7e228e70",
        "shortHash": "945a7e7",
        "author": "VastSea0",
        "date": "2026-05-19T22:01:33+03:00",
        "subject": "Add setting to toggle public tab groups visibility in workspaces",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/945a7e7c1413d4bd70e42498992afa6e7e228e70"
      },
      {
        "hash": "148e4a683b1130a081e5492e2ec5a567192a40af",
        "shortHash": "148e4a6",
        "author": "VastSea0",
        "date": "2026-05-19T21:45:50+03:00",
        "subject": "Add preference for public vs workspace-specific pinned tabs",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/148e4a683b1130a081e5492e2ec5a567192a40af"
      },
      {
        "hash": "bb9f73f5d6baf1e51fad93526af30136287627ce",
        "shortHash": "bb9f73f",
        "author": "VastSea0",
        "date": "2026-05-19T21:36:49+03:00",
        "subject": "fix(workspaces): load about:newtab directly for new empty tabs when container retargeting",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bb9f73f5d6baf1e51fad93526af30136287627ce"
      },
      {
        "hash": "7d25c067ca55af214e452b12bc7927a0022d8583",
        "shortHash": "7d25c06",
        "author": "VastSea0",
        "date": "2026-05-19T21:30:37+03:00",
        "subject": "feat(workspaces): remove tab count badge indicator from active workspace",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/7d25c067ca55af214e452b12bc7927a0022d8583"
      },
      {
        "hash": "5cc9f481ccd8f6a53bbe24f61c90b5c73c85b31e",
        "shortHash": "5cc9f48",
        "author": "VastSea0",
        "date": "2026-05-19T21:28:38+03:00",
        "subject": "feat(workspaces): restrict workspace bar to single horizontal row with fading scrollable layout",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/5cc9f481ccd8f6a53bbe24f61c90b5c73c85b31e"
      },
      {
        "hash": "df746f715d188cd326d534dd8cdd56468638f05f",
        "shortHash": "df746f7",
        "author": "VastSea0",
        "date": "2026-05-19T21:20:54+03:00",
        "subject": "feat(workspaces): switch to emoji picker and hide label for inactive workspaces",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/df746f715d188cd326d534dd8cdd56468638f05f"
      },
      {
        "hash": "72d7884b032d283e142b74c2daacffc51276a14e",
        "shortHash": "72d7884",
        "author": "VastSea0",
        "date": "2026-05-19T19:51:18+03:00",
        "subject": "feat: extract logo into component and apply new visual styling across website components",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/72d7884b032d283e142b74c2daacffc51276a14e"
      },
      {
        "hash": "ddec1246099452b227280fc59bd98fe1fd2ab103",
        "shortHash": "ddec124",
        "author": "VastSea0",
        "date": "2026-05-19T19:46:32+03:00",
        "subject": "feat: initialize project structure with Next.js, Tailwind CSS, and internationalization support",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ddec1246099452b227280fc59bd98fe1fd2ab103"
      },
      {
        "hash": "67b12ca5cef43e256fe2e6cbc47e9292f3225015",
        "shortHash": "67b12ca",
        "author": "VastSea0",
        "date": "2026-05-19T19:13:42+03:00",
        "subject": "refactor: improve Hilal workspace data management with structured validation and container integration",
        "body": "",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/67b12ca5cef43e256fe2e6cbc47e9292f3225015"
      },
      {
        "hash": "2ca927d11c3382a8ddf5391d81e5a8451bded934",
        "shortHash": "2ca927d",
        "author": "VastSea0",
        "date": "2026-05-15T19:46:53+03:00",
        "subject": "Drop BrandShortName/BrandProductName from hilal NSIS branding",
        "body": "These are defined by Mozilla's defines.nsi.in (BrandShortName from\nMOZ_APP_DISPLAYNAME, BrandProductName hardcoded). Defining them in\nbranding.nsi as well causes the Windows installer build to abort with:\n\n  !define: \"BrandProductName\" already defined!\n  !include: error in script: \"defines.nsi\" on line 26\n\nuninstaller.nsi/installer.nsi/stub.nsh include branding.nsi before\ndefines.nsi, so the redefinition is fatal. BrandShortName ends up as\n\"Hilal Browser\" via MOZ_APP_DISPLAYNAME; BrandProductName falls back\nto the upstream \"Firefox\" string in the stub installer dialog and\nwill be polished separately if needed.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/2ca927d11c3382a8ddf5391d81e5a8451bded934"
      },
      {
        "hash": "af2994275ee2172b6427799d14459c269b40abb6",
        "shortHash": "af29942",
        "author": "VastSea0",
        "date": "2026-05-15T19:40:36+03:00",
        "subject": "Add stubinstaller assets to hilal branding overlay",
        "body": "The Windows stub installer (helper.exe) needs bgstub.jpg and the two\ninstaller-page CSS files. Mirror them from the official branding so the\nNSIS-driven installer build can complete on Windows.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/af2994275ee2172b6427799d14459c269b40abb6"
      },
      {
        "hash": "b122b99915ae2eb49ac07deac2419b53d44b28a8",
        "shortHash": "b122b99",
        "author": "VastSea0",
        "date": "2026-05-15T19:37:22+03:00",
        "subject": "Drop hilal-workspaces.css from workspaces patch",
        "body": "The HilalWorkspaces.js component injects its own styles into a Shadow\nDOM via _getCSS(), so no separate stylesheet ever needed to be\nregistered in jar.mn. The reference to a non-existent\ncontent/hilal/hilal-workspaces.css broke the misc tier of the build\nwith:\n\n  RuntimeError: File 'content/hilal/hilal-workspaces.css' not found in\n  .../browser/base, .../obj-.../browser/base",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b122b99915ae2eb49ac07deac2419b53d44b28a8"
      },
      {
        "hash": "73353efeb6b4aa53e0180cdd8a5e8a21445d73bc",
        "shortHash": "73353ef",
        "author": "VastSea0",
        "date": "2026-05-15T19:28:25+03:00",
        "subject": "Replace libwebrtc unified-prefix patch with full goog_cc_scream removal",
        "body": "The previous FILES_PER_UNIFIED_FILE=1 workaround did not fix the\nunderlying mozmake-on-Windows issue: even with a non-unified .obj name,\nmozmake still cannot resolve the obj path during xul.dll link, despite\nthe .obj existing on disk and the path being well under MAX_PATH.\n\nDrop the gn directory from libwebrtc DIRS and stop using\nGoogCcScreamNetworkController in goog_cc_factory.cc; the default\nGoogCcNetworkController fallback handles the affected experimental\nmodes.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/73353efeb6b4aa53e0180cdd8a5e8a21445d73bc"
      },
      {
        "hash": "4a2939ccbf7d237e7d5cd1c6ab4a63550afd616d",
        "shortHash": "4a2939c",
        "author": "VastSea0",
        "date": "2026-05-15T18:03:52+03:00",
        "subject": "Add patch to avoid libwebrtc unified-prefix collision on Windows",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/4a2939ccbf7d237e7d5cd1c6ab4a63550afd616d"
      },
      {
        "hash": "447517f681986a997e84217c4219ef11a0e7f822",
        "shortHash": "447517f",
        "author": "VastSea0",
        "date": "2026-05-14T14:57:51+03:00",
        "subject": "Add MozillaBuild and Python 3.11/3.12 detection to Windows scripts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/447517f681986a997e84217c4219ef11a0e7f822"
      },
      {
        "hash": "f550fb47493a1ef607e4eeebe078421f39b83788",
        "shortHash": "f550fb4",
        "author": "VastSea0",
        "date": "2026-05-14T14:52:21+03:00",
        "subject": "Fix Join-Path and Resolve-Path for PowerShell 5.1 compatibility",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f550fb47493a1ef607e4eeebe078421f39b83788"
      },
      {
        "hash": "25ddfb25cf9bc6ab80a48f4e62184ab9fdbcb6aa",
        "shortHash": "25ddfb2",
        "author": "VastSea0",
        "date": "2026-05-14T14:50:54+03:00",
        "subject": "Use manual argument parsing and fix python mach invocation in build-windows.ps1",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/25ddfb25cf9bc6ab80a48f4e62184ab9fdbcb6aa"
      },
      {
        "hash": "30e7d3d22a9cb2df27626b0388a956b9cf0d7936",
        "shortHash": "30e7d3d",
        "author": "VastSea0",
        "date": "2026-05-14T14:47:41+03:00",
        "subject": "Add catch-all parameter to build-windows.ps1 for stray args from npm/cmd",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/30e7d3d22a9cb2df27626b0388a956b9cf0d7936"
      },
      {
        "hash": "172cda75b8c61d38775e17e49358e7c2c2a5cb09",
        "shortHash": "172cda7",
        "author": "VastSea0",
        "date": "2026-05-14T14:42:10+03:00",
        "subject": "Pass --no-symlinks to apply.sh on Windows to avoid python3 dependency",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/172cda75b8c61d38775e17e49358e7c2c2a5cb09"
      },
      {
        "hash": "f69efadebccabb215b911fcf615467a9a2242122",
        "shortHash": "f69efad",
        "author": "VastSea0",
        "date": "2026-05-14T14:40:06+03:00",
        "subject": "Add .gitattributes to force LF line endings on patches and shell scripts",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/f69efadebccabb215b911fcf615467a9a2242122"
      },
      {
        "hash": "08d8292b2eda2c38dbd486ef945cbc6bb7963649",
        "shortHash": "08d8292",
        "author": "VastSea0",
        "date": "2026-05-14T14:36:07+03:00",
        "subject": "Make apply.sh and refresh.sh work without rsync on Windows",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/08d8292b2eda2c38dbd486ef945cbc6bb7963649"
      },
      {
        "hash": "8517839019a5d1e6718fc6dc884f4f0e78395470",
        "shortHash": "8517839",
        "author": "VastSea0",
        "date": "2026-05-14T14:34:53+03:00",
        "subject": "Fix path handling in Windows build script for Git Bash compatibility",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8517839019a5d1e6718fc6dc884f4f0e78395470"
      },
      {
        "hash": "ce68b73eb628fa70e53f8a2e1309adbeb9d7acad",
        "shortHash": "ce68b73",
        "author": "VastSea0",
        "date": "2026-05-14T14:15:39+03:00",
        "subject": "Add Windows PowerShell build scripts and npm entry points",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/ce68b73eb628fa70e53f8a2e1309adbeb9d7acad"
      }
    ],
    "highlights": {
      "added": [
        "**Browser-wide Bangs! Support**: Direct search redirection (e.g., `!g` for Google, `!yt` for YouTube, `!w` for Wikipedia, `!gh` for GitHub) typed directly in the address bar, with automatic fallback to DuckDuckGo for any unknown bangs.",
        "**Default uBlock Origin Bundling**: Pre-installed the uBlock Origin adblocker extension by default on all profiles. The extension XPI is fetched automatically during the environment apply phase.",
        "**Preferences for Pinned Tabs & Tab Groups**: Settings in the Preferences page to configure whether pinned tabs and tab groups are visible across all workspaces (public) or specific to the active workspace."
      ],
      "changed": [
        "**Sidebar Labels**: Hid workspace names in the sidebar and kept square workspace buttons.",
        "**Display Version Update**: Set the user-facing browser version identifier to `0.2.0-alpha.2` in `version_display.txt`."
      ],
      "fixed": []
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.2.0-alpha.2",
    "compareUrl": "https://github.com/VastSea0/hilal-browser/compare/v0.1.0...v0.2.0-alpha.2"
  },
  {
    "tag": "v0.1.0",
    "version": "0.1.0",
    "isDev": false,
    "date": "2026-05-14T13:57:25+03:00",
    "commitCount": 19,
    "commits": [
      {
        "hash": "b4497ebd44c3006847c72a7ef71112e4c6000b01",
        "shortHash": "b4497eb",
        "author": "VastSea0",
        "date": "2026-05-14T13:57:25+03:00",
        "subject": "Add Windows build documentation",
        "body": "Adds docs/BUILD-WINDOWS.md with prerequisites, build steps, packaging,\nand common issues for building Hilal Browser on Windows. Also updates\nREADME.md to reference the new doc.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/b4497ebd44c3006847c72a7ef71112e4c6000b01"
      },
      {
        "hash": "6518bec1ca9a45265a61c814a6b028339d805c2a",
        "shortHash": "6518bec",
        "author": "VastSea0",
        "date": "2026-05-14T13:57:15+03:00",
        "subject": "Fix corrupted 0004-hilal-preferences.patch",
        "body": "Regenerate from the actual Firefox tree to fix the malformed diff\nthat caused 'corrupt patch at line 36' during apply.",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/6518bec1ca9a45265a61c814a6b028339d805c2a"
      },
      {
        "hash": "3c8c7f0492bba294fcf9644f5275349b61f031f7",
        "shortHash": "3c8c7f0",
        "author": "VastSea0",
        "date": "2026-05-14T10:29:44+03:00",
        "subject": "Add Windows build to release CI workflow",
        "body": "Include windows-latest in the build matrix with the correct artifact\nglob for .zip packages, and add the bootstrap step.",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/3c8c7f0492bba294fcf9644f5275349b61f031f7"
      },
      {
        "hash": "bd0ca4d8560e7d30b42fae8c5fe527048a478ba9",
        "shortHash": "bd0ca4d",
        "author": "VastSea0",
        "date": "2026-05-14T00:37:18+03:00",
        "subject": "Add agent workflow documentation",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bd0ca4d8560e7d30b42fae8c5fe527048a478ba9"
      },
      {
        "hash": "dc16f888476731289ac01c3da25e7c6957003b70",
        "shortHash": "dc16f88",
        "author": "VastSea0",
        "date": "2026-05-14T00:35:49+03:00",
        "subject": "Add CI/CD build pipeline and cross-platform mozconfigs",
        "body": "- GitHub Actions workflow for Linux and macOS release builds\n- Pinned Firefox commit (FIREFOX_COMMIT) for reproducible builds\n- Base + per-platform mozconfigs with Hilal branding\n- Add --no-symlinks flag to apply.sh for Windows CI compatibility",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dc16f888476731289ac01c3da25e7c6957003b70"
      },
      {
        "hash": "0f43be7cbba3d08c1c152ece4c3ea144bcc0c941",
        "shortHash": "0f43be7",
        "author": "VastSea0",
        "date": "2026-05-14T00:35:41+03:00",
        "subject": "Workspace fixes and cleanup",
        "body": "- Remove unused hilal-workspaces.css and its patch references\n- Localize preferences UI with Fluent strings (hilal-l10n.patch)\n- Add data-l10n-id attributes and async l10n formatting in preferences\n- Update HilalWorkspaces.js with improvements",
        "category": "refactor",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/0f43be7cbba3d08c1c152ece4c3ea144bcc0c941"
      },
      {
        "hash": "dda9dbad24b0269cf467b37a613414e30a552f5c",
        "shortHash": "dda9dba",
        "author": "VastSea0",
        "date": "2026-05-14T00:10:44+03:00",
        "subject": "Add Hilal workspace system with emoji support",
        "body": "Implements a workspace switcher injected into the sidebar-main shadow DOM,\nsitting above the tools row. Workspaces use Firefox native tab hide/show API.\n\n- Icon-only buttons matching moz-button ghost style (size, tokens, hover/active)\n- Collapsed sidebar: single column; expanded: horizontal wrapping row\n- Right-click any workspace to edit name/emoji or delete\n- + button to create new workspaces\n- Creation/edit dialog using native panel tokens and moz-button elements\n- 50-emoji picker grid with name input and keyboard shortcuts\n- Workspace data persisted via hilal.workspaces.data pref\n- Tab assignment tracked via SessionStore custom values\n- Hilal Browser section in about:preferences with enable toggle and reset\n- apply.sh now symlinks prefs/ files so edits are live without re-running it",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/dda9dbad24b0269cf467b37a613414e30a552f5c"
      },
      {
        "hash": "8b87a9f5945f189a7886f8a309bc0f189d69d912",
        "shortHash": "8b87a9f",
        "author": "VastSea0",
        "date": "2026-05-13T21:18:43+03:00",
        "subject": "Refine Hilal native macOS vibrancy implementation",
        "body": "Update patch to use proper NSVisualEffectView blur instead of CSS backdrop-filter fallbacks, improve glass opacity values, and add WebRender opaque-backdrop fallback for better rendering.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/8b87a9f5945f189a7886f8a309bc0f189d69d912"
      },
      {
        "hash": "897016d3c9f329b9e5ae7317953db26acb2cb88e",
        "shortHash": "897016d",
        "author": "VastSea0",
        "date": "2026-05-13T18:01:28+03:00",
        "subject": "Add native blur layer for Hilal glass",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/897016d3c9f329b9e5ae7317953db26acb2cb88e"
      },
      {
        "hash": "e146874b421d6472c3f8f00748abd569387fc6cf",
        "shortHash": "e146874",
        "author": "VastSea0",
        "date": "2026-05-13T17:53:54+03:00",
        "subject": "Tune Hilal macOS glass readability",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e146874b421d6472c3f8f00748abd569387fc6cf"
      },
      {
        "hash": "70b3ae86deb3624f6e69a95ad068632f512cfd3c",
        "shortHash": "70b3ae8",
        "author": "VastSea0",
        "date": "2026-05-13T17:48:01+03:00",
        "subject": "Use native macOS vibrancy for Hilal chrome",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/70b3ae86deb3624f6e69a95ad068632f512cfd3c"
      },
      {
        "hash": "083100aceb3fc5ecae7195e0ee47a30993b22ec9",
        "shortHash": "083100a",
        "author": "VastSea0",
        "date": "2026-05-13T17:18:16+03:00",
        "subject": "Fix macOS transparent chrome surfaces",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/083100aceb3fc5ecae7195e0ee47a30993b22ec9"
      },
      {
        "hash": "49f65f67a67db3c771790b789ac4cab7bbc25998",
        "shortHash": "49f65f6",
        "author": "VastSea0",
        "date": "2026-05-13T13:59:32+03:00",
        "subject": "Add transparent macOS chrome for Hilal",
        "body": "",
        "category": "feature",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/49f65f67a67db3c771790b789ac4cab7bbc25998"
      },
      {
        "hash": "e3e73ef891a538c157c1f5281e9ce7d643c14ae7",
        "shortHash": "e3e73ef",
        "author": "VastSea0",
        "date": "2026-05-13T13:44:42+03:00",
        "subject": "Show full Hilal Browser wordmark",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/e3e73ef891a538c157c1f5281e9ce7d643c14ae7"
      },
      {
        "hash": "720f6811166733c321f5bb8346a155f5894d6767",
        "shortHash": "720f681",
        "author": "VastSea0",
        "date": "2026-05-13T13:17:00+03:00",
        "subject": "Enable sidebar and vertical tabs by default",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/720f6811166733c321f5bb8346a155f5894d6767"
      },
      {
        "hash": "bf7d9e80a714114f1b34ce6d5f2d6b59b1fdd86d",
        "shortHash": "bf7d9e8",
        "author": "VastSea0",
        "date": "2026-05-13T12:50:43+03:00",
        "subject": "Harden Hilal default privacy prefs",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/bf7d9e80a714114f1b34ce6d5f2d6b59b1fdd86d"
      },
      {
        "hash": "d6f33c88e7853e9c9c5e29d7b9cca49851b29694",
        "shortHash": "d6f33c8",
        "author": "VastSea0",
        "date": "2026-05-13T11:25:15+03:00",
        "subject": "Fix Hilal logo transparency",
        "body": "",
        "category": "fix",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d6f33c88e7853e9c9c5e29d7b9cca49851b29694"
      },
      {
        "hash": "d76e3f831da72d7fd7b61019663ff88b5b1f4b34",
        "shortHash": "d76e3f8",
        "author": "VastSea0",
        "date": "2026-05-13T11:12:19+03:00",
        "subject": "Rebrand browser as Hilal",
        "body": "",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/d76e3f831da72d7fd7b61019663ff88b5b1f4b34"
      },
      {
        "hash": "870e4ab6bfc483635b4dd1a0decf6bc13d4a780b",
        "shortHash": "870e4ab",
        "author": "VastSea0",
        "date": "2026-05-13T00:30:01+03:00",
        "subject": "Initial Hüma Browser patch-layer",
        "body": "Set up this repository as a lightweight patch and overlay layer on top\nof upstream mozilla-firefox/firefox. The Firefox source tree is never\ncommitted; it lives in a gitignored ./firefox/ subdirectory and is\nmanaged entirely by Mozilla's standard tooling (./mach).\n\nContents:\n\n* patches/series + patches/0001-huma-branding-defaults.patch\n  Repoints MOZ_BRANDING_DIRECTORY at browser/branding/huma, sets\n  MOZ_APP_VENDOR=Huma, and pins distribution-id=org.huma so macOS\n  CFBundleIdentifier and helper-process bundle ids reflect the product.\n\n* branding/huma/\n  Full Hüma branding asset directory (53 files). rsync'd into\n  firefox/browser/branding/huma/ by scripts/apply.sh on every apply,\n  so binary assets stay as files instead of base64-inflated patches.\n\n* prefs/\n  Placeholder for future preference/config overlays. Files dropped\n  here are copied to the matching path in the Firefox tree on apply.\n\n* scripts/\n  - setup-firefox.sh : clone Firefox into ./firefox (or fetch if present)\n  - apply.sh         : copy overlays + apply patches in series order\n  - refresh.sh       : regenerate patches from current Firefox tree\n  - sync-upstream.sh : fetch upstream, reset, re-apply Hüma changes\n  - build-macos.sh   : thin wrapper around ./mach build\n  - lib.sh           : shared helpers\n\n* docs/\n  - WORKFLOW.md      : day-to-day workflow + conflict resolution\n  - BUILD-MACOS.md   : macOS build notes\n  - UPSTREAM-SYNC.md : how to roll Hüma forward to a newer Firefox\n\nThe apply/refresh round-trip was verified to be byte-identical against\na clean upstream Firefox checkout.",
        "category": "chore",
        "githubUrl": "https://github.com/VastSea0/hilal-browser/commit/870e4ab6bfc483635b4dd1a0decf6bc13d4a780b"
      }
    ],
    "highlights": {
      "added": [
        "**Transparent macOS Chrome**: Implemented native macOS glass vibrancy and transparent chrome surfaces (`VibrancyManager` integration).",
        "**Hilal Workspace System**: Initial implementation of containerized workspaces with emoji representation.",
        "**Sidebar & Vertical Tabs**: Turned on vertical tabs and the compact sidebar by default.",
        "**Privacy Hardening**: Changed default privacy preferences and telemetry blocks.",
        "**Windows Build Support**: Added Windows PowerShell build scripts (`build-windows.ps1`), cross-platform CI/CD mozconfigs, and detailed Windows build documentation.",
        "**Rebranding**: Complete branding overhaul of the browser to Hilal/Hüma Browser."
      ],
      "changed": [],
      "fixed": []
    },
    "githubUrl": "https://github.com/VastSea0/hilal-browser/releases/tag/v0.1.0",
    "compareUrl": null
  }
];

