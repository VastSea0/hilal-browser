import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The website has copies of a few things from the browser.
const website = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const browser = (path: string) => website(`../../changes/browser/components/hilal/${path}`);

test("the colors are the browser's", () => {
  assert.equal(website("./tokens.css"), browser("content/theme/tokens.css"));
});

test("the accents are the browser's named colors", () => {
  const accents = (source: string) => [...source.matchAll(/^  (\w+): "(#[0-9a-f]{6})",$/gm)].map(([, name, hex]) => `${name} ${hex}`).sort();
  const named = /const NAMED = \{(.*?)\n\};/s.exec(browser("HilalColors.sys.mjs"))![1];
  assert.deepEqual(accents(website("./lib/theme.ts")), accents(named));
});

test("the bangs are the browser's", () => {
  const sites = (source: string) => /const SITES = \[\n(.*?)\n\]/s.exec(source)![1];
  assert.equal(sites(website("./home/bangList.ts")), sites(browser("HilalBangs.sys.mjs")));
});
