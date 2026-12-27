/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { UrlbarUtils } from "moz-src:///browser/components/urlbar/UrlbarUtils.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
  UrlbarResult: "chrome://browser/content/urlbar/UrlbarResult.mjs",
});

// The website (www/src/home/bangList.ts) and the Android app (search/Search.kt)
// have the same list: name, home page, address of a search, bangs.
// prettier-ignore
const SITES = [
  ["Google", "https://www.google.com", "https://www.google.com/search?q=", "g", "google"],
  ["YouTube", "https://www.youtube.com", "https://www.youtube.com/results?search_query=", "yt", "youtube"],
  ["Wikipedia", "https://www.wikipedia.org", "https://en.wikipedia.org/wiki/Special:Search?search=", "w", "wiki", "wikipedia"],
  ["DuckDuckGo", "https://duckduckgo.com", "https://duckduckgo.com/?q=", "d", "ddg", "duckduckgo"],
  ["GitHub", "https://github.com", "https://github.com/search?q=", "gh", "github"],
  ["Reddit", "https://www.reddit.com", "https://www.reddit.com/search/?q=", "r", "reddit"],
  ["Amazon", "https://www.amazon.com", "https://www.amazon.com/s?k=", "a", "amazon"],
  ["Netflix", "https://www.netflix.com", "https://www.netflix.com/search?q=", "n", "netflix"],
  ["IMDb", "https://www.imdb.com", "https://www.imdb.com/find?q=", "imdb"],
  ["Google Translate", "https://translate.google.com", "https://translate.google.com/?sl=auto&tl=en&text=", "tr", "translate"],
  ["Twitter", "https://twitter.com", "https://twitter.com/search?q=", "tw", "twitter"],
  ["X", "https://x.com", "https://x.com/search?q=", "x"],
  ["Google Maps", "https://maps.google.com", "https://www.google.com/maps/search/", "maps"],
  ["Bing", "https://www.bing.com", "https://www.bing.com/search?q=", "b", "bing"],
  ["Yahoo", "https://yahoo.com", "https://search.yahoo.com/search?p=", "y", "yahoo"],
  ["eBay", "https://www.ebay.com", "https://www.ebay.com/sch/i.html?_nkw=", "ebay"],
  ["WolframAlpha", "https://www.wolframalpha.com", "https://www.wolframalpha.com/input?i=", "wa", "wolfram"],
  ["Stack Overflow", "https://stackoverflow.com", "https://stackoverflow.com/search?q=", "so", "stack"],
  ["Twitch", "https://www.twitch.tv", "https://www.twitch.tv/search?term=", "twitch"],
  ["Pinterest", "https://www.pinterest.com", "https://www.pinterest.com/search/pins/?q=", "pinterest"],
  ["Spotify", "https://open.spotify.com", "https://open.spotify.com/search/", "spotify"],
  ["Steam", "https://store.steampowered.com", "https://store.steampowered.com/search/?term=", "steam"],
  ["Medium", "https://medium.com", "https://medium.com/search?q=", "medium"],
  ["Quora", "https://www.quora.com", "https://www.quora.com/search?q=", "quora"],
  ["Facebook", "https://www.facebook.com", "https://www.facebook.com/search/top/?q=", "fb", "facebook"],
  ["Instagram", "https://www.instagram.com", "https://www.instagram.com/explore/tags/", "ig", "instagram"],
].map(([name, home, search, ...bangs]) => ({ name, home, search, bangs }));

/** The user's own bangs are search engines whose keyword starts with "!". */
async function getOwnSites() {
  const engines = await lazy.SearchService.getVisibleEngines();
  return engines.map(engine => ({
    name: engine.name,
    home: engine.searchForm,
    bangs: engine.aliases
      .filter(alias => alias.startsWith("!"))
      .map(alias => alias.slice(1).toLowerCase()),
  }));
}

function makeResult({ name, url, bang, words = "", heuristic }) {
  return new lazy.UrlbarResult({
    type: UrlbarUtils.RESULT_TYPE.KEYWORD,
    source: UrlbarUtils.RESULT_SOURCE.SEARCH,
    heuristic,
    payload: {
      title: words ? `${name}: ${words}` : `${name} (!${bang})`,
      url,
      icon: UrlbarUtils.getIconForUrl(url),
      keyword: `!${bang}`,
      input: `!${bang} ${words}`,
    },
  });
}

function makeSearchResult({ name, search }, bang, words) {
  if (search) {
    const url = search + encodeURIComponent(words);
    return makeResult({ name, url, bang, words, heuristic: true });
  }
  return new lazy.UrlbarResult({
    type: UrlbarUtils.RESULT_TYPE.SEARCH,
    source: UrlbarUtils.RESULT_SOURCE.SEARCH,
    heuristic: true,
    payload: { engine: name, keyword: `!${bang}`, query: words },
  });
}

export const HilalBangs = {
  /**
   * What the address bar offers for a word such as "!w", which sends the other
   * words straight to a site.
   *
   * @param {UrlbarQueryContext} queryContext
   * @returns {Promise<UrlbarResult[]>}
   */
  async getResults({ searchString }) {
    const [match, typed] = searchString.match(/(?:^|\s)!(\S*)(?:\s|$)/) ?? [];
    if (!match) {
      return [];
    }
    const bang = typed.toLowerCase();
    const words = searchString.replace(match, " ").trim();
    const sites = [...(await getOwnSites()), ...SITES];
    const site = sites.find(({ bangs }) => bangs.includes(bang));
    if (words) {
      return site ? [makeSearchResult(site, bang, words)] : [];
    }

    // Without other words, "!" and "!w" show which bangs there are.
    const results = site
      ? [makeResult({ ...site, url: site.home, bang, heuristic: true })]
      : [];
    for (const { name, home, bangs } of sites.filter(other => other != site)) {
      const longer = bangs.find(other => other.startsWith(bang));
      if (longer) {
        results.push(
          makeResult({ name, url: home, bang: longer, heuristic: false })
        );
      }
    }
    return results;
  },
};
