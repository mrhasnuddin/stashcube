import type { MetadataRoute } from "next";
import { allItems, getChangelog, groupsWithCategories } from "@/lib/content";
import { allPacks } from "@/lib/packs";
import { SITE_URL as base } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const items = allItems();
  const packs = allPacks();
  const latest = items.map((i) => i.addedAt).sort().at(-1);
  const changelogDate = getChangelog()[0]?.date ?? latest;

  return [
    { url: `${base}/`, lastModified: latest, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/packs`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    ...packs.map((p) => ({
      url: `${base}/packs/${p.slug}`,
      lastModified: latest,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    { url: `${base}/agents`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/new`, lastModified: latest, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/changelog`, lastModified: changelogDate, changeFrequency: "weekly", priority: 0.5 },
    { url: `${base}/about`, lastModified: changelogDate, changeFrequency: "monthly", priority: 0.5 },
    ...groupsWithCategories().flatMap((g) =>
      g.categories.map((c) => ({
        url: `${base}/c/${c.slug}`,
        lastModified: latest,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      })),
    ),
    ...items.map((i) => ({
      url: `${base}/item/${i.slug}`,
      lastModified: i.addedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
