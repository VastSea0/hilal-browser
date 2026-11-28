import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDocsInline } from "./docsFormat.ts";

test("formatDocsInline preserves glob ** inside backticks without bolding text between code spans", () => {
  const input =
    "1. **`hilal-browser/` (source of truth):** unified patches (`changes/**/*.patch`), direct overlay files (`changes/**`), and scripts.";
  const html = formatDocsInline(input);

  assert.ok(html.includes("changes/**/*.patch"), "glob stars in first code span preserved");
  assert.ok(html.includes("changes/**</code>"), "glob stars in second code span preserved");
  assert.ok(
    !html.includes("<strong>, direct overlay files"),
    "text between glob code spans must not become bold"
  );
  assert.ok(
    html.includes('<strong class="font-semibold text-[var(--on-surface)]"><code'),
    "explicit **bold** around code span still works"
  );
});
