import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/**
 * Production: everything is crawlable and the sitemap is advertised.
 * Vercel preview deployments (VERCEL_ENV=preview) block all crawling so test builds never show up in Google.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
