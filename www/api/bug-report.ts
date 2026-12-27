import type { IncomingMessage, ServerResponse } from "node:http";
import { randomInt } from "node:crypto";
import { put } from "@vercel/blob";

// Bug reports from Hilal Bug Reporter (reporter/ in this repo). The app
// encrypts the whole report to the maintainer's X25519 key before it sends
// it, so this endpoint only checks the envelope and stores the bytes in
// Vercel Blob. Only the maintainer's private key, kept offline, opens them
// (www/scripts/bug-reports.mjs).

// Vercel functions accept request bodies up to 4.5 MB.
export const MAX_BYTES = 4 * 1024 * 1024;
const MAGIC = Buffer.from("HBR1");
// Magic, ephemeral public key, nonce and the AES-GCM tag.
const MIN_BYTES = MAGIC.length + 32 + 12 + 16;
const ID_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
// Uploads per address in a window, per function instance. Instances are
// short-lived, so this only slows down a single client flooding the store.
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 10 * 60 * 1000;

export interface ReportStore {
  write(path: string, body: Buffer): Promise<void>;
}

const blobStore: ReportStore = {
  async write(path, body) {
    await put(path, body, {
      access: "public",
      contentType: "application/octet-stream",
      // The stored name gets a random suffix, so a report's URL cannot be
      // guessed from its ID.
      addRandomSuffix: true,
    });
  },
};

type Json = Record<string, unknown>;

function send(res: ServerResponse, status: number, body: Json) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function newId() {
  let id = "HBR-";
  for (let i = 0; i < 8; i++) {
    id += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  }
  return id;
}

async function readBody(req: IncomingMessage): Promise<Buffer | null> {
  if (Number(req.headers["content-length"]) > MAX_BYTES) {
    return null;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) {
      return null;
    }
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks);
}

function clientAddress(req: IncomingMessage) {
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
  return first || req.socket?.remoteAddress || "unknown";
}

export function createHandler(store: ReportStore, now: () => number = Date.now) {
  const recent = new Map<string, number[]>();

  function limited(address: string) {
    const since = now() - RATE_WINDOW_MS;
    const times = (recent.get(address) ?? []).filter(t => t > since);
    if (times.length >= RATE_LIMIT) {
      recent.set(address, times);
      return true;
    }
    times.push(now());
    recent.set(address, times);
    return false;
  }

  return async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method == "GET") {
      return send(res, 200, { status: "ok", service: "hilal-bug-report", maxBytes: MAX_BYTES });
    }
    if (req.method != "POST") {
      res.setHeader("Allow", "GET, POST");
      return send(res, 405, { error: "method not allowed" });
    }

    const body = await readBody(req);
    if (body === null) {
      return send(res, 413, { error: "The report is larger than 4 MB. Save it as a file and send that instead." });
    }
    if (body.length < MIN_BYTES || !body.subarray(0, MAGIC.length).equals(MAGIC)) {
      return send(res, 400, { error: "This is not a report made by Hilal Bug Reporter." });
    }
    if (limited(clientAddress(req))) {
      return send(res, 429, { error: "Too many reports in a short time. Please try again in a few minutes." });
    }

    const id = newId();
    const day = new Date(now()).toISOString().slice(0, 10);
    try {
      await store.write(`bug-reports/${day}/${id}.hbr`, body);
    } catch (error) {
      console.error(error);
      return send(res, 502, { error: "The report could not be stored. Please save it as a file instead." });
    }
    return send(res, 201, { id });
  };
}

const handleWithBlob = createHandler(blobStore);

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return send(res, 503, { error: "Bug report uploads are not set up on this server." });
  }
  return handleWithBlob(req, res);
}
