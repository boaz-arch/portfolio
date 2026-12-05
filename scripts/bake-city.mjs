// Bakes the Work city map (BRIEF.md: Work as a city map; DESIGN.md: Work city map).
//   node scripts/bake-city.mjs            bake from the cached OSM response (fetches it once if missing)
//   node scripts/bake-city.mjs --refresh  fetch from Overpass again (after changing workCity.bbox)
// Reads workCity from content/locations.ts. Raw OSM JSON is cached in scripts/data/ (git-ignored),
// so iterating on the bake never calls the API again. Output: public/geo/work-city.json (< 250 KB).
// Data © OpenStreetMap contributors (ODbL); the site shows the attribution on /work and /accessibility.
//
// Layers (all delta-encoded with scale 1e5, see geo-util.mjs encode()):
//   land     island outline(s) from the coastline, clipped to the sea box (fill, ground colour)
//   coast    coastline as lines (stroke)
//   water    inland water (fill)        park   parks, reserve, golf, grass, wetland (fill)
//   reef     reef outlines (dashed stroke)
//   major    motorway, trunk (1.5px)    main   primary, secondary (1px)
//   minor    tertiary, unclassified, residential (1px at 50%)
//   labels   place names [name, lon, lat]
// Fill rings are normalised (outer rings counter-clockwise, holes clockwise, in lon/lat) so the
// map fills them with the nonzero rule: overlaps never cancel and holes stay holes.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { encode, simplify } from "./geo-util.mjs";

// ---- Config from content/locations.ts ----
const src = readFileSync(new URL("../content/locations.ts", import.meta.url), "utf8");
const block = src.slice(src.indexOf("export const workCity"));
const BBOX = JSON.parse(block.match(/bbox:\s*(\[[^\]]+\])/)[1]); // [west, south, east, north]
const [W, S, E, N] = BBOX;
const dw = E - W;
const dh = N - S;
// Content box: the bbox plus half its size on every side (what the camera can show around it).
const PAD = [W - dw * 0.5, S - dh * 0.5, E + dw * 0.5, N + dh * 0.5];
// Sea box: 1.5 bbox-widths on every side (the sea fill stops here; DESIGN.md).
const SEA = [W - dw * 1.5, S - dh * 1.5, E + dw * 1.5, N + dh * 1.5];
const SCALE = 1e5; // ≈ 1.1 m
const TOL = 0.00002; // ≈ 2 m, under a pixel at street zoom
const LIMIT = 250 * 1024;

const CACHE = "scripts/data/work-city-osm.json";
const COAST_CACHE = "scripts/data/work-city-coast.json";
const OUT = "public/geo/work-city.json";

// ---- Fetch (once) ----
const b = (box) => `${box[1]},${box[0]},${box[3]},${box[2]}`; // Overpass order: south,west,north,east
async function overpass(q) {
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "portfolio-map-bake/1.0" },
    body: "data=" + encodeURIComponent(q),
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function fetchOsm() {
  // Everything but the coastline, in the content box.
  const q = `[out:json][timeout:120];
(
  way["natural"~"^(water|wetland)$"](${b(PAD)});
  relation["natural"~"^(water|wetland)$"](${b(PAD)});
  way["leisure"~"^(park|nature_reserve|golf_course)$"](${b(PAD)});
  relation["leisure"~"^(park|nature_reserve|golf_course)$"](${b(PAD)});
  way["landuse"~"^(grass|recreation_ground)$"](${b(PAD)});
  way["natural"="reef"](${b(PAD)});
  relation["natural"="reef"](${b(PAD)});
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"](${b(PAD)});
  node["place"~"^(town|village|suburb|hamlet|neighbourhood|locality)$"](${b(BBOX)});
);
out geom;`;
  const json = await overpass(q);
  mkdirSync("scripts/data", { recursive: true });
  writeFileSync(CACHE, JSON.stringify(json));
  console.log(`fetched ${json.elements.length} elements → ${CACHE}`);
  return json;
}

/**
 * Coastline ways, in a box that grows (×2 each time, up to 4° across) until every ring closes:
 * an island's ring is only complete when the box holds the whole island.
 */
async function fetchCoast() {
  let box = SEA;
  for (let i = 0; i < 6; i++) {
    const json = await overpass(`[out:json][timeout:120];way["natural"="coastline"](${b(box)});out geom;`);
    try {
      assemble(json.elements.map((e) => pts(e.geometry)), "coastline");
      mkdirSync("scripts/data", { recursive: true });
      writeFileSync(COAST_CACHE, JSON.stringify(json));
      console.log(`fetched ${json.elements.length} coastline ways (box ${box.map((v) => v.toFixed(3)).join(", ")}) → ${COAST_CACHE}`);
      return json;
    } catch {
      const cx = (box[0] + box[2]) / 2;
      const cy = (box[1] + box[3]) / 2;
      const hw = Math.min((box[2] - box[0]) * 1.5, 2);
      const hh = Math.min((box[3] - box[1]) * 1.5, 2);
      box = [cx - hw, cy - hh, cx + hw, cy + hh];
    }
  }
  throw new Error("coastline: rings still open with a 4° box; is this a continental coast? Clip open chains instead.");
}

// ---- Geometry helpers ----
const pts = (geom) => geom.map((g) => [g.lon, g.lat]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const closed = (l) => l.length >= 4 && same(l[0], l[l.length - 1]);
const area2 = (ring) => {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return a; // > 0: counter-clockwise (lon east, lat north)
};
const orient = (ring, ccw) => ((area2(ring) > 0) === ccw ? ring : [...ring].reverse());
const boxOf = (l) => {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of l) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
};
const meets = (a, box) => !(a[2] < box[0] || a[0] > box[2] || a[3] < box[1] || a[1] > box[3]);

/** Join open ways end to end into closed rings; throws if any chain stays open. */
function assemble(lines, what) {
  const open = lines.filter((l) => l.length >= 2).map((l) => [...l]);
  const rings = [];
  while (open.length) {
    let cur = open.shift();
    let grew = true;
    while (!closed(cur) && grew) {
      grew = false;
      for (let i = 0; i < open.length; i++) {
        const o = open[i];
        const end = cur[cur.length - 1];
        if (same(end, o[0])) cur = cur.concat(o.slice(1));
        else if (same(end, o[o.length - 1])) cur = cur.concat([...o].reverse().slice(1));
        else if (same(cur[0], o[o.length - 1])) cur = o.concat(cur.slice(1));
        else if (same(cur[0], o[0])) cur = [...o].reverse().concat(cur.slice(1));
        else continue;
        open.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (!closed(cur)) throw new Error(`${what}: a ring does not close (open chain of ${cur.length} points near ${cur[0]})`);
    rings.push(cur);
  }
  return rings;
}

/** Sutherland–Hodgman: clip a closed ring to a box (keeps winding). */
function clipRing(ring, [x0, y0, x1, y1]) {
  let out = ring.slice(0, -1);
  const edges = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ];
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const a = input[(i + input.length - 1) % input.length];
      const p = input[i];
      if (inside(p)) {
        if (!inside(a)) out.push(cut(a, p));
        out.push(p);
      } else if (inside(a)) out.push(cut(a, p));
    }
    if (!out.length) return null;
  }
  return out.length >= 3 ? [...out, out[0]] : null;
}

/** Clip a polyline to a box: keep runs of points inside (plus one point either side, so lines reach the edge). */
function clipLine(line, box) {
  const inside = ([x, y]) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
  const runs = [];
  let run = [];
  for (let i = 0; i < line.length; i++) {
    if (inside(line[i]) || (i > 0 && inside(line[i - 1])) || (i < line.length - 1 && inside(line[i + 1]))) run.push(line[i]);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length >= 2);
}

const simp = (l) => {
  const s = simplify(l, TOL);
  return closed(l) && !closed(s) ? [...s, s[0]] : s;
};

// ---- Load (cached) ----
const refresh = process.argv.includes("--refresh");
const osm = !refresh && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : await fetchOsm();
const coastOsm = !refresh && existsSync(COAST_CACHE) ? JSON.parse(readFileSync(COAST_CACHE, "utf8")) : await fetchCoast();

// ---- Build ----
const els = osm.elements;
const tag = (e, k) => e.tags?.[k];

// Coastline: assemble every coastline way into rings (OSM: land on the left, so a ring is counter-clockwise).
const coastRings = assemble(coastOsm.elements.map((e) => pts(e.geometry)), "coastline");
const land = coastRings
  .filter((r) => meets(boxOf(r), SEA))
  .map((r) => clipRing(orient(r, true), SEA))
  .filter(Boolean)
  .map(simp);
const coast = coastRings.flatMap((r) => clipLine(r, SEA)).map(simp);

/** Area features → normalised rings (ways and multipolygon relations). */
function areas(match) {
  const rings = [];
  for (const e of els) {
    if (!match(e)) continue;
    if (e.type === "way") {
      const l = pts(e.geometry);
      if (!closed(l)) continue; // an unclosed area way is not an area
      rings.push(orient(l, true));
    } else if (e.type === "relation") {
      const outer = e.members.filter((m) => m.type === "way" && m.role !== "inner" && m.geometry).map((m) => pts(m.geometry));
      const inner = e.members.filter((m) => m.type === "way" && m.role === "inner" && m.geometry).map((m) => pts(m.geometry));
      const name = `relation ${e.id} (${e.tags?.name ?? "unnamed"})`;
      for (const r of assemble(outer, name)) rings.push(orient(r, true));
      for (const r of assemble(inner, name + " inner")) rings.push(orient(r, false));
    }
  }
  return rings.filter((r) => meets(boxOf(r), PAD)).map((r) => clipRing(r, PAD)).filter(Boolean).map(simp);
}

const water = areas((e) => tag(e, "natural") === "water");
const park = areas(
  (e) =>
    tag(e, "natural") === "wetland" ||
    ["park", "nature_reserve", "golf_course"].includes(tag(e, "leisure")) ||
    ["grass", "recreation_ground"].includes(tag(e, "landuse")),
);
// Reef: outlines only (closed or not).
const reef = els
  .filter((e) => tag(e, "natural") === "reef")
  .flatMap((e) => (e.type === "way" ? [pts(e.geometry)] : (e.members ?? []).filter((m) => m.geometry).map((m) => pts(m.geometry))))
  .flatMap((l) => clipLine(l, PAD))
  .map(simp);

const roads = (kinds) =>
  els
    .filter((e) => e.type === "way" && kinds.includes(tag(e, "highway")))
    .flatMap((e) => clipLine(pts(e.geometry), PAD))
    .map(simp);
const major = roads(["motorway", "trunk"]);
const main = roads(["primary", "secondary"]);
const minor = roads(["tertiary", "unclassified", "residential"]);

const labels = els
  .filter((e) => e.type === "node" && e.tags?.name)
  .map((e) => [e.tags.name, Math.round(e.lon * SCALE) / SCALE, Math.round(e.lat * SCALE) / SCALE]);

const data = {
  bbox: BBOX,
  pad: PAD,
  sea: SEA,
  land: encode(land, SCALE),
  coast: encode(coast, SCALE),
  water: encode(water, SCALE),
  park: encode(park, SCALE),
  reef: encode(reef, SCALE),
  major: encode(major, SCALE),
  main: encode(main, SCALE),
  minor: encode(minor, SCALE),
  labels,
  attribution: "© OpenStreetMap contributors",
};
const json = JSON.stringify(data);
if (json.length > LIMIT) {
  console.error(`work-city.json would be ${(json.length / 1024).toFixed(0)} KB (limit 250 KB). Raise TOL or shrink the bbox.`);
  process.exit(1);
}
mkdirSync("public/geo", { recursive: true });
writeFileSync(OUT, json);
const n = (ls) => ls.reduce((a, l) => a + l.length, 0);
console.log(
  `${OUT}: ${(json.length / 1024).toFixed(1)} KB · land ${land.length} rings · coast ${coast.length} · water ${water.length} · park ${park.length} · reef ${reef.length} · roads ${major.length}/${main.length}/${minor.length} (${n([...major, ...main, ...minor])} pts) · labels ${labels.length}`,
);
