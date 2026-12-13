import assert from "node:assert/strict";
import { test } from "node:test";
import { PassThrough } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createHandler, MAX_BYTES, newId, type ReportStore } from "./bug-report.ts";

function memoryStore(fail = false) {
  const blobs = new Map<string, Buffer>();
  const store: ReportStore & { blobs: Map<string, Buffer> } = {
    blobs,
    async write(path, body) {
      if (fail) {
        throw new Error("store down");
      }
      blobs.set(path, body);
    },
  };
  return store;
}

async function call(
  handler: ReturnType<typeof createHandler>,
  method: string,
  body?: Buffer,
  address = "203.0.113.7"
): Promise<{ status: number; json: any }> {
  const req = new PassThrough() as unknown as IncomingMessage & PassThrough;
  req.method = method;
  req.url = "/api/bug-report";
  req.headers = {
    "x-forwarded-for": address,
    ...(body === undefined ? {} : { "content-length": String(body.length) }),
  };
  req.end(body ?? Buffer.alloc(0));
  let status = 0;
  let out = "";
  const res = {
    set statusCode(value: number) {
      status = value;
    },
    setHeader() {},
    end(text: string) {
      out = text;
    },
  } as unknown as ServerResponse;
  await handler(req, res);
  return { status, json: JSON.parse(out) };
}

function envelope(size = 200) {
  const body = Buffer.alloc(size, 7);
  Buffer.from("HBR1").copy(body);
  return body;
}

test("stores an envelope and answers with its ID", async () => {
  const store = memoryStore();
  const now = Date.parse("2026-12-13T10:00:00Z");
  const { status, json } = await call(createHandler(store, () => now), "POST", envelope());
  assert.equal(status, 201);
  assert.match(json.id, /^HBR-[2-9A-HJ-NP-Z]{8}$/);
  assert.deepEqual([...store.blobs.keys()], [`bug-reports/2026-12-13/${json.id}.hbr`]);
  assert.equal(store.blobs.get(`bug-reports/2026-12-13/${json.id}.hbr`)!.length, 200);
});

test("refuses bodies that are not report envelopes", async () => {
  const store = memoryStore();
  const handler = createHandler(store);
  assert.equal((await call(handler, "POST", Buffer.from("{\"hello\":1}"))).status, 400);
  assert.equal((await call(handler, "POST", Buffer.from("HBR1short"))).status, 400);
  const wrongMagic = envelope();
  wrongMagic.write("HBR2");
  assert.equal((await call(handler, "POST", wrongMagic)).status, 400);
  assert.equal(store.blobs.size, 0);
});

test("refuses reports over the size limit", async () => {
  const store = memoryStore();
  const { status } = await call(createHandler(store), "POST", envelope(MAX_BYTES + 1));
  assert.equal(status, 413);
  assert.equal(store.blobs.size, 0);
});

test("limits uploads per address", async () => {
  const store = memoryStore();
  let now = 0;
  const handler = createHandler(store, () => now);
  for (let i = 0; i < 6; i++) {
    assert.equal((await call(handler, "POST", envelope())).status, 201);
  }
  assert.equal((await call(handler, "POST", envelope())).status, 429);
  assert.equal((await call(handler, "POST", envelope(), "198.51.100.1")).status, 201);
  now += 11 * 60 * 1000;
  assert.equal((await call(handler, "POST", envelope())).status, 201);
});

test("reports a storage failure without an ID", async () => {
  const { status, json } = await call(createHandler(memoryStore(true)), "POST", envelope());
  assert.equal(status, 502);
  assert.equal(json.id, undefined);
});

test("answers a health check and refuses other methods", async () => {
  const handler = createHandler(memoryStore());
  assert.equal((await call(handler, "GET")).status, 200);
  assert.equal((await call(handler, "DELETE")).status, 405);
});

test("IDs are random", () => {
  const ids = new Set(Array.from({ length: 200 }, newId));
  assert.equal(ids.size, 200);
});
