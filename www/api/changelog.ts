import type { IncomingMessage, ServerResponse } from "node:http";
import { fetchLiveChangelogFeed } from "../server/github.js";

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
) {
  try {
    const feed = await fetchLiveChangelogFeed(50, 100);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=600");
    res.end(
      JSON.stringify({
        source: "github",
        generatedAt: new Date().toISOString(),
        ...feed,
      })
    );
  } catch {
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(
      JSON.stringify({
        source: "error",
        generatedAt: new Date().toISOString(),
        totalCommits: null,
        releases: [],
        commits: [],
      })
    );
  }
}
