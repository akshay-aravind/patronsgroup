// Builds every brand image the site uses:
//   public/img/brands/<slug>/<nn>-<w>.webp   responsive photos (800 / 1600, heroes also 2200)
//   public/atlas/atlas-{4096,2048}.webp      the globe photos, each cropped to its tile shape
//   content/generated/media.json             sizes, alt text and atlas rectangles, read by the app
// Run: npm run assets   (downloads are cached in .asset-cache/)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { manifest, BRAND_ORDER } from "./manifest.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROJECTS = path.resolve(ROOT, "..");
const CACHE = path.join(ROOT, ".asset-cache");
const OUT_IMG = path.join(ROOT, "public/img/brands");
const OUT_ATLAS = path.join(ROOT, "public/atlas");
const OUT_JSON = path.join(ROOT, "content/generated/media.json");

const ATLAS = 4096;
const PAD = 12; // gutter between rectangles so mipmaps don't bleed
// Tile shapes on the globe (width / height); the engine trims the last few percent.
const SHAPES = { wide: { w: 760, h: 536 }, tall: { w: 560, h: 756 } };

// One gentle grade across every photo so the set reads as a single collection.
const grade = (img) => img.modulate({ saturation: 0.9 }).linear(0.97, 4);

fs.rmSync(OUT_IMG, { recursive: true, force: true });
for (const d of [CACHE, OUT_IMG, OUT_ATLAS, path.dirname(OUT_JSON)]) fs.mkdirSync(d, { recursive: true });

async function source(entry) {
  if (entry.local) return fs.readFileSync(path.join(PROJECTS, entry.local));
  const file = path.join(CACHE, `${entry.unsplash}.jpg`);
  if (!fs.existsSync(file)) {
    const url = `https://images.unsplash.com/photo-${entry.unsplash}?auto=format&fit=max&w=2400&q=82&fm=jpg`;
    let res;
    for (let k = 0; k < 4 && !res?.ok; k++) {
      try {
        res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      } catch (e) {
        if (k === 3) throw e;
      }
    }
    if (!res?.ok) throw new Error(`Download failed ${res?.status} for ${entry.unsplash}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(file);
}

// Shelf packer: wide tiles first, then tall ones, left to right, top to bottom.
const shelf = { x: 0, y: 0, rowH: 0 };
function place({ w, h }) {
  if (shelf.x + w > ATLAS) {
    shelf.x = 0;
    shelf.y += shelf.rowH + PAD;
    shelf.rowH = 0;
  }
  if (shelf.y + h > ATLAS) throw new Error("Atlas too small");
  const rect = [shelf.x, shelf.y, w, h];
  shelf.x += w + PAD;
  shelf.rowH = Math.max(shelf.rowH, h);
  return rect;
}

const media = { atlas: { size: ATLAS, files: { hi: "/atlas/atlas-4096.webp", lo: "/atlas/atlas-2048.webp" } }, brands: {} };
const pending = [];

for (const slug of BRAND_ORDER) {
  const list = manifest[slug];
  const dir = path.join(OUT_IMG, slug);
  fs.mkdirSync(dir, { recursive: true });
  media.brands[slug] = [];
  for (let i = 0; i < list.length; i++) {
    const entry = list[i];
    const buf = await sharp(await source(entry)).rotate().toBuffer();
    const meta = await sharp(buf).metadata();
    const nn = String(i + 1).padStart(2, "0");
    const widths = i === 0 ? [800, 1600, 2200] : [800, 1600];
    for (const w of widths) {
      await grade(sharp(buf).resize({ width: w, withoutEnlargement: true }))
        .webp({ quality: 78, effort: 5 })
        .toFile(path.join(dir, `${nn}-${w}.webp`));
    }
    const record = {
      base: `/img/brands/${slug}/${nn}`,
      widths,
      w: meta.width,
      h: meta.height,
      alt: entry.alt,
      globe: entry.globe ?? null,
      rect: null,
      credit: entry.unsplash ? `https://unsplash.com/photos/${entry.unsplash}` : null,
    };
    if (entry.globe) pending.push({ record, buf, shape: SHAPES[entry.globe] });
    media.brands[slug].push(record);
    process.stdout.write(".");
  }
}

// wide tiles share shelves, then tall ones
pending.sort((a, b) => (a.shape === b.shape ? 0 : a.shape === SHAPES.wide ? -1 : 1));
const composites = [];
for (const p of pending) {
  const rect = place(p.shape);
  p.record.rect = rect;
  const input = await grade(sharp(p.buf).resize(p.shape.w, p.shape.h, { fit: "cover", position: sharp.strategy.attention })).toBuffer();
  composites.push({ input, left: rect[0], top: rect[1] });
}

const atlasBuf = await sharp({ create: { width: ATLAS, height: ATLAS, channels: 3, background: "#e9e5dc" } })
  .composite(composites)
  .png()
  .toBuffer();
await sharp(atlasBuf).webp({ quality: 82, effort: 6 }).toFile(path.join(OUT_ATLAS, "atlas-4096.webp"));
await sharp(atlasBuf).resize(2048, 2048).webp({ quality: 82, effort: 6 }).toFile(path.join(OUT_ATLAS, "atlas-2048.webp"));
// small preview for reviewing the set by eye
await sharp(atlasBuf).extract({ left: 0, top: 0, width: ATLAS, height: shelf.y + shelf.rowH }).resize(1400).jpeg({ quality: 70 }).toFile(path.join(CACHE, "atlas-preview.jpg"));

fs.writeFileSync(OUT_JSON, JSON.stringify(media, null, 1));
console.log(`\n${composites.length} globe photos packed (atlas used to y=${shelf.y + shelf.rowH}).`);
