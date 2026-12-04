import { site, type Location } from "@/content/site";
import { locationFor, themeFor } from "@/lib/routes";
import type { Target } from "@/lib/geo/camera";

/**
 * Camera framings (DESIGN.md: Geo layer).
 * - rest:    Home's resting view on Jerusalem, point right of the menu.
 * - preview: Home hover/focus on a menu item.
 * - section: an inner page; the point sits in the outer margin
 *            (centre of columns 9–12 at lg, top-right quarter below).
 */

const width = () => (typeof window === "undefined" ? 1440 : window.innerWidth);

function homeAnchor() {
  const w = width();
  if (w < 768) return { ax: 0.5, ay: 0.3 };
  if (w < 1024) return { ax: 0.66, ay: 0.45 };
  return { ax: 0.62, ay: 0.5 };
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

export function previewTarget(loc: Location): Target {
  return {
    lon: loc.lon,
    lat: loc.lat,
    zoom: loc.zoom ?? 9,
    ...homeAnchor(),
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
