// Bakes the section city maps (BRIEF.md: City maps on section pages; DESIGN.md: Section city maps → Data).
//   node scripts/bake-city.mjs                 every city in content/locations.ts (cached OSM where present)
//   node scripts/bake-city.mjs about hobbies   only these location ids
//   node scripts/bake-city.mjs --refresh       fetch from Overpass again (after changing a city's bbox)
// One Overpass query per city, run one after another, with retry and backoff (429/502/504). Raw responses
// are cached in scripts/data/ (git-ignored), so re-baking never calls the API again.
// Output: public/geo/cities/<id>.json, each < 250 KB. Data © OpenStreetMap contributors (ODbL).
//
// Layers (delta-encoded, scale 1e5, see geo-util.mjs encode()):
//   land     land polygons (sea box minus sea), for the sea fill; empty with hasSea=false when the box has no coast
//   coast    coastline as lines
//   water    inland water (fill)            park   parks, reserves, golf, grass, wetland (fill)
//   reef     reef outlines (dashed)
//   major    motorway, trunk (1.5px)        main   primary, secondary (1px)
//   minor    tertiary, unclassified, residential (1px at 50%)
//   labels   [name, lon, lat], English where OSM has it, most important places first
// Area rings are normalised (outer counter-clockwise, holes clockwise) for the nonzero fill rule.
// Coastline rings keep OSM's direction (land on the left), which is what makes them land.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { encode, simplify } from "./geo-util.mjs";

const SCALE = 1e5; // ≈ 1.1 m
const LIMIT = 250 * 1024;
const ENDPOINT = "https://overpass-api.de/api/interpreter";

// ---- Cities from content/locations.ts ----
function readCities() {
  const src = readFileSync(new URL("../content/locations.ts", import.meta.url), "utf8");
  const out = [];
  for (const m of src.matchAll(/id: "([a-z]+)",(?:(?!id: ")[\s\S])*?city: \{([^}]*)\}/g)) {
    const body = m[2];
    const bbox = JSON.parse(body.match(/bbox:\s*(\[[^\]]+\])/)[1]);
    out.push({ id: m[1], name: body.match(/name:\s*"([^"]+)"/)[1], bbox });
  }
  return out;
}

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const only = args.filter((a) => !a.startsWith("--"));
const cities = readCities().filter((c) => !only.length || only.includes(c.id));
if (!cities.length) {
  console.error(`No city matches ${only.join(", ")}.`);
  process.exit(1);
}

// ---- Overpass (serial, with backoff) ----
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function overpass(q, label) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "portfolio-map-bake/1.0" },
      body: "data=" + encodeURIComponent(q),
    }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.ok) return res.json();
    if (![0, 429, 502, 503, 504].includes(res.status)) throw new Error(`${label}: Overpass ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const wait = 15000 * 2 ** attempt;
    console.log(`${label}: Overpass busy (${res.status}), retrying in ${wait / 1000}s`);
    await sleep(wait);
  }
  throw new Error(`${label}: Overpass still busy after 5 tries; run the bake again later.`);
}

const ob = (box) => `${box[1]},${box[0]},${box[3]},${box[2]}`; // south,west,north,east

// ---- Geometry ----
const pts = (geom) => geom.map((g) => [g.lon, g.lat]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const closed = (l) => l.length >= 4 && same(l[0], l[l.length - 1]);
const area2 = (ring) => {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return a; // > 0: counter-clockwise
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
const inside = ([x, y], b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];

/** Join ways end to end. Returns { rings, open }: closed rings and chains that stayed open. */
function join(lines) {
  const pool = lines.filter((l) => l.length >= 2).map((l) => [...l]);
  const rings = [];
  const open = [];
  while (pool.length) {
    let cur = pool.shift();
    let grew = true;
    while (!closed(cur) && grew) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        const o = pool[i];
        const end = cur[cur.length - 1];
        if (same(end, o[0])) cur = cur.concat(o.slice(1));
        else if (same(end, o[o.length - 1])) cur = cur.concat([...o].reverse().slice(1));
        else if (same(cur[0], o[o.length - 1])) cur = o.concat(cur.slice(1));
        else if (same(cur[0], o[0])) cur = [...o].reverse().concat(cur.slice(1));
        else continue;
        pool.splice(i, 1);
        grew = true;
        break;
      }
    }
    (closed(cur) ? rings : open).push(cur);
  }
  return { rings, open };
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
  for (const [isIn, cut] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const a = input[(i + input.length - 1) % input.length];
      const p = input[i];
      if (isIn(p)) {
        if (!isIn(a)) out.push(cut(a, p));
        out.push(p);
      } else if (isIn(a)) out.push(cut(a, p));
    }
    if (!out.length) return null;
  }
  return out.length >= 3 ? [...out, out[0]] : null;
}

/**
 * Exact polyline clip (Liang–Barsky per segment): runs inside the box, with
 * their entry and exit points on the box edge.
 */
function clipExact(line, [x0, y0, x1, y1]) {
  const runs = [];
  let cur = null;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i];
    const [bx, by] = line[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    let t0 = 0;
    let t1 = 1;
    let ok = true;
    for (const [p, q] of [
      [-dx, ax - x0],
      [dx, x1 - ax],
      [-dy, ay - y0],
      [dy, y1 - ay],
    ]) {
      if (p === 0) {
        if (q < 0) ok = false;
      } else {
        const r = q / p;
        if (p < 0) t0 = Math.max(t0, r);
        else t1 = Math.min(t1, r);
      }
    }
    if (!ok || t0 > t1) {
      if (cur) runs.push(cur);
      cur = null;
      continue;
    }
    const pa = [ax + t0 * dx, ay + t0 * dy];
    const pb = [ax + t1 * dx, ay + t1 * dy];
    if (!cur || t0 > 0) {
      if (cur) runs.push(cur);
      cur = [pa];
    }
    cur.push(pb);
    if (t1 < 1) {
      runs.push(cur);
      cur = null;
    }
  }
  if (cur) runs.push(cur);
  return runs.filter((r) => r.length >= 2);
}

/** Loose polyline clip for roads and outlines: runs inside, one point either side so lines reach the edge. */
function clipLine(line, box) {
  const runs = [];
  let run = [];
  for (let i = 0; i < line.length; i++) {
    if (inside(line[i], box) || (i > 0 && inside(line[i - 1], box)) || (i < line.length - 1 && inside(line[i + 1], box))) run.push(line[i]);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length >= 2);
}

/** Position on the box edge, counter-clockwise from the south-west corner: 0–1 S, 1–2 E, 2–3 N, 3–4 W. */
function edgeT([x, y], [x0, y0, x1, y1]) {
  const e = 1e-9;
  if (Math.abs(y - y0) < e) return (x - x0) / (x1 - x0);
  if (Math.abs(x - x1) < e) return 1 + (y - y0) / (y1 - y0);
  if (Math.abs(y - y1) < e) return 2 + (x1 - x) / (x1 - x0);
  if (Math.abs(x - x0) < e) return 3 + (y1 - y) / (y1 - y0);
  return null;
}
const CORNERS = (b) => [
  [1, [b[2], b[1]]],
  [2, [b[2], b[3]]],
  [3, [b[0], b[3]]],
  [4, [b[0], b[1]]],
];

/**
 * Land from coastline (DESIGN.md: Section city maps → Data). Chains are clipped
 * exactly to the box; each run goes from an entry to an exit on the edge.
 * Land = follow a run to its exit, walk the edge counter-clockwise to the next
 * entry, follow that run, … until back at the start (OSM: land on the left).
 * Closed rings inside the box are islands (or, clockwise, water in land).
 * Returns { land, lines, hasSea }.
 */
function coastToLand(ways, box) {
  const { rings, open } = join(ways);
  const lines = [];
  const runs = [];
  const islands = [];
  for (const r of rings) {
    if (r.every((p) => inside(p, box))) {
      islands.push(r);
      lines.push(r);
      continue;
    }
    if (!meets(boxOf(r), box)) continue;
    // Start the ring outside the box so the clip yields whole runs.
    const k = r.findIndex((p) => !inside(p, box));
    const rot = [...r.slice(k, -1), ...r.slice(0, k + 1)];
    runs.push(...clipExact(rot, box));
  }
  for (const c of open) runs.push(...clipExact(c, box));
  lines.push(...runs);

  // Runs that start or end inside the box (a coastline cut short in OSM) can't be walked: draw them only.
  const walk = runs
    .map((pts) => ({ pts, tIn: edgeT(pts[0], box), tOut: edgeT(pts[pts.length - 1], box), used: false }))
    .filter((r) => r.tIn !== null && r.tOut !== null);
  const land = [];
  for (const start of walk) {
    if (start.used) continue;
    const poly = [];
    let cur = start;
    for (let guard = 0; guard < 10000; guard++) {
      cur.used = true;
      poly.push(...cur.pts);
      // The next entry counter-clockwise from this exit.
      const from = cur.tOut;
      let next = null;
      let best = Infinity;
      for (const r of walk) {
        const d = (r.tIn - from + 4) % 4;
        if (d < best && (!r.used || r === start)) {
          best = d;
          next = r;
        }
      }
      if (!next) break;
      // Corners passed on the way, in order along the edge.
      const corners = CORNERS(box)
        .map(([t, corner]) => ({ d: (t - from + 4) % 4, corner }))
        .filter((c) => c.d > 0 && c.d < best)
        .sort((a, b) => a.d - b.d);
      for (const c of corners) poly.push(c.corner);
      if (next === start) break;
      cur = next;
    }
    if (poly.length >= 3) land.push([...poly, poly[0]]);
  }
  land.push(...islands);
  return { land, lines, hasSea: runs.length > 0 || islands.length > 0 };
}

const RANK = { city: 0, town: 1, suburb: 2, quarter: 2, borough: 2, village: 3, neighbourhood: 4, hamlet: 5, locality: 6 };

// ---- Bake one city ----
async function bake({ id, name, bbox }) {
  const [W, S, E, N] = bbox;
  const dw = E - W;
  const dh = N - S;
  const PAD = [W - dw * 0.5, S - dh * 0.5, E + dw * 0.5, N + dh * 0.5]; // content box
  const SEA = [W - dw * 1.5, S - dh * 1.5, E + dw * 1.5, N + dh * 1.5]; // sea fill and coastline box

  const cacheFile = `scripts/data/city-${id}.json`;
  let osm;
  if (!refresh && existsSync(cacheFile)) osm = JSON.parse(readFileSync(cacheFile, "utf8"));
  else {
    const q = `[out:json][timeout:180];
(
  way["natural"="coastline"](${ob(SEA)});
  way["natural"~"^(water|wetland)$"](${ob(PAD)});
  relation["natural"~"^(water|wetland)$"](${ob(PAD)});
  way["leisure"~"^(park|nature_reserve|golf_course)$"](${ob(PAD)});
  relation["leisure"~"^(park|nature_reserve|golf_course)$"](${ob(PAD)});
  way["landuse"~"^(grass|recreation_ground)$"](${ob(PAD)});
  way["natural"="reef"](${ob(PAD)});
  relation["natural"="reef"](${ob(PAD)});
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"](${ob(PAD)});
  node["place"~"^(city|town|suburb|quarter|borough|village|neighbourhood|hamlet|locality)$"](${ob(bbox)});
);
out geom;`;
    osm = await overpass(q, id);
    mkdirSync("scripts/data", { recursive: true });
    writeFileSync(cacheFile, JSON.stringify(osm));
    console.log(`${id}: fetched ${osm.elements.length} elements → ${cacheFile}`);
  }
  const els = osm.elements;
  const tag = (e, k) => e.tags?.[k];
  const skipped = [];

  // Coastline → land, kept in OSM direction.
  const coastWays = els.filter((e) => e.type === "way" && tag(e, "natural") === "coastline").map((e) => pts(e.geometry));
  const coast = coastToLand(coastWays, SEA);

  /** Area features → normalised rings (ways and multipolygon relations), clipped to the content box. */
  const areas = (match) => {
    const rings = [];
    for (const e of els) {
      if (!match(e)) continue;
      if (e.type === "way") {
        const l = pts(e.geometry);
        if (closed(l)) rings.push(orient(l, true));
      } else if (e.type === "relation") {
        const ways = (role) => e.members.filter((m) => m.type === "way" && m.geometry && (role === "inner" ? m.role === "inner" : m.role !== "inner")).map((m) => pts(m.geometry));
        const outer = join(ways("outer"));
        const inner = join(ways("inner"));
        if (outer.open.length || inner.open.length) skipped.push(`relation ${e.id} (${e.tags?.name ?? "unnamed"}): ${outer.open.length + inner.open.length} open ring(s)`);
        for (const r of outer.rings) rings.push(orient(r, true));
        for (const r of inner.rings) rings.push(orient(r, false));
      }
    }
    return rings.filter((r) => meets(boxOf(r), PAD)).map((r) => clipRing(r, PAD)).filter(Boolean);
  };
  const water = areas((e) => tag(e, "natural") === "water");
  const park = areas(
    (e) =>
      tag(e, "natural") === "wetland" ||
      ["park", "nature_reserve", "golf_course"].includes(tag(e, "leisure")) ||
      ["grass", "recreation_ground"].includes(tag(e, "landuse")),
  );
  const reef = els
    .filter((e) => tag(e, "natural") === "reef")
    .flatMap((e) => (e.type === "way" ? [pts(e.geometry)] : (e.members ?? []).filter((m) => m.geometry).map((m) => pts(m.geometry))))
    .flatMap((l) => clipLine(l, PAD));
  const roads = (kinds, box) =>
    els.filter((e) => e.type === "way" && kinds.includes(tag(e, "highway"))).flatMap((e) => clipLine(pts(e.geometry), box));

  const labels = els
    .filter((e) => e.type === "node" && (e.tags?.["name:en"] || e.tags?.name))
    // Right-to-left names without an English form are left out: the canvas draws letter-spaced RTL text reversed.
    .filter((e) => e.tags["name:en"] || !/[֐-ࣿ]/.test(e.tags.name))
    .sort((a, b) => (RANK[a.tags.place] ?? 9) - (RANK[b.tags.place] ?? 9))
    .map((e) => [e.tags["name:en"] || e.tags.name, Math.round(e.lon * SCALE) / SCALE, Math.round(e.lat * SCALE) / SCALE]);

  // Budget (< 250 KB): minor streets outside the bbox go first, then the tolerance doubles.
  const attempts = [
    { tol: 0.00002, minorBox: PAD },
    { tol: 0.00002, minorBox: bbox },
    { tol: 0.00004, minorBox: bbox },
    { tol: 0.00008, minorBox: bbox },
    { tol: 0.00016, minorBox: bbox },
  ];
  for (const { tol, minorBox } of attempts) {
    const simp = (ls) =>
      ls.map((l) => {
        const s = simplify(l, tol);
        return closed(l) && !closed(s) ? [...s, s[0]] : s;
      });
    const data = {
      bbox,
      pad: PAD,
      sea: SEA,
      hasSea: coast.hasSea,
      land: encode(simp(coast.land), SCALE),
      coast: encode(simp(coast.lines), SCALE),
      water: encode(simp(water), SCALE),
      park: encode(simp(park), SCALE),
      reef: encode(simp(reef), SCALE),
      major: encode(simp(roads(["motorway", "trunk"], PAD)), SCALE),
      main: encode(simp(roads(["primary", "secondary"], PAD)), SCALE),
      minor: encode(simp(roads(["tertiary", "unclassified", "residential"], minorBox)), SCALE),
      labels,
      attribution: "© OpenStreetMap contributors",
    };
    const json = JSON.stringify(data);
    if (json.length <= LIMIT) {
      mkdirSync("public/geo/cities", { recursive: true });
      writeFileSync(`public/geo/cities/${id}.json`, json);
      const note = minorBox === bbox ? `, minor streets inside the bbox only` : "";
      console.log(
        `${id} (${name}): ${(json.length / 1024).toFixed(1)} KB · tol ${tol}${note} · sea ${coast.hasSea ? "yes" : "no"} · land ${coast.land.length} · water ${water.length} · park ${park.length} · labels ${labels.length}`,
      );
      for (const s of skipped) console.log(`  skipped ${s}`);
      return;
    }
  }
  throw new Error(`${id}: still over 250 KB at the largest tolerance; shrink its bbox in content/locations.ts.`);
}

let failed = false;
for (const c of cities) {
  try {
    await bake(c);
  } catch (e) {
    failed = true;
    console.error(String(e.message ?? e));
  }
}
process.exit(failed ? 1 : 0);
