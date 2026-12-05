import { site, type Location } from "@/content/site";
import { locationFor, themeFor } from "@/lib/routes";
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
  if (path === "/") return restTarget();
  const loc = locationFor(path);
  if (!loc) return { ...restTarget(), ...marginAnchor() };
  return {
    lon: loc.lon,
    lat: loc.lat,
    zoom: (loc.zoom ?? 9) * 1.6,
    ...marginAnchor(),
    label: label(loc),
    highlight: loc.id,
    theme: themeFor(path),
  };
}

/**
 * Where the map goes during a travel sequence (lib/nav/travel.ts), before
 * the page changes: the new place at the viewport centre, at its own zoom
 * ("travel"), closer in ("zoom-in", leaving Home), or Home's rest ("home").
 */
export function travelTarget(path: string, kind: "travel" | "zoom-in" | "home"): Target {
  if (kind === "home" || path === "/") return restTarget();
  const loc = locationFor(path);
  if (!loc) return restTarget();
  const base = previewTarget(loc);
  return { ...base, theme: themeFor(path), zoom: base.zoom * (kind === "zoom-in" ? 2.5 : 1) };
}

/**
 * Home preview: keep the point clear of the description card (DESIGN.md:
 * World map canvas → Zoom). If the card (plus 40px, the crosshair's reach)
 * covers the viewport centre, the point moves to the middle of the larger
 * free area right of or below the card, else left of or above it.
 */
export function clearOfCard(r: DOMRect): { ax: number; ay: number } {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const c = 40;
  const centre = homeAnchor();
  const [cx, cy] = [w * centre.ax, h * centre.ay];
  if (cx < r.left - c || cx > r.right + c || cy < r.top - c || cy > r.bottom + c) return centre;
  const options = [
    [
      { room: w - r.right, at: { ax: (r.right + w) / 2 / w, ay: centre.ay } },
      { room: h - r.bottom, at: { ax: centre.ax, ay: (r.bottom + h) / 2 / h } },
    ],
    [
      { room: r.left, at: { ax: r.left / 2 / w, ay: centre.ay } },
      { room: r.top, at: { ax: centre.ax, ay: r.top / 2 / h } },
    ],
  ];
  for (const pair of options) {
    const best = pair[0].room >= pair[1].room ? pair[0] : pair[1];
    if (best.room >= 2 * c) return best.at;
  }
  return centre;
}
