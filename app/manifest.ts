import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/seo";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ScopeKit by Shashwat Shinghal",
    short_name: SITE.name,
    description: PAGES["/"].description,
    start_url: "/",
    display: "browser",
    background_color: "#bcfc48",
    theme_color: "#bcfc48",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
