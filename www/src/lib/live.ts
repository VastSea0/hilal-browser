import { useEffect, useState } from "react";
import { CONTRIBUTORS_DATA, type ContributorItem } from "../data/contributorsData";
import { fetchGithubContributors, mergeContributors } from "../utils/github";
import { useReleases } from "./releases";

export interface EsrStatus {
  tag: string;
  hilal: string;
  mozilla: string;
  current: boolean;
}

const strip = (v: string) => v.replace(/esr$/, "");

// Compares the Firefox ESR of the latest Hilal release (its upstream.lock)
// with Mozilla's latest ESR, so visitors can see how current Hilal is.
export function useEsrStatus(): EsrStatus | null {
  const { latestDesktop, releases } = useReleases();
  const tag = releases.find(r => /^v\d/.test(r.tag_name) && !r.prerelease && !r.draft)?.tag_name ?? latestDesktop?.tag_name;
  const [status, setStatus] = useState<EsrStatus | null>(null);

  useEffect(() => {
    if (!tag) return;
    let active = true;
    Promise.all([
      fetch("https://product-details.mozilla.org/1.0/firefox_versions.json").then(r => (r.ok ? r.json() : null)),
      fetch(`https://raw.githubusercontent.com/VastSea0/hilal-browser/${encodeURIComponent(tag)}/upstream.lock`).then(r =>
        r.ok ? r.text() : null
      ),
    ])
      .then(([mozillaData, lock]) => {
        const mozilla: string = mozillaData?.FIREFOX_ESR || "";
        const hilal = lock ? /firefox_version\s*=\s*"([^"]+)"/.exec(lock)?.[1] : undefined;
        if (!active || !mozilla || !hilal) return;
        setStatus({ tag, hilal: strip(hilal), mozilla: strip(mozilla), current: hilal === mozilla });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tag]);

  return status;
}

export function useContributors(): ContributorItem[] {
  const [live, setLive] = useState<ContributorItem[] | null>(null);
  useEffect(() => {
    let active = true;
    fetchGithubContributors(CONTRIBUTORS_DATA).then(list => {
      if (active) setLive(list);
    });
    return () => {
      active = false;
    };
  }, []);
  return mergeContributors(CONTRIBUTORS_DATA, live).filter(person => !/\[bot\]$/i.test(person.username));
}
