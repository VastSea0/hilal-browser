import type { IncomingMessage, ServerResponse } from "node:http";
import { fetchReleases } from "../server/github.js";

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    const releases = await fetchReleases();
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.end(JSON.stringify({ releases }));
  } catch (error) {
    console.error(error);
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ releases: [] }));
  }
}
