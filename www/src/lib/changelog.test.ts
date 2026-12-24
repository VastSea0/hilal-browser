import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseChangelog } from "./changelog.ts";

test("a changelog is read version by version", () => {
  const markdown = `# Changelog

## [Unreleased]

### Fixed

- One thing.
- Another thing.

## [0.5.0] - 2026-12-14

### Added

- Peek.
`;
  assert.deepEqual(parseChangelog(markdown), [
    { version: "Unreleased", date: undefined, changes: [{ kind: "Fixed", items: ["One thing.", "Another thing."] }] },
    { version: "0.5.0", date: "2026-12-14", changes: [{ kind: "Added", items: ["Peek."] }] },
  ]);
});

for (const file of ["changelog.md", "android/changelog.md"]) {
  test(`${file} is written the way the website reads it`, () => {
    const markdown = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    const line = /^(|## \[Unreleased\]|## \[\d+\.\d+\.\d+\S*\] - \d{4}-\d\d-\d\d|### (Added|Changed|Fixed|Removed|Security)|- \S.*)$/;
    const versions = markdown.slice(markdown.indexOf("\n## ")).split("\n");
    assert.deepEqual(versions.filter(text => !line.test(text)), []);

    const dates = parseChangelog(markdown).flatMap(({ date }) => date ?? []);
    assert.deepEqual(dates, [...dates].sort().reverse());
  });
}
