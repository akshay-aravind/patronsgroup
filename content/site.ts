import type { AreaId, Capability } from "./brands";

/**
 * Group-level copy. Written from the website brief; anything that states a fact
 * about the business (contact details, markets, dates) is marked for approval in
 * README.md before launch.
 */

export const site = {
  name: "Patrons Group International",
  shortName: "Patrons Group",
  tagline: "One Group. Diverse Businesses. Boundless Possibilities.",
  description:
    "Patrons Group International is the parent company of seven specialised brands across packaging, construction products, uniforms, stationery, fashion and B2B commerce.",
  // Production address (www is the primary host; the bare domain redirects to it on Vercel).
  // Canonical URLs, the sitemap and structured data all use it. NEXT_PUBLIC_SITE_URL overrides it.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.patronsgroupinternational.com").replace(/\/$/, ""),
  // Google Search Console "HTML tag" verification code (only needed if you verify by meta tag instead of DNS).
  googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  contact: {
    // Shared by the group's existing brand sites (Patro Pack, Patro Build) — confirm for the group.
    phone: "+971 58 595 6727",
    phoneHref: "tel:+971585956727",
    whatsapp: "https://wa.me/971585956727",
    city: "Sharjah",
    country: "United Arab Emirates",
    // Group mailbox; NEXT_PUBLIC_GROUP_EMAIL overrides it.
    email: process.env.NEXT_PUBLIC_GROUP_EMAIL || "info@patronsgroupinternational.com",
  },
};

/**
 * Enquiry delivery through Web3Forms (https://web3forms.com). An access key is public by
 * design: it can only send to the inbox it was created for, so it is safe in browser code.
 * Every enquiry is labelled with the business it is for. To give a brand its own inbox,
 * create a key for that inbox and add it to `brandKeys` (e.g. "patro-pack": "…").
 */
export const forms = {
  endpoint: "https://api.web3forms.com/submit",
  key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "57293323-fa95-42c1-9c65-7ae302de5d73",
  brandKeys: {} as Record<string, string>,
};

export const nav = [
  { href: "/#group", label: "The Group" },
  { href: "/#brands", label: "Brands" },
  { href: "/#approach", label: "Approach" },
  { href: "/#partnerships", label: "Partnerships" },
  { href: "/#news", label: "News" },
];

export const steps = [
  { n: "01", title: "Discover the group", body: "Who Patrons Group International is, and what it stands for." },
  { n: "02", title: "Explore the brands", body: "Seven independent businesses, each with its own expertise." },
  { n: "03", title: "Connect with a business", body: "Reach the right team directly — every brand has its own enquiry route." },
];

export const areas: { id: AreaId; title: string; body: string; industries: string[] }[] = [
  {
    id: "industrial",
    title: "Industrial & commercial supply",
    body: "The products businesses run on — made, sourced and delivered to commercial customers.",
    industries: ["Packaging", "Construction products", "Uniforms & workwear", "Stationery"],
  },
  {
    id: "fashion",
    title: "Fashion",
    body: "Independent clothing labels with their own collections, design language and customers.",
    industries: ["Modest fashion", "Abayas", "Jelabiyas", "Traditional-inspired clothing"],
  },
  {
    id: "commerce",
    title: "B2B commerce",
    body: "Connecting business buyers and sellers with product opportunities across selected industries.",
    industries: ["Product sourcing", "Multi-product trading", "Buyer & seller networks"],
  },
];

export const capabilities: { id: Capability; title: string; body: string }[] = [
  { id: "manufacturing", title: "Manufacturing", body: "Customised packaging and uniform production." },
  { id: "sourcing", title: "Sourcing", body: "Finding products and suppliers across selected industries." },
  { id: "supply", title: "Supply & distribution", body: "Supplying products to business and commercial customers." },
  { id: "b2b", title: "B2B commerce", body: "Connecting business buyers and product opportunities." },
];

export const principles = {
  vision:
    "To be a trusted international group of specialised businesses — each one a respected name in its own market, all of them stronger for belonging together.",
  mission:
    "To build, grow and connect independent brands that serve businesses and people with quality products, dependable supply and lasting relationships.",
  values: [
    { title: "Credibility", body: "We say what we do and do what we say — in every brand, every order, every partnership." },
    { title: "Independence", body: "Every business keeps its own identity, its own customers and its own way of doing things well." },
    { title: "Quality", body: "Products and service that hold up to commercial use and to a customer's second look." },
    { title: "Partnership", body: "Suppliers, manufacturers and distributors are part of how we grow — not just who we buy from." },
    { title: "Long-term ambition", body: "We expand deliberately: one brand, one market, one capability at a time." },
  ],
};

export const outlook = {
  base: { city: "Sharjah", country: "United Arab Emirates", lat: 25.35, lon: 55.39 },
  stages: [
    {
      label: "Now",
      title: "One group, seven brands",
      body: "Every brand introduced with a professional profile and its own enquiry route on the group website.",
    },
    {
      label: "Next",
      title: "Dedicated brand platforms",
      body: "Separate websites, catalogues and platforms for brands as they become ready to operate on their own.",
    },
    {
      label: "Ahead",
      title: "International reach",
      body: "An Arabic-language experience and new markets, added progressively as each business grows.",
    },
  ],
};

export const partnerTypes = [
  { title: "Suppliers", body: "Raw materials, finished products and components for our brands." },
  { title: "Manufacturers", body: "Production partners for packaging, apparel and private-label goods." },
  { title: "Distributors", body: "Partners who can take our brands to new customers and regions." },
  { title: "Strategic partners", body: "Investment, technology and joint-venture conversations." },
];

export type NewsItem = { slug: string; kind: "Announcement" | "Brand update" | "Insight"; date: string; title: string; excerpt: string };

// Shown in "News & Insights". Replace or extend from the CMS; dates are publication dates.
export const news: NewsItem[] = [
  {
    slug: "introducing-patrons-group-international",
    kind: "Announcement",
    date: "2026-12-08",
    title: "Introducing Patrons Group International",
    excerpt: "Seven specialised businesses now share one home — a single front door to the group and every brand within it.",
  },
  {
    slug: "seven-brands-one-group",
    kind: "Insight",
    date: "2026-12-08",
    title: "Why every one of our businesses keeps its own name",
    excerpt: "A packaging manufacturer and an abaya label serve different people. Our brand architecture lets each of them do so properly.",
  },
  {
    slug: "brand-profiles-live",
    kind: "Brand update",
    date: "2026-12-08",
    title: "Brand profiles and direct enquiry routes are live",
    excerpt: "Each brand now has its own profile page and an enquiry route that reaches the right team first time.",
  },
];
