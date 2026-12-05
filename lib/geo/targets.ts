import { site, type Location } from "@/content/site";
import { clean, locationFor, projectBySlug, themeFor } from "@/lib/routes";
import { PIN_ZOOM, cityFrame } from "@/lib/geo/city";
import { hobbyFraming } from "@/lib/geo/hobbies";
import type { Target } from "@/lib/geo/camera";

/**
 * Camera framings (DESIGN.md: Geo layer).
 * - rest:    Home's resting view on Jerusalem, point at the viewport centre.
 * - preview: Home hover/focus on a menu item.
 * - section: an inner page; the point sits in the outer margin
 *            (centre of columns 9–12 at lg, top-right quarter below).
 */

const width = () => (typeof window === "undefined" ? 1440 : window.innerWidth);

/** Home: the point at the viewport centre, at every width (DESIGN.md: World map canvas → Zoom). */
function homeAnchor() {
  return { ax: 0.5, ay: 0.5 };
}

function marginAnchor() {
  const w = width();
  if (w < 1024) return { ax: 0.78, ay: 0.3 };
  const margin = w >= 1440 ? 64 : 48;
  const wrapW = Math.min(w, 1200 + 2 * margin);
  const left = (w - wrapW) / 2 + margin;
  const content = wrapW - 2 * margin;
  return { ax: (left + content * 0.875) / w, ay: 0.5 };
}

const label = (l: { name: string; region: string }) => `${l.name}, ${l.region}`;

export function restTarget(): Target {
  const r = site.mapRest;
  return { lon: r.lon, lat: r.lat, zoom: r.zoom, ...homeAnchor(), label: label(r), highlight: null, theme: "home" };
}

export function previewTarget(loc: Location, anchor: { ax: number; ay: number } = homeAnchor()): Target {
  return {
    lon: loc.lon,
    lat: loc.lat,
    zoom: loc.zoom ?? 9,
    ...anchor,
    label: label(loc),
    highlight: loc.id,
    theme: themeFor(loc.route),
  };
}

export function targetForPath(path: string): Target {
  const p = clean(path);
  if (p === "/") return restTarget();
  // A section's own city at street level (DESIGN.md: Section city maps → Camera); a case study zooms onto its pin.
  const frame = typeof window === "undefined" ? null : cityFrame(p);
  if (frame) {
    const label = `${frame.loc.name}, ${frame.loc.region}`;
    const pin = p.startsWith("/work/") ? projectBySlug(p.slice("/work/".length))?.cityLocation : undefined;
    // Hobbies: the camera follows the selected hobby or achievement (the one section that leaves its city).
    const hobby = p === "/hobbies" ? hobbyFraming() : null;
    if (hobby) return { ...hobby, highlight: frame.loc.id, theme: themeFor(p) };
    if (pin)
      return { lon: pin.lon, lat: pin.lat, zoom: frame.zoom * PIN_ZOOM, ax: frame.ax, ay: frame.ay, label: `${pin.name}, ${frame.city.name}`, highlight: frame.loc.id, theme: themeFor(p) };
    return { lon: frame.city.lon, lat: frame.city.lat, zoom: frame.zoom, ax: frame.ax, ay: frame.ay, label, highlight: frame.loc.id, theme: themeFor(p) };
  }
  // No city (accessibility, the challenge page, 404): the faint world view, point in the margin.
  const loc = locationFor(p);
  if (!loc) return { ...restTarget(), ...marginAnchor() };
  return { lon: loc.lon, lat: loc.lat, zoom: (loc.zoom ?? 9) * 1.6, ...marginAnchor(), label: label(loc), highlight: loc.id, theme: themeFor(p) };
}

/**
 * Where the map goes during a travel sequence (lib/nav/travel.ts), before
 * the page changes: the new place at the viewport centre, at its own zoom
 * ("travel"), closer in ("zoom-in", leaving Home), or Home's rest ("home").
 */
export function travelTarget(path: string, kind: "travel" | "zoom-in" | "home"): Target {
  if (kind === "home" || path === "/") return restTarget();
  // A city destination: land in its final street-level framing (viewport space), so arrival never moves.
  if (cityFrame(clean(path))) return targetForPath(path);
  const loc = locationFor(path);
  if (!loc) return restTarget();
  const base = previewTarget(loc);
  return { ...base, theme: themeFor(path), zoom: base.zoom * (kind === "zoom-in" ? 2.5 : 1) };
}

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Home preview: nothing hides the point (DESIGN.md: World map canvas → Zoom).
 * The spot nearest the viewport centre that keeps 56px clear of every box
 * (card, menu text, name block, tools row, globe) and 40px inside the
 * viewport; failing that, the larger free area right of or below the card.
 */
export function clearSpot(card: Box, obstacles: Box[]): { ax: number; ay: number } {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const c = 56;
  const edge = 40;
  const centre = homeAnchor();
  const [cx, cy] = [w * centre.ax, h * centre.ay];
  const boxes = [card, ...obstacles];
  const clear = (x: number, y: number) => boxes.every((r) => x < r.left - c || x > r.right + c || y < r.top - c || y > r.bottom + c);
  if (clear(cx, cy)) return centre;
  let best: [number, number] | null = null;
  let bestD = Infinity;
  for (let y = edge; y <= h - edge; y += 8) {
    for (let x = edge; x <= w - edge; x += 8) {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d < bestD && clear(x, y)) {
        best = [x, y];
        bestD = d;
      }
    }
  }
  if (best) return { ax: best[0] / w, ay: best[1] / h };
  const right = w - card.right;
  const below = h - card.bottom;
  return right >= below ? { ax: (card.right + w) / 2 / w, ay: centre.ay } : { ax: centre.ax, ay: (card.bottom + h) / 2 / h };
}
