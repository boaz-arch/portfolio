// Builds the self-hosted map data (DESIGN.md: Geo layer → Data).
//   node scripts/build-geo.mjs
// Output: public/geo/world.json, one small file the map fetches after first paint:
//   outer   50m coastlines (world-atlas land-50m, simplified) outside the detail box
//   inner   50m coastlines inside the box
//   detail  10m coastlines (world-atlas land-10m) inside the box
//   lakes   Natural Earth 10m lakes (scalerank <= 4 and > ~0.15 deg across, plus every lake in the box), outlines only
//   globe   110m coastlines, coarse, for the small globe
//   globeLakes the largest lakes (scalerank <= 2), coarse, for the globe
// Every layer is delta-encoded integers ({ s: scale, l: lines }); see encode() below.
//   box     the detail box [west, south, east, north]
// Lakes need scripts/data/ne_10m_lakes.geojson: run scripts/fetch-natural-earth.mjs once first.
// No rivers (the client asked for lakes only).
// The map draws outer + inner when zoomed out, and outer + detail when
// zoomed in on the box (the Israel region), so no coast is drawn twice.
// Lines only (the map strokes coastlines, it never fills land), so clipping
// to the box leaves no artificial edges along it.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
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

/** Douglas-Peucker simplification (tolerance in degrees). Keeps the ends. */
function simplify(line, tol) {
  if (line.length < 3) return line;
  // A closed ring has equal ends, so split it at its farthest point and simplify each half.
  const [fx, fy] = line[0];
  const [lx, ly] = line[line.length - 1];
  if (fx === lx && fy === ly) {
    let far = 1;
    let best = -1;
    for (let i = 1; i < line.length - 1; i++) {
      const d = (line[i][0] - fx) ** 2 + (line[i][1] - fy) ** 2;
      if (d > best) {
        best = d;
        far = i;
      }
    }
    if (far <= 0 || far >= line.length - 1) return line;
    return [...simplify(line.slice(0, far + 1), tol).slice(0, -1), ...simplify(line.slice(far), tol)];
  }
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = line[a];
    const [bx, by] = line[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-12;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * line[i][0] - dx * line[i][1] + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

/** Drop consecutive duplicates left by rounding. */
const dedupe = (lines) =>
  lines
    .map((l) => l.filter((p, i) => i === 0 || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]))
    .filter((l) => l.length > 1);

// 50m land for the world view (110m drops most small islands), simplified for size.
const extent = (r) => {
  const xs = r.map((p) => p[0]);
  const ys = r.map((p) => p[1]);
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
};
// Islands under ~0.08 degrees across are below 3px at the map's zoom outside the detail box.
const world = rings(load("land-50m.json"))
  .filter((r) => r.some(inBox) || extent(r) > 0.08)
  .map((r) => simplify(r, 0.05));
const detail = rings(load("land-10m.json"))
  .filter((r) => r.some(inBox))
  .map((r) => simplify(r, 0.003));

let lakes = [];
let bigLakes = [];
const LAKES = "scripts/data/ne_10m_lakes.geojson";
if (existsSync(LAKES)) {
  const geo = JSON.parse(readFileSync(LAKES, "utf8"));
  for (const f of geo.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const outer = polys.map((p) => p[0]); // outlines only: islands inside lakes are not drawn
    const local = outer.some((r) => r.some(inBox));
    const rank = f.properties.scalerank ?? 99;
    if (local) lakes.push(...outer.map((r) => pack([simplify(r, 0.002)], 3)[0]));
    else if (rank <= 4)
      lakes.push(
        ...outer
          // Skip lakes under ~0.15 degrees across: a couple of pixels at the map's zoom.
          .filter((r) => {
            const xs = r.map((p) => p[0]);
            const ys = r.map((p) => p[1]);
            return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) > 0.15;
          })
          .map((r) => pack([simplify(r, 0.04)], 2)[0]),
      );
    if (rank <= 2) bigLakes.push(...outer.map((r) => pack([simplify(r, 0.15)], 1)[0]));
  }
  lakes = dedupe(lakes).filter((l) => l.length > 3);
  bigLakes = dedupe(bigLakes).filter((l) => l.length > 3);
} else {
  console.warn(`No ${LAKES}: run scripts/fetch-natural-earth.mjs first. Building without lakes.`);
}

/**
 * Compact encoding: each line is a flat list of integers, the first point in
 * units of 1/scale degrees and every later point as the step from the one
 * before. lib/geo/decode.ts turns it back into [lon, lat] lines.
 */
function encode(lines, scale) {
  return {
    s: scale,
    l: lines.map((line) => {
      const out = [];
      let px = 0;
      let py = 0;
      for (const [x, y] of line) {
        const ix = Math.round(x * scale);
        const iy = Math.round(y * scale);
        out.push(ix - px, iy - py);
        px = ix;
        py = iy;
      }
      return out;
    }),
  };
}

const globe = rings(load("land-110m.json"));

const data = {
  box: BOX,
  outer: encode(dedupe(pack(clip(world, false), 2)), 100),
  inner: encode(dedupe(pack(clip(world, true), 2)), 100),
  detail: encode(dedupe(pack(clip(detail, true), 3)), 1000),
  lakes: encode(lakes, 1000),
  globe: encode(dedupe(pack(globe.map((r) => simplify(r, 0.2)), 1)), 10),
  globeLakes: encode(bigLakes, 10),
};

mkdirSync("public/geo", { recursive: true });
const json = JSON.stringify(data);
writeFileSync("public/geo/world.json", json);
console.log(
  `public/geo/world.json  ${(json.length / 1024).toFixed(1)} KB  (` +
    Object.entries(data)
      .filter(([k]) => k !== "box")
      .map(([k, v]) => `${k} ${v.l.length}`)
      .join(", ") +
    ")",
);
