import type { Release } from "../src/lib/downloads.js";

const API = "https://api.github.com";

// The aliases give the fields the names they have in the REST API.
const QUERY = `{
  repository(owner: "VastSea0", name: "hilal-browser") {
    releases(first: 100, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes {
        tag_name: tagName
        published_at: publishedAt
        html_url: url
        prerelease: isPrerelease
        draft: isDraft
        assets: releaseAssets(first: 50) {
          nodes { name size digest browser_download_url: downloadUrl download_count: downloadCount }
        }
      }
    }
  }
}`;

/**
 * Hilal's releases, newest first. GitHub's REST API leaves some of them out, so
 * it only fills in when there is no token for GraphQL or the token has expired.
 */
export async function fetchReleases(): Promise<Release[]> {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      return await fetchWithGraphQL(token);
    } catch (error) {
      console.error("GitHub's GraphQL API failed", error);
    }
  }
  return request("/repos/VastSea0/hilal-browser/releases?per_page=100");
}

async function fetchWithGraphQL(token: string): Promise<Release[]> {
  const { data, errors } = await request("/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: QUERY }),
  });
  if (!data?.repository) {
    throw new Error(JSON.stringify(errors));
  }
  type Node = Omit<Release, "assets"> & { draft: boolean; assets: { nodes: Release["assets"] } };
  return data.repository.releases.nodes
    .filter(({ draft }: Node) => !draft)
    .map(({ draft, assets, ...release }: Node) => ({ ...release, assets: assets.nodes }));
}

async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(API + path, init);
  if (!response.ok) {
    throw new Error(`${path}: ${response.status}`);
  }
  return response.json();
}
