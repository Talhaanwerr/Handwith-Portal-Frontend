import type { MetadataRoute } from "next";
import { apiBase, siteUrl } from "@/lib/seo";

export const revalidate = 3600;

type Title = { id: string; updatedAt?: string };

/** Landing, browse and one entry per game title, read from the library API. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl("/library"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: siteUrl("/library/browse"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
  try {
    const res = await fetch(`${apiBase()}/library/game-titles?limit=200`, {
      next: { revalidate: 3600 },
    });
    const body = (await res.json()) as { data?: { items?: Title[] } };
    for (const t of body.data?.items ?? []) {
      pages.push({
        url: siteUrl(`/library/titles/${t.id}`),
        lastModified: t.updatedAt ? new Date(t.updatedAt) : now,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  } catch {
    // the API being down must not break the sitemap: the two main pages still list
  }
  return pages;
}
