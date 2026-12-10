import media from "./generated/media.json";

/**
 * The seven brands. Everything the site shows about a brand comes from here, so
 * adding an eighth brand is: add an entry, add its photos to scripts/manifest.mjs,
 * run `npm run assets`. Copy follows the group's website brief; palettes and
 * wordmarks are proposals until each brand's approved logo and colours arrive.
 */

export type Capability = "manufacturing" | "sourcing" | "supply" | "b2b";
export type AreaId = "industrial" | "fashion" | "commerce";

export type BrandImage = {
  base: string;
  widths: number[];
  w: number;
  h: number;
  alt: string;
  /** shape of its tile on the globe, or null when it only appears on the brand page */
  globe: "wide" | "tall" | null;
  /** x, y, w, h of its tile image in the globe atlas */
  rect: [number, number, number, number] | null;
  credit: string | null;
};

export type Brand = {
  slug: string;
  index: string;
  name: string;
  /** Industry label shown under the name. */
  sector: string;
  tagline: string;
  summary: string;
  offerings: string[];
  /** Who the brand serves — kept to what the brief states. */
  audience: string;
  capabilities: Capability[];
  area: AreaId;
  /** Where the brand is heading, from section 9 of the brief. */
  outlook: string;
  palette: {
    accent: string;
    /** Background of the brand's world in the universe and on its page. */
    world: string;
    ink: string;
    theme: "light" | "dark";
  };
  wordmark: "grotesk" | "grotesk-caps" | "display-serif" | "rounded" | "couture" | "couture-italic";
  website: string | null;
  enquiryEmail: string | null;
  images: BrandImage[];
};

const img = media.brands as Record<string, BrandImage[]>;

export const brands: Brand[] = [
  {
    slug: "patro-pack",
    index: "01",
    name: "Patro Pack",
    sector: "Packaging",
    tagline: "Packaging, made to measure.",
    summary:
      "Customised packaging solutions — corrugated box manufacturing and trading, printed cartons, export packaging, food packaging and commercial packaging.",
    offerings: ["Corrugated box manufacturing & trading", "Printed cartons", "Export packaging", "Food packaging", "Commercial packaging"],
    audience: "Manufacturers, exporters, food businesses and commercial customers that need packaging built around their product.",
    capabilities: ["manufacturing", "supply"],
    area: "industrial",
    outlook: "Dedicated product pages and an enquiry workflow for every packaging line.",
    palette: { accent: "#A8673A", world: "#EFE5D6", ink: "#2A1C12", theme: "light" },
    wordmark: "grotesk",
    website: null,
    enquiryEmail: "info@patropack.com",
    images: img["patro-pack"],
  },
  {
    slug: "patro-build",
    index: "02",
    name: "Patro Build",
    sector: "Construction products",
    tagline: "Materials that keep projects moving.",
    summary:
      "Construction-related products — building-material sourcing, procurement, product supply and solutions for the construction industry.",
    offerings: ["Building-material sourcing", "Procurement", "Product supply", "Construction-industry solutions"],
    audience: "Contractors, developers and construction-industry buyers.",
    capabilities: ["sourcing", "supply"],
    area: "industrial",
    outlook: "Dedicated product and service pages with a project enquiry workflow.",
    palette: { accent: "#E0612C", world: "#ECE9E3", ink: "#171918", theme: "light" },
    wordmark: "grotesk-caps",
    website: "https://www.patrobuild.com",
    enquiryEmail: "info@patrobuild.com",
    images: img["patro-build"],
  },
  {
    slug: "patro-forms",
    index: "03",
    name: "Patro Forms",
    sector: "Uniforms & workwear",
    tagline: "Uniforms with a sense of identity.",
    summary:
      "Uniform manufacturing and supply — corporate uniforms, industrial and professional workwear, customised apparel and distribution.",
    offerings: ["Corporate uniforms", "Industrial workwear", "Professional workwear", "Customised apparel", "Distribution"],
    audience: "Organisations that dress their teams — corporate, industrial, hospitality, healthcare, aviation and education.",
    capabilities: ["manufacturing", "supply"],
    area: "industrial",
    outlook: "Dedicated product and service pages with a uniform enquiry workflow.",
    palette: { accent: "#C99A6B", world: "#0F1013", ink: "#F4F2EE", theme: "dark" },
    wordmark: "display-serif",
    website: null,
    enquiryEmail: "info@patroforms.com",
    images: img["patro-forms"],
  },
  {
    slug: "stockeom",
    index: "04",
    name: "Stockeom",
    sector: "B2B stationery",
    tagline: "Stationery supply, at business scale.",
    summary: "B2B stationery supply — office stationery, school supplies, commercial stationery and wholesale procurement.",
    offerings: ["Office stationery", "School supplies", "Commercial stationery", "Wholesale procurement"],
    audience: "Offices, schools and commercial buyers purchasing stationery in volume.",
    capabilities: ["supply", "b2b"],
    area: "industrial",
    outlook: "Dedicated product pages and a wholesale enquiry workflow.",
    palette: { accent: "#2D4FC4", world: "#EAECF2", ink: "#121A33", theme: "light" },
    wordmark: "rounded",
    website: null,
    enquiryEmail: null,
    images: img.stockeom,
  },
  {
    slug: "inoorah",
    index: "05",
    name: "Inoorah",
    sector: "Abaya — modest fashion",
    tagline: "Modest fashion, quietly confident.",
    summary: "An abaya clothing brand dedicated to modest fashion, with its own collections and an independent fashion identity.",
    offerings: ["Abayas", "Modest fashion", "Dedicated collections"],
    audience: "Women who choose modest fashion with a considered, contemporary point of view.",
    capabilities: [],
    area: "fashion",
    outlook: "Its own product catalogue and e-commerce experience as the brand develops.",
    palette: { accent: "#CFA89D", world: "#141011", ink: "#F3ECE8", theme: "dark" },
    wordmark: "couture",
    website: null,
    enquiryEmail: null,
    images: img.inoorah,
  },
  {
    slug: "propannet",
    index: "06",
    name: "Propannet",
    sector: "Multi-product B2B commerce",
    tagline: "Where business buyers meet the right products.",
    summary:
      "Multi-product B2B commerce — product sourcing and trading across selected industries, serving business buyers and sellers.",
    offerings: ["Product sourcing", "Multi-product trading", "Business buyers", "Business sellers"],
    audience: "Business buyers and sellers trading across selected industries.",
    capabilities: ["sourcing", "b2b"],
    area: "commerce",
    outlook: "A dedicated transactional B2B platform, introduced and linked from the group.",
    palette: { accent: "#0F7468", world: "#E5ECEA", ink: "#0D2420", theme: "light" },
    wordmark: "grotesk-caps",
    website: null,
    enquiryEmail: null,
    images: img["propannet"],
  },
  {
    slug: "kashmirah",
    index: "07",
    name: "Kashmirah",
    sector: "Jelabiya — traditional-inspired fashion",
    tagline: "Tradition, tailored for today.",
    summary: "A jelabiya clothing brand — traditional-inspired clothing, dedicated fashion collections and distinctive designs.",
    offerings: ["Jelabiyas", "Traditional-inspired clothing", "Dedicated collections", "Distinctive designs"],
    audience: "Customers who want traditional-inspired clothing with distinctive, modern design.",
    capabilities: [],
    area: "fashion",
    outlook: "Its own product catalogue and e-commerce experience as the brand develops.",
    palette: { accent: "#8E2C3A", world: "#F3E9E1", ink: "#2B1216", theme: "light" },
    wordmark: "couture-italic",
    website: null,
    enquiryEmail: null,
    images: img.kashmirah,
  },
];

export const brandBySlug = (slug: string) => brands.find((b) => b.slug === slug);

export const atlas = media.atlas;

/** srcset for a brand image, e.g. imageSrcSet(img) → "/img/…-800.webp 800w, …" */
export function imageSrcSet(image: BrandImage) {
  return image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(", ");
}
export function imageSrc(image: BrandImage, width = 1600) {
  const w = image.widths.includes(width) ? width : image.widths[image.widths.length - 1];
  return `${image.base}-${w}.webp`;
}
