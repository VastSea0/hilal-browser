import type { IncomingMessage, ServerResponse } from "node:http";
import { fetchReleases } from "../server/github.js";
import { downloadFor } from "../src/lib/downloads.js";

/** Redirects /android/latest.apk to the newest Android app. */
export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  let location = "https://github.com/VastSea0/hilal-browser/releases";
  try {
    location = downloadFor(await fetchReleases(), "android")!.asset.browser_download_url;
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=900");
  } catch (error) {
    console.error(error);
    res.setHeader("Cache-Control", "no-store");
  }
  res.statusCode = 302;
  res.setHeader("Location", location);
  res.end();
}
