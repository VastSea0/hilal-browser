export interface Version {
  /** "0.5.0", or "Unreleased". */
  version: string;
  /** "2026-12-14"; an unreleased version has none. */
  date?: string;
  changes: { kind: string; items: string[] }[];
}

/** Reads a changelog in the format of keepachangelog.com, with one line for each change. */
export function parseChangelog(markdown: string): Version[] {
  const versions: Version[] = [];
  for (const line of markdown.split("\n")) {
    const [, version, date] = /^## \[(.+?)\](?: - (\S+))?/.exec(line) ?? [];
    const changes = versions.at(-1)?.changes;
    const items = changes?.at(-1)?.items;
    if (version) {
      versions.push({ version, date, changes: [] });
    } else if (line.startsWith("### ")) {
      changes?.push({ kind: line.slice(4), items: [] });
    } else if (line.startsWith("- ")) {
      items?.push(line.slice(2));
    }
  }
  return versions;
}
