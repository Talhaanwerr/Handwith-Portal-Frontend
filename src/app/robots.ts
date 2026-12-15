import type { MetadataRoute } from "next";
import { SITE_BASE, SITE_ORIGIN } from "@/lib/seo";

/** "/library/x" as a path on the public host ("/x" on library.* hosts). */
const at = (p: string) => `${SITE_BASE}${p.replace(/^\/library/, "")}` || "/";

/** Only the public library (landing, browse, game pages) is for search engines. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [at("/library"), at("/library/browse"), at("/library/titles/"), "/landing/"],
        disallow: [
          "/api/",
          at("/library/login"),
          at("/library/register"),
          at("/library/profile"),
          at("/library/dashboard"),
          at("/library/history"),
          at("/library/report"),
          at("/library/children"),
          at("/library/setup-child"),
          at("/library/verify-email"),
          at("/library/lesson/"),
          at("/library/game/"),
        ],
      },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
