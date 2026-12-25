import type { MetadataRoute } from "next";
import { absoluteUrl, PAGES, type PagePath } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGES) as PagePath[]).map((path) => ({
    url: absoluteUrl(path),
    lastModified: PAGES[path].updated,
  }));
}
