// Typographic tiles for the globe: one banner per brand (its wordmark on its own colour)
// and the group mark for the poles. Drawn at runtime with the site's own web fonts, so
// they match the wordmarks used everywhere else on the page.

export type TileBrand = {
  name: string;
  index: string;
  sector: string;
  wordmark: "grotesk" | "grotesk-caps" | "display-serif" | "rounded" | "couture" | "couture-italic";
  palette: { accent: string; world: string; ink: string };
};

export type TileFonts = { sans: string; grotesk: string; playfair: string; couture: string };

export const TILE_TEX = 2048;
const SLOT_W = 1024;
const SLOT_GAP = 8;

/** Where tile i sits in the canvas (brands 0–6, then the group mark), in pixels. */
export function typeTileRect(i: number, bannerAspect: number): [number, number, number, number] {
  const slotH = Math.round(SLOT_W / bannerAspect);
  const x = (i % 2) * SLOT_W;
  const y = Math.floor(i / 2) * (slotH + SLOT_GAP);
  return i >= 7 ? [x, y, slotH, slotH] : [x, y, SLOT_W, slotH];
}

type Run = { text: string; font: string; alpha: number; tracking: number };

function luminance(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
const contrast = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

/** The brand name as styled runs, mirroring the .wordmark--* rules in globals.css. */
function wordmarkRuns(b: TileBrand, size: number, f: TileFonts): Run[] {
  const [first, second] = b.name.split(" ");
  switch (b.wordmark) {
    case "grotesk":
      return [
        { text: first, font: `700 ${size}px ${f.grotesk}`, alpha: 1, tracking: -0.05 },
        ...(second ? [{ text: second, font: `500 ${size}px ${f.grotesk}`, alpha: 0.8, tracking: -0.05 }] : []),
      ];
    case "grotesk-caps":
      return [{ text: b.name.toUpperCase(), font: `700 ${size * 0.86}px ${f.grotesk}`, alpha: 1, tracking: -0.035 }];
    case "display-serif":
      return [
        { text: first, font: `500 ${size}px ${f.playfair}`, alpha: 1, tracking: -0.025 },
        ...(second ? [{ text: second, font: `italic 500 ${size}px ${f.playfair}`, alpha: 1, tracking: -0.025 }] : []),
      ];
    case "rounded":
      return [{ text: b.name.toLowerCase(), font: `800 ${size}px ${f.sans}`, alpha: 1, tracking: -0.065 }];
    case "couture":
      return [{ text: b.name.toUpperCase(), font: `500 ${size * 0.84}px ${f.couture}`, alpha: 1, tracking: 0.16 }];
    case "couture-italic":
      return [{ text: b.name, font: `italic 500 ${size * 1.04}px ${f.couture}`, alpha: 1, tracking: -0.01 }];
  }
}

function fontPx(font: string) {
  return parseFloat(font.match(/(\d+(?:\.\d+)?)px/)![1]);
}

/** Width of a run with tracking applied between letters. */
function runWidth(ctx: CanvasRenderingContext2D, r: Run) {
  ctx.font = r.font;
  const px = fontPx(r.font);
  return ctx.measureText(r.text).width + r.tracking * px * Math.max(0, r.text.length - 1);
}

function drawRun(ctx: CanvasRenderingContext2D, r: Run, x: number, y: number) {
  ctx.font = r.font;
  const px = fontPx(r.font);
  const track = r.tracking * px;
  if (Math.abs(track) < 0.01) {
    ctx.fillText(r.text, x, y);
    return;
  }
  // letter by letter keeps tracking identical in every browser
  let cx = x;
  for (const ch of r.text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + track;
  }
}

function drawTracked(ctx: CanvasRenderingContext2D, text: string, font: string, tracking: number, x: number, y: number, align: "left" | "right") {
  const run: Run = { text, font, alpha: 1, tracking };
  const w = runWidth(ctx, run);
  drawRun(ctx, run, align === "right" ? x - w : x, y);
}

/**
 * Draws every typographic tile into one canvas.
 * Returns the canvas and, per tile, its rectangle in pixels: brands first, then the group mark.
 */
export async function drawBrandTiles(brands: TileBrand[], fonts: TileFonts, bannerAspect: number) {
  const faces = new Set<string>();
  for (const b of brands) for (const r of wordmarkRuns(b, 100, fonts)) faces.add(r.font);
  faces.add(`600 40px ${fonts.sans}`);
  try {
    await Promise.all([...faces].map((f) => document.fonts.load(f, "PatroBuildFormsStockeomInoorahKashmirah0123456789")));
  } catch {
    /* fall back to whatever is available */
  }

  const canvas = document.createElement("canvas");
  canvas.width = TILE_TEX;
  canvas.height = TILE_TEX;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  const rects: [number, number, number, number][] = [];

  brands.forEach((b, i) => {
    const [x0, y0, W, H] = typeTileRect(i, bannerAspect);
    rects.push([x0, y0, W, H]);
    const { accent, world, ink } = b.palette;
    const fg = contrast(accent, world) >= contrast(accent, ink) ? world : ink;

    ctx.save();
    ctx.translate(x0, y0);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, H);
    // a faint sheen so the flat colour sits with the photographs around it
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(255,255,255,0.07)");
    g.addColorStop(0.55, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = fg;
    const pad = H * 0.13;
    const small = Math.round(H * 0.068);
    ctx.globalAlpha = 0.86;
    drawTracked(ctx, b.index, `600 ${small}px ${fonts.sans}`, 0.04, pad * 1.15, pad + small * 0.8, "left");
    const label = b.sector.split(" — ")[0].toUpperCase();
    drawTracked(ctx, label, `600 ${Math.round(small * 0.86)}px ${fonts.sans}`, 0.14, W - pad * 1.15, pad + small * 0.8, "right");
    ctx.globalAlpha = 1;

    // wordmark: as large as fits the banner
    let size = H * 0.4;
    let runs = wordmarkRuns(b, size, fonts);
    let total = runs.reduce((s, r) => s + runWidth(ctx, r), 0);
    const maxW = W * 0.78;
    if (total > maxW) {
      size *= maxW / total;
      runs = wordmarkRuns(b, size, fonts);
      total = runs.reduce((s, r) => s + runWidth(ctx, r), 0);
    }
    let x = (W - total) / 2;
    const baseline = H * 0.5 + size * 0.34 + small * 0.35;
    for (const r of runs) {
      ctx.globalAlpha = r.alpha;
      drawRun(ctx, r, x, baseline);
      x += runWidth(ctx, r);
    }
    ctx.restore();
  });

  // the group mark, used on the two poles
  {
    const [x0, y0, S] = typeTileRect(brands.length, bannerAspect);
    rects.push([x0, y0, S, S]);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.fillStyle = "#14283D";
    ctx.fillRect(0, 0, S, S);
    const c = S / 2;
    const r = S * 0.25;
    ctx.strokeStyle = "#F5F3EE";
    ctx.lineWidth = S * 0.012;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = S * 0.01;
    ctx.beginPath();
    ctx.ellipse(c, c, r * 0.45, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c - r, c);
    ctx.lineTo(c + r, c);
    ctx.stroke();
    ctx.fillStyle = "#C6AE80";
    ctx.beginPath();
    ctx.arc(c + r * 0.72, c - r * 0.68, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return { canvas, rects };
}
