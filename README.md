# Patrons Group International — corporate website

The mother-brand website for Patrons Group International and its seven brands, built from the
*Corporate Website Strategy & Development Brief*.

**Stack:** Next.js 16 (App Router, static pages) · TypeScript · Three.js (hero) · Lenis (smooth scroll). No CSS framework — the design system is `app/globals.css`.

```
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## The landing experience — "The Patrons Business Universe"

`components/universe/` — a WebGL globe of 37 curved cards (one instanced draw call). It is split into seven wedges, one per brand, with a clear gap between them. Each wedge has the brand's own banner on the equator (its wordmark on its colour, drawn at runtime in the site's fonts by `brandTiles.ts`), a wide photo above and below it, and a tall photo towards each pole. The group mark caps both poles.

- **Hover** a card: it lifts, its brand stays in colour while the others dim, and a label follows the cursor. Hovering a name in the "Seven brands" list turns the globe to that brand.
- **Drag** to spin with inertia. **Click** a card to dive straight to its brand.
- **Scroll**: the globe bursts open into a floating cloud of cards and each brand comes into focus in turn (01 → 07), each in its own colour world (light or dark), with name, tagline, summary and links. After the last brand the globe closes again ("Seven brands. One group.").
- Falls back to a still collage without WebGL2; honours `prefers-reduced-motion`; pauses rendering when off-screen.

Files: `engine.ts` (scene, layout, picking, transitions), `brandTiles.ts` (the typographic banners), `shaders.ts` (GLSL), `Universe.tsx` (scroll choreography + overlays).

## Pages

| Route | What |
| --- | --- |
| `/` | Hero universe + the 10 sections from the brief (About, Portfolio, Industries, Approach, Vision/Mission/Values, Global outlook, Partnerships, News, Contact) |
| `/brands` | Brand directory |
| `/brands/[slug]` | Profile page per brand, styled in that brand's palette, with its own metadata and enquiry form |
| `/contact` | Enquiry form with routing (`?brand=patro-pack`, `?type=partnership`) |
| `/privacy` | Privacy notice (draft) |

## Editing content

All copy lives in `content/` — the site is structured so a headless CMS can later replace these files without touching components.

- `content/brands.ts` — the seven brands: names, sector, tagline, summary, offerings, palette, wordmark style, website link, enquiry email.
- `content/site.ts` — group copy: contact details, business areas, capabilities, vision/mission/values, outlook, partner types, news items.

**Adding a brand:** add an entry to `content/brands.ts`, add its photos to `scripts/manifest.mjs`, then run `npm run assets`. The globe, directory, footer, sitemap and enquiry routing all pick it up automatically. (The globe is laid out for seven wedges. An eighth brand needs the `uBrandW[8]` array enlarged in `shaders.ts` and `engine.ts`, and the `GROUP` slot moved.)

## Images

`npm run assets` builds everything under `public/img/brands/` and the globe texture atlas `public/atlas/` from `scripts/manifest.mjs`:

- Six photos per brand. Four are on the globe, marked `globe: "wide"` or `"tall"`, and each one is cropped to its tile shape in the atlas. All six appear on the brand page.
- Art direction: calm, neutral, object-led photos (materials, products, places) so the globe reads as one collection; people only where the garment is the product. One gentle grade is applied to every photo.
- All photos are free-licence Unsplash stand-ins, each checked by eye; credits are recorded in `content/generated/media.json`. Replace them with the brands' own photography when available: swap the entries in the manifest and re-run the script.

`npm run map` regenerates the dotted world map.

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional — overrides the production URL (default `https://www.patronsgroupinternational.com`) used for canonical URLs, the sitemap, structured data and share images |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional — Google Search Console "HTML tag" verification code (not needed if you verify by DNS) |
| `NEXT_PUBLIC_GROUP_EMAIL` | Overrides the group email shown in contact details (default `info@patronsgroupinternational.com`) |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Optional — overrides the Web3Forms access key set in `content/site.ts` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (loads only when set) |

## SEO

- Primary address **https://www.patronsgroupinternational.com**. On Vercel, add `www.patronsgroupinternational.com` as the primary domain and set `patronsgroupinternational.com` to **redirect (308)** to it.
- `/robots.txt` allows all crawling and points to the sitemap; on Vercel **preview** deployments it blocks everything.
- `/sitemap.xml` lists the home page, brand directory, all seven brand pages (with their photos for Google Images), contact and privacy.
- Every page has a title, a description, a canonical URL, Open Graph and Twitter tags. Brand pages share their hero photo; the others use `app/opengraph-image.tsx`.
- JSON-LD (`lib/seo.ts`): the group Organization (logo, contact point, all seven brands as sub-organisations) and WebSite on every page; on each brand page, the brand Organization (parent: the group), WebPage and BreadcrumbList. Patro Build's id matches the one on www.patrobuild.com, so Google sees one company across both sites.
- Icons: `favicon.svg`, `public/icons/` (48, 192, 512, maskable), `apple-touch-icon.png`, `/manifest.webmanifest`.

## Enquiries

Every enquiry form (contact page, homepage, each brand page) sends straight from the browser to [Web3Forms](https://web3forms.com), which emails it to the inbox the access key was created for. No server or mail setup is needed.

- The access key lives in `content/site.ts` (`forms.key`). Web3Forms keys are public by design: a key can only send to its own inbox.
- Each email's subject names the business it is for, e.g. `[Patro Pack] Website enquiry from …`, and the body includes the full "Enquiry for" choice, the page it was sent from and the visitor's details. Replying answers the visitor directly.
- **A separate inbox per brand:** create a Web3Forms key for that brand's email address and add it to `forms.brandKeys` in `content/site.ts`, e.g. `"patro-pack": "…"`. Brands without their own key use the main one.
- Spam: a hidden `botcheck` field, checked in the browser and by Web3Forms. If sending fails, the form shows WhatsApp, phone and any known email instead.

## Needs approval before launch

From the brief's pre-launch list, plus what I had to assume:

1. **Logos** — the group mark and all seven brand wordmarks are typographic placeholders (`components/Logo.tsx`, `components/Wordmark.tsx`). Brand palettes in `content/brands.ts` are proposals; Patro Pack, Patro Build and Patro Forms follow their existing sites.
2. **Spelling** — PatroPack / PatroBuild / PatroForms are set as one-word logotypes, matching the existing sites; the brief writes them as two words.
3. **Contact details** — phone `+971 58 595 6727` and *Sharjah, UAE* are taken from the Patro Pack / Patro Build sites. Group email is `info@patronsgroupinternational.com`.
4. **Enquiry recipients** — all enquiries currently go to the single inbox behind the Web3Forms key, labelled by business. Add per-brand keys (see *Enquiries*) if brands should receive their own.
5. **Brand websites** — none are linked yet (`website: null`). Propannet's B2B platform can be linked when live.
6. **Copy written for the site** — vision, mission, values, taglines and the three news items are drafts based on the brief.
7. **Markets** — the outlook section only claims the UAE base. Add verified markets in `content/site.ts`.
8. **Arabic** — layout and content are structured for it (`dir` on `<html>`, copy in content files), but no Arabic version exists yet.
