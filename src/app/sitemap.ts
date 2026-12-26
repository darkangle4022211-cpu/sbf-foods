import type { MetadataRoute } from "next";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { getActiveBranches } from "@/lib/menu/query";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/track`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  if (hasSupabaseAdminConfig()) {
    try {
      const branches = await getActiveBranches();
      for (const b of branches) {
        entries.push({
          url: `${siteUrl}/?branch=${encodeURIComponent(b.slug)}`,
          lastModified: new Date(),
          changeFrequency: "daily",
          priority: 0.8,
        });
      }
    } catch {
      // Ignore DB error during static build
    }
  }

  return entries;
}
