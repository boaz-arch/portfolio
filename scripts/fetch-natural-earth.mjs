// Downloads Natural Earth 10m lakes (public domain) once, for scripts/build-geo.mjs.
//   node scripts/fetch-natural-earth.mjs
// Output: scripts/data/ne_10m_lakes.geojson (git-ignored; the baked public/geo/world.json is committed).
// Lakes only: the map draws no rivers.
import { mkdirSync, writeFileSync } from "node:fs";

const URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson";
mkdirSync("scripts/data", { recursive: true });
const res = await fetch(URL, { headers: { "User-Agent": "portfolio-map-build" } });
if (!res.ok) throw new Error(`Download failed: ${res.status} ${res.statusText}`);
const text = await res.text();
JSON.parse(text); // fail loudly on a truncated download
writeFileSync("scripts/data/ne_10m_lakes.geojson", text);
console.log(`scripts/data/ne_10m_lakes.geojson  ${(text.length / 1024 / 1024).toFixed(1)} MB`);
