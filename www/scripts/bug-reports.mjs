#!/usr/bin/env node
// Lists, downloads and opens the bug reports Hilal Bug Reporter uploads to
// /api/bug-report. Reports are encrypted to the maintainer's X25519 key, so
// this needs that private key (PKCS#8 PEM) in --key or HILAL_BUG_REPORT_KEY.
// Listing and downloading need BLOB_READ_WRITE_TOKEN, from the environment or
// www/.env.local (`vercel env pull`).
//
//   npm run bug-reports -- list
//   npm run bug-reports -- fetch <HBR-ID|all> [--out dir] [--delete]
//   npm run bug-reports -- decrypt <file.hbr> [--out dir]
//   npm run bug-reports -- selftest

import { createCipheriv, createDecipheriv, createPrivateKey, createPublicKey,
  diffieHellman, generateKeyPairSync, hkdfSync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const MAGIC = Buffer.from("HBR1");
const INFO = Buffer.from("hilal-bug-report v1");
const X25519_SPKI_PREFIX = Buffer.from("302a300506032b656e032100", "hex");
const here = dirname(fileURLToPath(import.meta.url));

function rawPublicKey(key) {
  const publicKey = key.type == "public" ? key : createPublicKey(key);
  return publicKey.export({ type: "spki", format: "der" }).subarray(-32);
}

function deriveKey(shared, ephemeral, recipient) {
  return Buffer.from(hkdfSync("sha256", shared, Buffer.concat([ephemeral, recipient]), INFO, 32));
}

// The same envelope the reporter makes (reporter/src/crypto.rs).
export function seal(recipientRaw, plaintext) {
  const { publicKey, privateKey } = generateKeyPairSync("x25519");
  const ephemeral = rawPublicKey(publicKey);
  const recipient = createPublicKey({ key: Buffer.concat([X25519_SPKI_PREFIX, recipientRaw]), format: "der", type: "spki" });
  const key = deriveKey(diffieHellman({ privateKey, publicKey: recipient }), ephemeral, recipientRaw);
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(MAGIC);
  const body = Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]);
  return Buffer.concat([MAGIC, ephemeral, nonce, body]);
}

export function open(privateKey, envelope) {
  if (envelope.length < 4 + 32 + 12 + 16 || !envelope.subarray(0, 4).equals(MAGIC)) {
    throw new Error("not a Hilal bug report envelope");
  }
  const ephemeral = envelope.subarray(4, 36);
  const nonce = envelope.subarray(36, 48);
  const body = envelope.subarray(48, envelope.length - 16);
  const tag = envelope.subarray(envelope.length - 16);
  const publicKey = createPublicKey({ key: Buffer.concat([X25519_SPKI_PREFIX, ephemeral]), format: "der", type: "spki" });
  const key = deriveKey(diffieHellman({ privateKey, publicKey }), ephemeral, rawPublicKey(privateKey));
  const decipher = createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAAD(MAGIC);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]);
}

function option(args, name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

function privateKey(args) {
  const path = option(args, "--key") || process.env.HILAL_BUG_REPORT_KEY;
  if (!path) {
    throw new Error("Give the private key with --key <file.pem> or HILAL_BUG_REPORT_KEY.");
  }
  return createPrivateKey(readFileSync(resolve(path)));
}

function blobToken() {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return process.env.BLOB_READ_WRITE_TOKEN;
  }
  const envFile = join(here, "..", ".env.local");
  if (existsSync(envFile)) {
    const line = readFileSync(envFile, "utf8").split("\n").find(l => l.startsWith("BLOB_READ_WRITE_TOKEN="));
    if (line) {
      return line.slice("BLOB_READ_WRITE_TOKEN=".length).replace(/^"|"$/g, "");
    }
  }
  throw new Error("Set BLOB_READ_WRITE_TOKEN or run `vercel env pull` in www/.");
}

async function listReports() {
  const { list } = await import("@vercel/blob");
  const token = blobToken();
  const reports = [];
  let cursor;
  do {
    const page = await list({ prefix: "bug-reports/", token, cursor });
    for (const blob of page.blobs) {
      const id = blob.pathname.match(/(HBR-[0-9A-Z]{8})/)?.[1];
      if (id) {
        reports.push({ id, ...blob });
      }
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return reports.sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt));
}

function writeReport(zip, name, out) {
  mkdirSync(out, { recursive: true });
  const file = join(out, `${name}.zip`);
  writeFileSync(file, zip);
  const dir = join(out, name);
  const unzip = spawnSync("unzip", ["-o", "-q", file, "-d", dir]);
  console.log(unzip.status === 0 ? `${name}: ${dir}` : `${name}: ${file}`);
}

async function main() {
  const [command, target, ...rest] = process.argv.slice(2);
  const args = [target, ...rest].filter(Boolean);
  const out = resolve(option(args, "--out") || "bug-reports");

  if (command == "list") {
    for (const r of await listReports()) {
      console.log(`${r.id}  ${r.uploadedAt.toISOString?.() ?? r.uploadedAt}  ${Math.round(r.size / 1024)} KB`);
    }
  } else if (command == "fetch" && target) {
    const key = privateKey(args);
    const { del } = await import("@vercel/blob");
    const reports = (await listReports()).filter(r => target == "all" || r.id == target.toUpperCase());
    if (!reports.length) {
      throw new Error(`No report ${target}.`);
    }
    for (const r of reports) {
      const envelope = Buffer.from(await (await fetch(r.url)).arrayBuffer());
      writeReport(open(key, envelope), r.id, out);
      if (args.includes("--delete")) {
        await del(r.url, { token: blobToken() });
      }
    }
  } else if (command == "decrypt" && target) {
    const name = target.replace(/^.*[\\/]/, "").replace(/\.hbr$/, "");
    writeReport(open(privateKey(args), readFileSync(target)), name, out);
  } else if (command == "selftest") {
    const { privateKey: key } = generateKeyPairSync("x25519");
    const message = randomBytes(5000);
    const envelope = seal(rawPublicKey(key), message);
    if (!open(key, envelope).equals(message)) {
      throw new Error("round trip failed");
    }
    envelope[envelope.length - 1] ^= 1;
    let tampered = false;
    try {
      open(key, envelope);
    } catch {
      tampered = true;
    }
    if (!tampered) {
      throw new Error("a changed envelope was accepted");
    }
    console.log("ok");
  } else {
    console.log("Usage: bug-reports.mjs list | fetch <HBR-ID|all> [--out dir] [--delete] | decrypt <file.hbr> | selftest");
    process.exitCode = 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) == fileURLToPath(import.meta.url)) {
  main().catch(e => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
