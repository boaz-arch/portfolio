// Builds the self-hosted map data (DESIGN.md: Geo layer → Data).
//   node scripts/build-geo.mjs
// Output: public/geo/world.json, one small file the map fetches after first paint:
//   outer   110m coastlines (world-atlas land-110m) outside the detail box
//   inner   110m coastlines inside the box
//   detail  50m coastlines (world-atlas land-50m) inside the box
//   box     the detail box [west, south, east, north]
// The map draws outer + inner when zoomed out, and outer + detail when
// zoomed in on the box (the Israel region), so no coast is drawn twice.
// Lines only (the map strokes coastlines, it never fills land), so clipping
// to the box leaves no artificial edges along it.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const load = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}`), "utf8"));

const BOX = [30, 26, 40, 36]; // west, south, east, north
const inBox = ([x, y]) => x >= BOX[0] && x <= BOX[2] && y >= BOX[1] && y <= BOX[3];
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

/** Every ring of every polygon of a land topology, as a list of [lon, lat] polylines. */
function rings(topology) {
  const geo = feature(topology, topology.objects.land);
  const out = [];
  for (const f of geo.features ?? [geo]) {
    const g = f.geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const poly of polys) for (const ring of poly) out.push(ring);
  }
  return out;
}

/** Split polylines into runs of points that are inside (keep = true) or outside the box. */
function clip(lines, keepInside) {
  const out = [];
  for (const line of lines) {
    let run = [];
    let prev = null;
    for (const p of line) {
      if (inBox(p) === keepInside) {
        // Entering: start from the last point outside, so the parts meet.
        if (!run.length && prev) run.push(prev);
        run.push(p);
      } else if (run.length) {
        run.push(p); // leaving: end on the first point outside
        if (run.length > 1) out.push(run);
        run = [];
      }
      prev = p;
    }
    if (run.length > 1) out.push(run);
  }
  return out;
}

const pack = (lines, d) => lines.map((l) => l.map(([x, y]) => [round(x, d), round(y, d)]));

const world = rings(load("land-110m.json"));
const detail = rings(load("land-50m.json")).filter((r) => r.some(inBox));

const data = {
  box: BOX,
  outer: pack(clip(world, false), 2),
  inner: pack(clip(world, true), 2),
  detail: pack(clip(detail, true), 3),
};

mkdirSync("public/geo", { recursive: true });
const json = JSON.stringify(data);
writeFileSync("public/geo/world.json", json);
console.log(`public/geo/world.json  ${(json.length / 1024).toFixed(1)} KB  (outer ${data.outer.length}, inner ${data.inner.length}, detail ${data.detail.length} lines)`);
