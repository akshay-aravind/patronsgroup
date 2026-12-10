import type { Metadata } from "next";
import type { Brand } from "@/content/brands";
import { brands, imageSrc } from "@/content/brands";
import { site } from "@/content/site";

/** Absolute URL for a site path, e.g. abs("/brands") → https://www.patronsgroupinternational.com/brands */
export const abs = (path = "/") => `${site.url}${path === "/" ? "/" : path}`;

/** Stable schema.org ids so every page's JSON-LD points at the same organisation and website. */
export const orgId = `${site.url}/#organization`;
export const websiteId = `${site.url}/#website`;
/** A brand with its own website uses that site's id, so both sites describe one and the same organisation. */
export const brandId = (b: Pick<Brand, "slug" | "website">) =>
  b.website ? `${b.website.replace(/\/$/, "")}/#organization` : `${abs(`/brands/${b.slug}`)}#organization`;

export const logoUrl = `${site.url}/icons/icon-512.png`;

/**
 * Page metadata with canonical URL, Open Graph and Twitter card. Next replaces (not merges) a parent's
 * openGraph object, so every page passes the full set here. Without `image`, the site-wide
 * app/opengraph-image.tsx is used.
 */
export function pageMeta({
  path,
  title,
  description,
  image,
  absoluteTitle = false,
}: {
  path: string;
  title: string;
  description: string;
  image?: { url: string; alt: string; width?: number; height?: number };
  absoluteTitle?: boolean;
}): Metadata {
  const full = absoluteTitle ? title : `${title} — ${site.name}`;
  // A page's openGraph replaces the layout's, which drops the inherited share card, so name it explicitly.
  const images = [image ?? { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name} — ${site.tagline}` }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: "en_AE", url: path, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so it can never close the tag. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** The group, its website, and its seven brands, emitted once from the root layout. */
export const groupGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": orgId,
      name: site.name,
      alternateName: site.shortName,
      url: abs("/"),
      logo: { "@type": "ImageObject", url: logoUrl, width: 512, height: 512 },
      image: logoUrl,
      slogan: site.tagline,
      description: site.description,
      email: site.contact.email,
      telephone: site.contact.phone,
      address: { "@type": "PostalAddress", addressLocality: site.contact.city, addressRegion: site.contact.city, addressCountry: "AE" },
      contactPoint: [
        { "@type": "ContactPoint", contactType: "customer service", telephone: site.contact.phone, email: site.contact.email, areaServed: "AE", availableLanguage: ["English", "Arabic"] },
      ],
      subOrganization: brands.map((b) => ({ "@id": brandId(b) })),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: abs("/"),
      name: site.name,
      alternateName: site.shortName,
      inLanguage: "en",
      publisher: { "@id": orgId },
    },
  ],
};

/** One brand, as an organisation that belongs to the group. */
export function brandGraph(b: Brand) {
  const url = abs(`/brands/${b.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": brandId(b),
        name: b.name,
        // "Patro Build" is also written "PatroBuild"; both spellings should find the brand.
        ...(b.name.includes(" ") ? { alternateName: b.name.replace(/\s+/g, "") } : {}),
        description: b.summary,
        slogan: b.tagline,
        url: b.website ?? url,
        image: `${site.url}${imageSrc(b.images[0], 1600)}`,
        ...(b.enquiryEmail ? { email: b.enquiryEmail } : {}),
        knowsAbout: b.offerings,
        parentOrganization: { "@id": orgId },
      },
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `${b.name} — ${b.sector}`,
        description: b.summary,
        isPartOf: { "@id": websiteId },
        about: { "@id": brandId(b) },
        primaryImageOfPage: `${site.url}${imageSrc(b.images[0], 1600)}`,
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.shortName, item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Brands", item: abs("/brands") },
          { "@type": "ListItem", position: 3, name: b.name, item: url },
        ],
      },
    ],
  };
}
