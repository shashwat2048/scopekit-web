import type { Metadata } from "next";
import { SITE } from "./site";

/** Final titles and descriptions. `updated` feeds the sitemap: change it when the page's content changes. */
export const PAGES = {
  "/": {
    name: "ScopeKit",
    title: "ScopeKit by Shashwat Shinghal: bug checks for AI coding agents",
    description:
      "ScopeKit is a free, open-source toolkit by Shashwat Shinghal. It reminds AI coding agents such as Claude Code, Cursor and Codex to look for related bugs.",
    updated: "2026-12-25",
  },
  "/benchmarks": {
    name: "Benchmarks",
    title: "ScopeKit benchmarks: 34 of 35 related bugs caught",
    description:
      "ScopeKit on small test apps, using Claude Code with Haiku 5.5: 34 of 35 related checks passed, against 0 of 35 without it. See every session.",
    updated: "2026-12-25",
  },
  "/story": {
    name: "The story",
    title: "The story behind ScopeKit, by Shashwat Shinghal",
    description:
      "How a personal Cursor setup became ScopeKit, a toolkit that helps AI coding agents catch related bugs. The story, told by Shashwat Shinghal.",
    updated: "2026-12-25",
  },
  "/shashwat-shinghal": {
    name: "Shashwat Shinghal",
    title: "Shashwat Shinghal, software engineer and creator of ScopeKit",
    description:
      "Shashwat Shinghal is a software engineer who works on backend systems. Creator of ScopeKit, an open-source toolkit for AI coding agents. On YouTube as Shashwat Ships.",
    updated: "2026-12-25",
  },
} as const;

export type PagePath = keyof typeof PAGES;

export const absoluteUrl = (path: string) => (path === "/" ? SITE.url : `${SITE.url}${path}`);

/** Root layout only: `export const metadata = rootMetadata`. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: PAGES["/"].title,
  description: PAGES["/"].description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author, url: absoluteUrl("/shashwat-shinghal") }],
  creator: SITE.author,
  publisher: SITE.author,
  verification: {
    // Shows Google Search Console who runs the site. It is public, and so is the matching file in public/. Keep both.
    google: process.env.GOOGLE_SITE_VERIFICATION ?? "h7EtCPDnSokLBIVxUToNzY97oRUoze7Mck2g1k3ulvA",
    ...(process.env.BING_SITE_VERIFICATION && {
      other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION },
    }),
  },
};

/** The home page in a shared link. */
const HOME_SHARE = {
  title: "Your agent fixed the bug. Which one? | ScopeKit",
  description:
    "A free checklist that sends AI coding agents looking for the related bugs nobody reported. Play the bug hunt and find all five.",
};

/** Each page: `export const metadata = pageMetadata("/story")`. The images come from opengraph-image.tsx. */
export function pageMetadata(path: PagePath): Metadata {
  const { title, description } = PAGES[path];
  const url = absoluteUrl(path);
  // A link in a chat has to make people curious. A search result has to say what the thing is.
  const share = path === "/" ? HOME_SHARE : { title, description };
  const shared = { ...share, url, siteName: SITE.name, locale: "en_US" };
  const openGraph: Metadata["openGraph"] =
    path === "/story"
      ? { ...shared, type: "article", authors: [absoluteUrl("/shashwat-shinghal")] }
      : path === "/shashwat-shinghal"
        ? { ...shared, type: "profile", firstName: "Shashwat", lastName: "Shinghal" }
        : { ...shared, type: "website" };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph,
    twitter: { card: "summary_large_image", ...share },
  };
}
