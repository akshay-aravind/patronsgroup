import type { MetadataRoute } from "next";
import { brands, imageSrc } from "@/content/brands";
import { site } from "@/content/site";

/** Every public page, with each brand page listing its photographs for Google Images. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const lastModified = new Date();
  return [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/brands`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    ...brands.map((b) => ({
      url: `${base}/brands/${b.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: b.images.map((img) => `${base}${imageSrc(img, 1600)}`),
    })),
    { url: `${base}/contact`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
