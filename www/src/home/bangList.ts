// The bangs that Hilal ships with: name, home page, address of a search, bangs.
// The same list as in changes/browser/components/hilal/HilalBangs.sys.mjs.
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
];

type Result = { kind: "plain" } | { kind: "unknown"; bang: string } | { kind: "bang"; site: string; url: string; query: string };

// A word with "!" in front is a bang wherever it stands. The rest is the search.
export function resolve(input: string): Result {
  const [match, typed] = input.match(/(?:^|\s)!(\S+)(?:\s|$)/) ?? [];
  if (!match) return { kind: "plain" };
  const site = SITES.find(([, , , ...bangs]) => bangs.includes(typed.toLowerCase()));
  if (!site) return { kind: "unknown", bang: typed };
  const [name, home, search] = site;
  const query = input.replace(match, " ").trim();
  return { kind: "bang", site: name, url: query ? search + encodeURIComponent(query) : home, query };
}
