// Builds a dotted world map (one SVG path of round-capped dots) for the outlook section.
// Run: npm run map
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const topo = require("world-atlas/land-110m.json");
const land = feature(topo, topo.objects.land);

const STEP = 2; // degrees between dots
const W = 1000;
const LAT_TOP = 80;
const LAT_BOTTOM = -58;
const H = Math.round((W * (LAT_TOP - LAT_BOTTOM)) / 360);
const project = (lon, lat) => [((lon + 180) / 360) * W, ((LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM)) * H];

let d = "";
let count = 0;
for (let lat = LAT_TOP; lat >= LAT_BOTTOM; lat -= STEP) {
  for (let lon = -180 + STEP / 2; lon < 180; lon += STEP) {
    if (geoContains(land, [lon, lat])) {
      const [x, y] = project(lon, lat);
      d += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
      count++;
    }
  }
}

const out = { width: W, height: H, latTop: LAT_TOP, latBottom: LAT_BOTTOM, d };
fs.mkdirSync(path.join(ROOT, "content/generated"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "content/generated/world.json"), JSON.stringify(out));
console.log(`${count} dots, ${(d.length / 1024).toFixed(1)} KB`);
