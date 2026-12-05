// Bakes the hike lines for the Hobbies trail map (BRIEF.md: Hobbies → Trail map; DESIGN.md: Off duty → Trail map).
//   node scripts/bake-trails.mjs              every route in content/site.ts (cached OSM where present)
//   node scripts/bake-trails.mjs --refresh    fetch the OSM relations from Overpass again
//   node scripts/bake-trails.mjs --api        use the OSM API instead of Overpass (when Overpass is overloaded)
//   node scripts/bake-trails.mjs --inspect    print each relation's joined line (length, ends) and stop
// Run locally, never at runtime. Output: public/geo/trails/<id>.json (< 60 KB each), committed and self-hosted.
// Data © OpenStreetMap contributors (ODbL).
//
// Routes come from content/site.ts: every `route: { id, source, start, end }` (one line each).
//   source "osm": the line comes from an OSM hiking relation. A route whose id is in RELATIONS is that whole relation;
//                 a route in SECTIONS is clipped from its parent relation between the vertices nearest its start and end
//                 (the bake fails if either is more than SNAP_KM from the trail, so a section is never silently short).
//   source "gpx": the line is the hiker's own track, read from scripts/data/routes/<id>.gpx (git-ignored, never
//                 published). Only coordinates are kept (no timestamps, names or other metadata), and the first and last
//                 200 m are trimmed, so no home address ends up in the output.
// Output: { id, bbox: [w, s, e, n], start: [lon, lat], end: [lon, lat], km, line: Encoded } (delta-encoded, scale 1e5).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { encode, simplify } from "./geo-util.mjs";

const SCALE = 1e5;
const LIMIT = 60 * 1024;
const SNAP_KM = 2;
const TRIM_KM = 0.2;
const ENDPOINT = "https://overpass-api.de/api/interpreter";
/** OSM hiking relations (route=hiking). */
const RELATIONS = { int: 282071, "golan-trail": 568661, "sea-to-sea": 2860967 };
/** Routes clipped from a relation. */
const SECTIONS = { "eilat-timna": "int", "jisr-tel-aviv": "int", "tel-aviv-jerusalem": "int" };
/** Member roles that are not the main line. */
const SKIP_ROLES = new Set(["alternative", "alternate", "excursion", "approach", "connection", "link"]);

const refresh = process.argv.includes("--refresh");
/** --api: skip Overpass and use the OSM API directly. --inspect: print each relation's joined line and stop. */
const useApi = process.argv.includes("--api");
const inspect = process.argv.includes("--inspect");
const root = new URL("../", import.meta.url);

// ---- Routes from content/site.ts ----
function readRoutes() {
  const src = readFileSync(new URL("content/site.ts", root), "utf8");
  const num = String.raw`(-?\d+(?:\.\d+)?)`;
  const place = String.raw`\{ name: "([^"]+)", lat: ${num}, lon: ${num} \}`;
  const re = new RegExp(String.raw`route: \{ id: "([a-z0-9-]+)", source: "(osm|gpx)", start: ${place}, end: ${place} \}`, "g");
  const out = new Map();
  for (const m of src.matchAll(re))
    out.set(m[1], { id: m[1], source: m[2], start: { name: m[3], lat: +m[4], lon: +m[5] }, end: { name: m[6], lat: +m[7], lon: +m[8] } });
  return [...out.values()];
}

// ---- Overpass (serial, with backoff), cached in scripts/data/ ----
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function overpass(q, label) {
  for (let attempt = 0; attempt < 6; attempt++) {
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
  throw new Error(`${label}: Overpass still busy; run the bake again later.`);
}

async function relation(key) {
  const dir = new URL("scripts/data/", root);
  mkdirSync(dir, { recursive: true });
  const file = new URL(`trail-${key}.json`, dir);
  if (!refresh && existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  // The relation and any child relations (sections), with way geometry. Overpass first; when it is overloaded, the
  // OSM API's relation/<id>/full gives the same data (one relation at a time, child relations followed).
  const data = await (useApi ? Promise.reject(new Error("--api")) : overpass(`[out:json][timeout:300];relation(${RELATIONS[key]});(._;rel(r););out geom;`, key)).catch(async (e) => {
    console.log(`${key}: ${e.message.split(":").slice(-1)[0].trim()}; using the OSM API instead`);
    return { elements: await apiRelation(RELATIONS[key], key) };
  });
  writeFileSync(file, JSON.stringify(data));
  return data;
}

/** One relation from the OSM API as Overpass-style elements (members with geometry), its child relations included. */
async function apiRelation(id, label, seen = new Set()) {
  if (seen.has(id)) return [];
  seen.add(id);
  let res;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(`https://api.openstreetmap.org/api/0.6/relation/${id}/full.json`, { headers: { "User-Agent": "portfolio-map-bake/1.0" } });
    if (res.ok) break;
    if (![429, 502, 503, 504].includes(res.status)) throw new Error(`${label}: OSM API ${res.status} for relation ${id}`);
    await sleep(10000 * (attempt + 1));
  }
  if (!res.ok) throw new Error(`${label}: OSM API still busy`);
  const { elements } = await res.json();
  const nodes = new Map(elements.filter((e) => e.type === "node").map((n) => [n.id, { lat: n.lat, lon: n.lon }]));
  const ways = new Map(elements.filter((e) => e.type === "way").map((w) => [w.id, w.nodes.map((n) => nodes.get(n)).filter(Boolean)]));
  const rel = elements.find((e) => e.type === "relation" && e.id === id);
  const out = [
    {
      type: "relation",
      id,
      tags: rel.tags,
      members: rel.members.map((m) => (m.type === "way" ? { type: "way", ref: m.ref, role: m.role, geometry: ways.get(m.ref) } : m)),
    },
  ];
  for (const m of rel.members) if (m.type === "relation") out.push(...(await apiRelation(m.ref, label, seen)));
  return out;
}

// ---- Geometry ----
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;
function km([x1, y1], [x2, y2]) {
  const a = Math.sin(rad(y2 - y1) / 2) ** 2 + Math.cos(rad(y1)) * Math.cos(rad(y2)) * Math.sin(rad(x2 - x1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const length = (l) => l.reduce((s, p, i) => (i ? s + km(l[i - 1], p) : 0), 0);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Join ways that share end points into chains. */
function chains(lines) {
  const pool = lines.filter((l) => l.length >= 2).map((l) => [...l]);
  const out = [];
  while (pool.length) {
    let cur = pool.shift();
    for (let grew = true; grew; ) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        const o = pool[i];
        if (same(cur.at(-1), o[0])) cur = cur.concat(o.slice(1));
        else if (same(cur.at(-1), o.at(-1))) cur = cur.concat([...o].reverse().slice(1));
        else if (same(cur[0], o.at(-1))) cur = o.concat(cur.slice(1));
        else if (same(cur[0], o[0])) cur = [...o].reverse().concat(cur.slice(1));
        else continue;
        pool.splice(i, 1);
        grew = true;
        break;
      }
    }
    out.push(cur);
  }
  return out;
}

/**
 * One line from the chains: start with the longest, then keep attaching the chain whose end is nearest to either
 * end of the line, while that gap is under 3 km (mapping gaps, road crossings). What is left over (alternatives,
 * spurs) is dropped and reported.
 */
function assemble(cs, label) {
  const pool = [...cs].sort((a, b) => length(b) - length(a));
  let line = pool.shift();
  let maxGap = 0;
  for (;;) {
    let best = null;
    for (let i = 0; i < pool.length; i++) {
      const c = pool[i];
      for (const [gap, join] of [
        [km(line.at(-1), c[0]), () => line.concat(c)],
        [km(line.at(-1), c.at(-1)), () => line.concat([...c].reverse())],
        [km(line[0], c.at(-1)), () => c.concat(line)],
        [km(line[0], c[0]), () => [...c].reverse().concat(line)],
      ])
        if (!best || gap < best.gap) best = { gap, join, i };
    }
    if (!best || best.gap > 3) break;
    maxGap = Math.max(maxGap, best.gap);
    line = best.join();
    pool.splice(best.i, 1);
  }
  const dropped = pool.reduce((s, c) => s + length(c), 0);
  console.log(`${label}: ${length(line).toFixed(0)} km joined, largest gap bridged ${maxGap.toFixed(2)} km, ${dropped.toFixed(0)} km of side lines dropped`);
  return line;
}

function nearest(line, p) {
  let best = { i: 0, d: Infinity };
  for (let i = 0; i < line.length; i++) {
    const d = km(line[i], p);
    if (d < best.d) best = { i, d };
  }
  return best;
}

async function osmLine(key) {
  const data = await relation(key);
  const ways = [];
  for (const el of data.elements)
    if (el.type === "relation")
      for (const m of el.members) if (m.type === "way" && m.geometry && !SKIP_ROLES.has(m.role)) ways.push(m.geometry.map((g) => [g.lon, g.lat]));
  return assemble(chains(ways), key);
}

/** The hiker's own GPX: coordinates only, first and last 200 m trimmed. */
function gpxLine(id) {
  const file = new URL(`scripts/data/routes/${id}.gpx`, root);
  if (!existsSync(file)) throw new Error(`${id}: source "gpx" but scripts/data/routes/${id}.gpx is missing`);
  const src = readFileSync(file, "utf8");
  const line = [...src.matchAll(/<trkpt\b[^>]*?lat="(-?[\d.]+)"[^>]*?lon="(-?[\d.]+)"|<trkpt\b[^>]*?lon="(-?[\d.]+)"[^>]*?lat="(-?[\d.]+)"/g)].map((m) =>
    m[1] ? [+m[2], +m[1]] : [+m[3], +m[4]],
  );
  if (line.length < 2) throw new Error(`${id}: no track points in the GPX`);
  const trim = (l) => {
    let d = 0;
    let i = 1;
    for (; i < l.length && d < TRIM_KM; i++) d += km(l[i - 1], l[i]);
    return l.slice(i - 1);
  };
  const out = trim([...trim(line)].reverse()).reverse();
  if (out.length < 2) throw new Error(`${id}: the track is shorter than the trimmed ends`);
  return out;
}

// ---- Bake ----
if (inspect) {
  for (const key of Object.keys(RELATIONS)) {
    const l = await osmLine(key);
    console.log(`${key}: from ${l[0][1].toFixed(4)}, ${l[0][0].toFixed(4)} to ${l.at(-1)[1].toFixed(4)}, ${l.at(-1)[0].toFixed(4)}`);
  }
  process.exit(0);
}
const routes = readRoutes();
if (!routes.length) throw new Error("No `route: { id, source, start, end }` found in content/site.ts");
const outDir = new URL("public/geo/trails/", root);
mkdirSync(outDir, { recursive: true });
const lines = new Map();

for (const r of routes) {
  const s = [r.start.lon, r.start.lat];
  const e = [r.end.lon, r.end.lat];
  let line;
  if (r.source === "gpx") line = gpxLine(r.id);
  else {
    const key = RELATIONS[r.id] ? r.id : SECTIONS[r.id];
    if (!key) throw new Error(`${r.id}: not in RELATIONS or SECTIONS in scripts/bake-trails.mjs`);
    if (!lines.has(key)) lines.set(key, await osmLine(key));
    const full = lines.get(key);
    const a = nearest(full, s);
    const b = nearest(full, e);
    console.log(`${r.id}: ${r.start.name} is ${a.d.toFixed(2)} km from the trail, ${r.end.name} ${b.d.toFixed(2)} km`);
    for (const [p, n] of [
      [r.start, a],
      [r.end, b],
    ])
      if (n.d > SNAP_KM)
        throw new Error(`${r.id}: ${p.name} is ${n.d.toFixed(1)} km from the trail (nearest point ${full[n.i][1].toFixed(4)}, ${full[n.i][0].toFixed(4)})`);
    line = a.i <= b.i ? full.slice(a.i, b.i + 1) : full.slice(b.i, a.i + 1).reverse();
  }
  // Simplify until it fits the budget (≈ 5 m first).
  let tol = 0.00005;
  let json;
  for (;;) {
    const simple = simplify(line, tol);
    const xs = simple.map((p) => p[0]);
    const ys = simple.map((p) => p[1]);
    json = JSON.stringify({
      id: r.id,
      bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => +v.toFixed(5)),
      start: simple[0].map((v) => +v.toFixed(5)),
      end: simple.at(-1).map((v) => +v.toFixed(5)),
      km: Math.round(length(line)),
      line: encode([simple], SCALE),
    });
    if (json.length <= LIMIT) {
      console.log(`${r.id}: ${simple.length} points, ${(json.length / 1024).toFixed(1)} KB, ${Math.round(length(line))} km`);
      break;
    }
    tol *= 1.5;
  }
  writeFileSync(new URL(`${r.id}.json`, outDir), json);
}
