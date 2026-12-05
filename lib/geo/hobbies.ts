import { site } from "@/content/site";
import { cityFrame } from "@/lib/geo/city";
import { mapRect, viewport } from "@/lib/geo/layout";

/**
 * The Hobbies map focus (DESIGN.md: Off duty → The map on Hobbies). Hobbies
 * is the one section whose map leaves its city: the camera follows the
 * selection. The focus lives here (not in a component) so the camera
 * framing (lib/geo/targets.ts) reads it, and a resize keeps it.
 */
export type HobbyFocus = { kind: "all" } | { kind: "hobby"; id: string } | { kind: "achievement"; id: string };

let focus: HobbyFocus = { kind: "all" };
export const getHobbyFocus = () => focus;
export function setHobbyFocus(f: HobbyFocus) {
  focus = f;
}

/** A place outside Eilat: about 1.5° across the map area. */
const REGION_DEG = 1.5;

type Place = { name: string; lat: number; lon: number };

function places(f: HobbyFocus): Place[] {
  if (f.kind === "all") return [];
  if (f.kind === "achievement") {
    for (const h of site.hobbies) for (const a of h.achievements) if (a.id === f.id && a.location) return [a.location];
    return [];
  }
  return (site.hobbies.find((h) => h.id === f.id)?.achievements ?? []).flatMap((a) => (a.location ? [a.location] : []));
}

/** Camera framing for /hobbies under the current focus, or null for the city's own framing. */
export function hobbyFraming() {
  const frame = cityFrame("/hobbies");
  const pts = places(focus);
  if (!frame || !pts.length) return null;
  const [W, S, E, N] = frame.city.bbox;
  const inCity = (p: Place) => p.lon >= W && p.lon <= E && p.lat >= S && p.lat <= N;
  const lons = pts.map((p) => p.lon);
  const lats = pts.map((p) => p.lat);
  const lon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const lat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const label = focus.kind === "achievement" ? pts[0].name : `${pts.length} places`;
  // Everything inside Eilat: stay at street level.
  if (pts.every(inCity)) return { lon, lat, zoom: frame.zoom, ax: frame.ax, ay: frame.ay, label };
  // Otherwise fit the places (at least a regional view across), never closer than street level.
  const vp = viewport();
  const area = mapRect("/hobbies", vp);
  const cos = Math.cos((lat * Math.PI) / 180);
  const spanLon = Math.max((Math.max(...lons) - Math.min(...lons)) * 1.4, REGION_DEG / Math.max(cos, 0.2));
  const spanLat = Math.max((Math.max(...lats) - Math.min(...lats)) * 1.4, (REGION_DEG * area.h) / area.w);
  const px = Math.min(area.w / (spanLon * cos), area.h / spanLat);
  const zoom = Math.min((px * 360) / Math.max(vp.w, vp.h), frame.zoom);
  return { lon, lat, zoom, ax: frame.ax, ay: frame.ay, label };
}
