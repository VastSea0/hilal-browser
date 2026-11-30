export interface ReleaseAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
  content_type?: string;
  digest?: string;
  download_count?: number;
}

export interface ReleaseSummary {
  id: number;
  tag_name: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  draft?: boolean;
  prerelease?: boolean;
  assets: ReleaseAsset[];
}

export interface UpdateManifestEntry {
  platform: string;
  target?: string | string[];
  url: string;
  hashFunction?: string;
  hashValue: string;
  size: number;
  type?: string;
  displayVersion?: string;
  firefoxVersion?: string;
  appVersion?: string;
  platformVersion?: string;
  buildID?: string;
  detailsURL?: string;
  actions?: string;
}

export interface UpdateManifest {
  schema?: number;
  version?: string;
  displayVersion?: string;
  firefoxVersion?: string;
  appVersion?: string;
  platformVersion?: string;
  buildID?: string;
  channel?: string;
  detailsURL?: string;
  actions?: string;
  updates?: UpdateManifestEntry[];
  platforms?: Record<string, Omit<UpdateManifestEntry, "platform">>;
}

const GITHUB_API = "https://api.github.com";

export function getRepository(): string {
  return process.env.HILAL_UPDATE_REPO || "VastSea0/hilal-browser";
}

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Hilal-Browser-Update-Service",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

/**
 * Lists releases, newest first. GitHub's REST release list leaves out releases
 * that github-actions[bot] created (most desktop builds), so with a token the
 * list comes from GraphQL, which returns all of them. REST stays as the
 * fallback.
 */
export async function fetchGithubReleases(limit = 10): Promise<ReleaseSummary[]> {
  if (process.env.GITHUB_TOKEN) {
    try {
      return await fetchGithubReleasesGraphQL(limit);
    } catch (error) {
      console.error("GraphQL release list failed, using REST", error);
    }
  }
  return fetchGithubReleasesRest(limit);
}

const RELEASES_QUERY = `
  query ($owner: String!, $name: String!, $limit: Int!) {
    repository(owner: $owner, name: $name) {
      releases(first: $limit, orderBy: { field: CREATED_AT, direction: DESC }) {
        nodes {
          databaseId
          tagName
          name
          publishedAt
          createdAt
          description
          url
          isDraft
          isPrerelease
          releaseAssets(first: 50) {
            nodes { name size downloadUrl contentType downloadCount digest }
          }
        }
      }
    }
  }
`;

async function fetchGithubReleasesGraphQL(limit: number): Promise<ReleaseSummary[]> {
  const [owner, name] = getRepository().split("/");
  const response = await fetch(`${GITHUB_API}/graphql`, {
    method: "POST",
    headers: { ...githubHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: RELEASES_QUERY,
      variables: { owner, name, limit: Math.min(limit, 100) },
    }),
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: ${response.status}`);
  }
  const data = await response.json();
  const nodes = data?.data?.repository?.releases?.nodes;
  if (!Array.isArray(nodes)) {
    throw new Error(
      `GitHub GraphQL returned no releases: ${JSON.stringify(data?.errors ?? data)}`
    );
  }
  // Drafts must not appear on the public site; the REST endpoint never
  // returns them, so keep the GraphQL path consistent.
  return nodes
    .filter((node: any) => !node.isDraft)
    .map((node: any) =>
      normalizeRelease({
        id: node.databaseId,
        tag_name: node.tagName,
        name: node.name,
        published_at: node.publishedAt || node.createdAt,
        body: node.description,
        html_url: node.url,
        draft: node.isDraft,
        prerelease: node.isPrerelease,
        // GraphQL has no numeric asset ids; derive unique ones for UI keys.
        assets: (node.releaseAssets?.nodes || []).map((asset: any, index: number) => ({
          id: Number(node.databaseId || 0) * 1000 + index + 1,
          name: asset.name,
          size: asset.size,
          browser_download_url: asset.downloadUrl,
          content_type: asset.contentType,
          digest: asset.digest,
          download_count: Number(asset.downloadCount || 0),
        })),
      })
    );
}

async function fetchGithubReleasesRest(limit: number): Promise<ReleaseSummary[]> {
  const repo = getRepository();
  const response = await fetch(
    `${GITHUB_API}/repos/${repo}/releases?per_page=${limit}`,
    { headers: githubHeaders() }
  );
  if (!response.ok) {
    throw new Error(`GitHub releases request failed: ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }
  return data.map(normalizeRelease);
}

/** Android releases share the repository; their tags start with "android-" or "mobile-". */
export function isAndroidRelease(release: ReleaseSummary): boolean {
  return /^(android|mobile)-/.test(release.tag_name);
}

/** Newest desktop release, for the desktop updater. Android releases are skipped. */
export async function fetchLatestRelease(): Promise<ReleaseSummary | null> {
  const releases = await fetchGithubReleases(30);
  const includePrerelease = process.env.HILAL_UPDATE_INCLUDE_PRERELEASES === "1";
  return (
    releases.find(
      release =>
        !release.draft &&
        !isAndroidRelease(release) &&
        (includePrerelease || !release.prerelease)
    ) || null
  );
}

/** Newest stable release that ships an APK. */
export async function fetchLatestAndroidApk(): Promise<{ release: ReleaseSummary; apk: ReleaseAsset } | null> {
  const releases = await fetchGithubReleases(30);
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const apk = release.assets.find(asset => asset.name.toLowerCase().endsWith(".apk"));
    if (apk) return { release, apk };
  }
  return null;
}

export function normalizeRelease(item: any): ReleaseSummary {
  return {
    id: Number(item.id || 0),
    tag_name: String(item.tag_name || ""),
    name: String(item.name || item.tag_name || ""),
    published_at: String(item.published_at || item.created_at || ""),
    body: String(item.body || ""),
    html_url: String(item.html_url || ""),
    draft: Boolean(item.draft),
    prerelease: Boolean(item.prerelease),
    assets: Array.isArray(item.assets)
      ? item.assets.map((asset: any) => ({
          id: Number(asset.id || 0),
          name: String(asset.name || ""),
          size: Number(asset.size || 0),
          browser_download_url: String(asset.browser_download_url || ""),
          content_type: asset.content_type
            ? String(asset.content_type)
            : undefined,
          digest: asset.digest ? String(asset.digest) : undefined,
          download_count: Number(asset.download_count || 0),
        }))
      : [],
  };
}

export function findUpdateManifestAsset(
  release: ReleaseSummary
): ReleaseAsset | null {
  const configured = process.env.HILAL_UPDATE_MANIFEST_ASSET;
  if (configured) {
    const exact = release.assets.find(asset => asset.name === configured);
    if (exact) {
      return exact;
    }
  }

  return (
    release.assets.find(asset =>
      /(^|[-_.])updates?(-manifest)?\.json$/i.test(asset.name)
    ) ||
    release.assets.find(asset =>
      /(^|[-_.])update-manifest\.json$/i.test(asset.name)
    ) ||
    null
  );
}

export interface ChangelogCommitSummary {
  hash: string;
  shortHash: string;
  author: string;
  authorLogin?: string;
  date: string;
  subject: string;
  body: string;
  githubUrl: string;
}

export interface ChangelogReleaseSummary {
  id: number;
  tag_name: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  tag_commit_sha?: string;
}

export interface LiveChangelogFeed {
  totalCommits: number | null;
  releases: ChangelogReleaseSummary[];
  commits: ChangelogCommitSummary[];
}

const CHANGELOG_QUERY = `
  query ($owner: String!, $name: String!, $releaseLimit: Int!, $commitLimit: Int!) {
    repository(owner: $owner, name: $name) {
      releases(first: $releaseLimit, orderBy: { field: CREATED_AT, direction: DESC }) {
        nodes {
          databaseId
          tagName
          name
          publishedAt
          createdAt
          description
          url
          isDraft
          isPrerelease
          tagCommit {
            oid
            committedDate
          }
        }
      }
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: $commitLimit) {
              totalCount
              nodes {
                oid
                abbreviatedOid
                messageHeadline
                messageBody
                committedDate
                url
                author {
                  name
                  user {
                    login
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

/**
 * Fetches live releases (with their tagged commit SHAs) and the latest commits on main
 * so the website changelog stays current without rebuilding or manual edits.
 */
export async function fetchLiveChangelogFeed(
  releaseLimit = 50,
  commitLimit = 100
): Promise<LiveChangelogFeed> {
  if (process.env.GITHUB_TOKEN) {
    try {
      return await fetchLiveChangelogGraphQL(releaseLimit, commitLimit);
    } catch (error) {
      console.error("GraphQL changelog feed failed, using REST", error);
    }
  }
  return fetchLiveChangelogRest(releaseLimit, commitLimit);
}

async function fetchLiveChangelogGraphQL(
  releaseLimit: number,
  commitLimit: number
): Promise<LiveChangelogFeed> {
  const [owner, name] = getRepository().split("/");
  const response = await fetch(`${GITHUB_API}/graphql`, {
    method: "POST",
    headers: { ...githubHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: CHANGELOG_QUERY,
      variables: {
        owner,
        name,
        releaseLimit: Math.min(releaseLimit, 100),
        commitLimit: Math.min(commitLimit, 100),
      },
    }),
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL changelog request failed: ${response.status}`);
  }
  const data = await response.json();
  const repoNode = data?.data?.repository;
  if (!repoNode) {
    throw new Error(`GitHub GraphQL returned no repository: ${JSON.stringify(data?.errors ?? data)}`);
  }

  const releaseNodes = Array.isArray(repoNode.releases?.nodes) ? repoNode.releases.nodes : [];
  const history = repoNode.defaultBranchRef?.target?.history;
  const commitNodes = Array.isArray(history?.nodes) ? history.nodes : [];

  const releases: ChangelogReleaseSummary[] = releaseNodes
    .filter((node: any) => node && !node.isDraft)
    .map((node: any) => ({
      id: Number(node.databaseId || 0),
      tag_name: String(node.tagName || ""),
      name: String(node.name || node.tagName || ""),
      published_at: String(node.publishedAt || node.tagCommit?.committedDate || node.createdAt || ""),
      body: String(node.description || ""),
      html_url: String(node.url || ""),
      draft: Boolean(node.isDraft),
      prerelease: Boolean(node.isPrerelease),
      tag_commit_sha: node.tagCommit?.oid ? String(node.tagCommit.oid) : undefined,
    }));

  const commits: ChangelogCommitSummary[] = commitNodes
    .filter((node: any) => node && node.oid)
    .map((node: any) => ({
      hash: String(node.oid),
      shortHash: String(node.abbreviatedOid || String(node.oid).slice(0, 7)),
      author: String(node.author?.name || node.author?.user?.login || ""),
      authorLogin: node.author?.user?.login ? String(node.author.user.login) : undefined,
      date: String(node.committedDate || ""),
      subject: String(node.messageHeadline || ""),
      body: String(node.messageBody || "").trim(),
      githubUrl: String(node.url || `https://github.com/${owner}/${name}/commit/${node.oid}`),
    }));

  return {
    totalCommits: typeof history?.totalCount === "number" ? history.totalCount : null,
    releases,
    commits,
  };
}

async function fetchLiveChangelogRest(
  releaseLimit: number,
  commitLimit: number
): Promise<LiveChangelogFeed> {
  const repo = getRepository();
  const headers = githubHeaders();
  const [relRes, comRes, tagRes] = await Promise.all([
    fetch(`${GITHUB_API}/repos/${repo}/releases?per_page=${Math.min(releaseLimit, 100)}`, { headers }),
    fetch(`${GITHUB_API}/repos/${repo}/commits?per_page=${Math.min(commitLimit, 100)}`, { headers }),
    fetch(`${GITHUB_API}/repos/${repo}/tags?per_page=100`, { headers }),
  ]);

  if (!relRes.ok && !comRes.ok) {
    throw new Error(`GitHub REST changelog request failed: ${relRes.status} / ${comRes.status}`);
  }

  const relJson = relRes.ok ? await relRes.json() : [];
  const comJson = comRes.ok ? await comRes.json() : [];
  const tagJson = tagRes.ok ? await tagRes.json() : [];

  const tagShaMap = new Map<string, string>();
  if (Array.isArray(tagJson)) {
    for (const t of tagJson) {
      if (t?.name && t?.commit?.sha) {
        tagShaMap.set(String(t.name), String(t.commit.sha));
      }
    }
  }

  const releases: ChangelogReleaseSummary[] = Array.isArray(relJson)
    ? relJson
        .filter((item: any) => item && !item.draft)
        .map((item: any) => {
          const tagName = String(item.tag_name || "");
          return {
            id: Number(item.id || 0),
            tag_name: tagName,
            name: String(item.name || tagName),
            published_at: String(item.published_at || item.created_at || ""),
            body: String(item.body || ""),
            html_url: String(item.html_url || ""),
            draft: Boolean(item.draft),
            prerelease: Boolean(item.prerelease),
            tag_commit_sha: tagShaMap.get(tagName),
          };
        })
    : [];

  const commits: ChangelogCommitSummary[] = Array.isArray(comJson)
    ? comJson
        .filter((item: any) => item && item.sha)
        .map((item: any) => {
          const fullMessage = String(item.commit?.message || "");
          const nl = fullMessage.indexOf("\n");
          const subject = (nl >= 0 ? fullMessage.slice(0, nl) : fullMessage).trim();
          const body = nl >= 0 ? fullMessage.slice(nl + 1).trim() : "";
          const sha = String(item.sha);
          return {
            hash: sha,
            shortHash: sha.slice(0, 7),
            author: String(item.commit?.author?.name || item.author?.login || ""),
            authorLogin: item.author?.login ? String(item.author.login) : undefined,
            date: String(item.commit?.committer?.date || item.commit?.author?.date || ""),
            subject,
            body,
            githubUrl: String(item.html_url || `https://github.com/${repo}/commit/${sha}`),
          };
        })
    : [];

  return {
    totalCommits: null,
    releases,
    commits,
  };
}

export async function fetchJsonAsset<T>(asset: ReleaseAsset): Promise<T> {
  const response = await fetch(asset.browser_download_url, {
    headers: {
      Accept: "application/octet-stream",
      "User-Agent": "Hilal-Browser-Update-Service",
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub asset request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}
