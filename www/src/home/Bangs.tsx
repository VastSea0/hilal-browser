import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

// The bangs Hilal ships with: DEFAULT_BANGS in
// changes/browser/components/hilal/HilalBangs.sys.mjs. Keep the two lists in step.
const SITES: Record<string, { name: string; search: string; home: string }> = {
  google: { name: "Google", search: "https://www.google.com/search?q={query}", home: "https://www.google.com" },
  youtube: { name: "YouTube", search: "https://www.youtube.com/results?search_query={query}", home: "https://www.youtube.com" },
  wikipedia: { name: "Wikipedia", search: "https://en.wikipedia.org/wiki/Special:Search?search={query}", home: "https://www.wikipedia.org" },
  duckduckgo: { name: "DuckDuckGo", search: "https://duckduckgo.com/?q={query}", home: "https://duckduckgo.com" },
  github: { name: "GitHub", search: "https://github.com/search?q={query}", home: "https://github.com" },
  reddit: { name: "Reddit", search: "https://www.reddit.com/search/?q={query}", home: "https://www.reddit.com" },
  amazon: { name: "Amazon", search: "https://www.amazon.com/s?k={query}", home: "https://www.amazon.com" },
  netflix: { name: "Netflix", search: "https://www.netflix.com/search?q={query}", home: "https://www.netflix.com" },
  imdb: { name: "IMDb", search: "https://www.imdb.com/find?q={query}", home: "https://www.imdb.com" },
  translate: { name: "Google Translate", search: "https://translate.google.com/?sl=auto&tl=en&text={query}", home: "https://translate.google.com" },
  twitter: { name: "Twitter", search: "https://twitter.com/search?q={query}", home: "https://twitter.com" },
  x: { name: "X", search: "https://x.com/search?q={query}", home: "https://x.com" },
  maps: { name: "Google Maps", search: "https://www.google.com/maps/search/{query}", home: "https://maps.google.com" },
  bing: { name: "Bing", search: "https://www.bing.com/search?q={query}", home: "https://www.bing.com" },
  yahoo: { name: "Yahoo", search: "https://search.yahoo.com/search?p={query}", home: "https://yahoo.com" },
  ebay: { name: "eBay", search: "https://www.ebay.com/sch/i.html?_nkw={query}", home: "https://www.ebay.com" },
  wolfram: { name: "Wolfram|Alpha", search: "https://www.wolframalpha.com/input?i={query}", home: "https://www.wolframalpha.com" },
  stack: { name: "Stack Overflow", search: "https://stackoverflow.com/search?q={query}", home: "https://stackoverflow.com" },
  twitch: { name: "Twitch", search: "https://www.twitch.tv/search?term={query}", home: "https://www.twitch.tv" },
  pinterest: { name: "Pinterest", search: "https://www.pinterest.com/search/pins/?q={query}", home: "https://www.pinterest.com" },
  spotify: { name: "Spotify", search: "https://open.spotify.com/search/{query}", home: "https://open.spotify.com" },
  steam: { name: "Steam", search: "https://store.steampowered.com/search/?term={query}", home: "https://store.steampowered.com" },
  medium: { name: "Medium", search: "https://medium.com/search?q={query}", home: "https://medium.com" },
  quora: { name: "Quora", search: "https://www.quora.com/search?q={query}", home: "https://www.quora.com" },
  facebook: { name: "Facebook", search: "https://www.facebook.com/search/top/?q={query}", home: "https://www.facebook.com" },
  instagram: { name: "Instagram", search: "https://www.instagram.com/explore/tags/{query}", home: "https://www.instagram.com" },
};

const BANGS: Record<string, keyof typeof SITES> = {
  g: "google", google: "google",
  yt: "youtube", youtube: "youtube",
  w: "wikipedia", wikipedia: "wikipedia", wiki: "wikipedia",
  d: "duckduckgo", duckduckgo: "duckduckgo",
  gh: "github", github: "github",
  r: "reddit", reddit: "reddit",
  a: "amazon", amazon: "amazon",
  n: "netflix", netflix: "netflix",
  imdb: "imdb",
  tr: "translate", translate: "translate",
  tw: "twitter", twitter: "twitter",
  x: "x",
  maps: "maps",
  b: "bing", bing: "bing",
  y: "yahoo", yahoo: "yahoo",
  ebay: "ebay",
  wa: "wolfram", wolfram: "wolfram",
  stack: "stack", so: "stack",
  twitch: "twitch",
  pinterest: "pinterest",
  spotify: "spotify",
  steam: "steam",
  medium: "medium",
  quora: "quora",
  facebook: "facebook", fb: "facebook",
  instagram: "instagram", ig: "instagram",
};

const EXAMPLES = ["!w crescent", "!yt lofi", "!gh firefox", "!maps Kahramanmaraş", "!tr ay ışığı"];

type Result =
  | { kind: "empty" }
  | { kind: "bang"; site: string; url: string; query: string }
  | { kind: "unknown"; bang: string }
  | { kind: "plain" };

// The same parsing as HilalBangs._parseQuery: the first word that starts
// with "!" is the bang, wherever it is, and the rest is the query.
function resolve(input: string): Result {
  const text = input.trim();
  if (!text) return { kind: "empty" };
  const match = /(?:^|\s)!([a-zA-Z0-9_-]+)(?:\s|$)/i.exec(text);
  if (!match) return { kind: "plain" };
  const bang = match[1];
  const query = text.replace(match[0], " ").trim();
  const key = BANGS[bang.toLowerCase()];
  if (!key) return { kind: "unknown", bang };
  const site = SITES[key];
  const url = query ? site.search.replace("{query}", encodeURIComponent(query)) : site.home;
  return { kind: "bang", site: site.name, url, query };
}

export function Bangs() {
  const { t } = useI18n();
  const [value, setValue] = useState("!w crescent");
  const result = useMemo(() => resolve(value), [value]);

  const open = () => {
    if (result.kind === "bang") window.open(result.url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="overflow-x-clip py-16 sm:py-24" aria-labelledby="bangs-title">
      <div className="page grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className="max-w-xl space-y-5">
          <h2 id="bangs-title" className="text-display-md font-[620]">
            {t.bangs.title}
          </h2>
          <p className="text-lead text-on-surface-variant">{t.bangs.lead}</p>
        </div>

        <div className="relative">
          <Shape name="clover8" spin="forward" className="pointer-events-none absolute -end-10 -top-14 hidden h-52 w-52 text-secondary-container opacity-70 sm:block" />
          <div className="relative rounded-[32px] bg-surface-container p-4 sm:p-6">
            <form
              onSubmit={event => {
                event.preventDefault();
                open();
              }}
              className="flex h-14 items-center gap-3 rounded-full bg-surface-high ps-5 pe-2 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-secondary"
            >
              <Icon name="search" className="shrink-0 text-on-surface-variant" width={22} height={22} />
              <input
                value={value}
                onChange={event => setValue(event.target.value)}
                placeholder={t.bangs.placeholder}
                aria-label={t.bangs.placeholder}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-mono text-[15px] text-on-surface outline-none placeholder:text-on-surface-variant"
              />
              <button type="submit" className="icon-btn icon-btn-filled state" aria-label={t.bangs.enter} disabled={result.kind !== "bang"}>
                <Icon name="arrow_forward" className="rtl:-scale-x-100" />
              </button>
            </form>

            <div className="mt-2 min-h-[4.5rem] rounded-[20px] bg-surface-high p-2" aria-live="polite">
              {result.kind === "bang" && (
                <button type="button" onClick={open} className="state flex w-full items-center gap-3 rounded-[14px] p-2 text-start">
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center">
                    <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary-container" />
                    <span className="relative text-title-md font-semibold text-on-primary-container">{result.site[0]}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-lg text-on-surface">
                      {result.query ? t.bangs.searchOn(result.site, result.query) : t.bangs.openSite(result.site)}
                    </span>
                    <span className="block truncate font-mono text-body-sm text-on-surface-variant">{result.url}</span>
                  </span>
                  <Icon name="arrow_outward" size={20} className="shrink-0 text-on-surface-variant rtl:-scale-x-100" />
                </button>
              )}
              {result.kind === "unknown" && <p className="p-3 text-body-md text-on-surface-variant">{t.bangs.unknown(result.bang)}</p>}
              {(result.kind === "plain" || result.kind === "empty") && <p className="p-3 text-body-md text-on-surface-variant">{t.bangs.plain}</p>}
            </div>
            <p className="mt-3 px-2 text-body-sm text-on-surface-variant">{t.bangs.enter}</p>

            <div className="mt-5 flex flex-wrap gap-2" aria-label={t.bangs.examples} role="group">
              {EXAMPLES.map(example => (
                <button key={example} type="button" className="chip state font-mono !text-[13px]" aria-pressed={value === example} onClick={() => setValue(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
