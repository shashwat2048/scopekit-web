function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    "http://localhost:3000";
  // Vercel gives a bare host name.
  return new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`).origin;
}

/**
 * Read SITE.url in Server Components only. In the browser the Vercel variable
 * does not exist, so it would fall back to localhost.
 */
export const SITE = {
  name: "ScopeKit",
  url: siteUrl(),
  github: "https://github.com/shashwat2048/scopekit",
  githubProfile: "https://github.com/shashwat2048",
  agensi: "https://agensi.io/skills/scopekit",
  youtube: "https://www.youtube.com/@shashwatshinghal2048",
  release: "https://github.com/shashwat2048/scopekit/releases/tag/v2.1.4",
  author: "Shashwat Shinghal",
  version: "2.1.4",
} as const;
