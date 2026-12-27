import assert from "node:assert/strict";
import { test } from "node:test";
import { resolve } from "./bangList";

test("a bang sends the other words to its site", () => {
  const wikipedia = { kind: "bang", site: "Wikipedia", query: "crescent moon", url: "https://en.wikipedia.org/wiki/Special:Search?search=crescent%20moon" };
  assert.deepEqual(resolve("!w crescent moon"), wikipedia);
  assert.deepEqual(resolve("crescent !W moon"), wikipedia);
  assert.deepEqual(resolve("!yt"), { kind: "bang", site: "YouTube", query: "", url: "https://www.youtube.com" });
});

test("everything else is a normal search", () => {
  assert.deepEqual(resolve("crescent"), { kind: "plain" });
  assert.deepEqual(resolve("hello!w"), { kind: "plain" });
  assert.deepEqual(resolve("!nothing moon"), { kind: "unknown", bang: "nothing" });
});
