import type { MetadataRoute } from "next";
import { brands } from "@/content/brands";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return [];
  const base = site.url.replace(/\/$/, "");
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, priority: 1 },
    { url: `${base}/brands`, lastModified: now, priority: 0.8 },
    ...brands.map((b) => ({ url: `${base}/brands/${b.slug}`, lastModified: now, priority: 0.8 })),
    { url: `${base}/contact`, lastModified: now, priority: 0.6 },
    { url: `${base}/privacy`, lastModified: now, priority: 0.2 },
  ];
}
