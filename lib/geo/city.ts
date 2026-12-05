import type { City } from "@/content/locations";
import { decode, type Encoded } from "@/lib/geo/decode";
import { HEADER_H, cityFor, layoutKind, mapRect, marginCols, usesStrip, viewport, type Rect } from "@/lib/geo/layout";

/**
 * Section city maps (DESIGN.md: Section city maps): baked OSM layers per
 * city (public/geo/cities/<id>.json, from scripts/bake-city.mjs), the fitted
 * street-level framing for a path, and the city layer's fade.
 */

export const cityUrl = (id: string) => `/geo/cities/${id}.json`;

type Box = [number, number, number, number];
type Lines = number[][][];
const LAYERS = ["land", "coast", "water", "park", "reef", "major", "main", "minor"] as const;
export type CityData = { id: string; bbox: Box; pad: Box; sea: Box; hasSea: boolean; labels: [string, number, number][] } & Record<
  (typeof LAYERS)[number],
  Lines
>;
type RawCity = Omit<CityData, (typeof LAYERS)[number] | "id"> & Record<(typeof LAYERS)[number], Encoded>;

const cache = new Map<string, Promise<CityData | null>>();
const loaded = new Map<string, CityData>();
const listeners = new Set<() => void>();

/** Load (once) a city's file. Used for the current page, nav prefetch and travel. */
export function loadCity(id: string): Promise<CityData | null> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(cityUrl(id))
      .then((r) => (r.ok ? (r.json() as Promise<RawCity>) : Promise.reject(r.status)))
      .then((raw) => {
        const data = { ...raw, id, hasSea: raw.hasSea ?? true } as unknown as CityData;
        for (const k of LAYERS) (data as Record<string, unknown>)[k] = decode(raw[k]);
        loaded.set(id, data);
        listeners.forEach((fn) => fn());
        return data;
      })
      .catch(() => {
        cache.delete(id);
        return null;
      });
    cache.set(id, p);
  }
  return p;
}

/** Cities already loaded (the geo layer draws every one in view). */
export const loadedCities = () => loaded;
export function onCityLoaded(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Start loading a path's city (nav hover/focus, Home preview, travel). No-op on Home and world pages. */
export function prefetchCity(path: string): Promise<CityData | null> {
  const loc = cityFor(path);
  return loc ? loadCity(loc.id) : Promise.resolve(null);
}

export const isWorkPath = (path: string) => path === "/work" || path.startsWith("/work/");

/** px per degree of latitude that fits a bbox into 90% of an area. */
function fitPx(city: City, area: Rect) {
  const [W, S, E, N] = city.bbox;
  const cos = Math.cos((city.lat * Math.PI) / 180);
  return 0.9 * Math.min(area.w / ((E - W) * cos), area.h / (N - S));
}

/** The area a path's city is fitted into: the map rect, or the margin columns on a full page at lg. */
function fitArea(path: string, vp = viewport()): Rect {
  if (layoutKind(path) === "full" && !usesStrip(path, vp)) {
    const m = marginCols(vp.w);
    return { x: m.x, y: HEADER_H, w: m.w, h: (vp.h - HEADER_H) * 0.8 };
  }
  return mapRect(path, vp);
}

/**
 * The camera framing of a path's city at street level, in viewport space:
 * zoom scaled by the viewport's larger side, anchor as viewport fractions.
 */
export function cityFrame(path: string, vp = viewport()) {
  const loc = cityFor(path);
  if (!loc) return null;
  const area = fitArea(path, vp);
  const zoom = ((fitPx(loc.city, area) * 360) / Math.max(vp.w, vp.h)) * (loc.city.zoom ?? 1);
  return { loc, city: loc.city, zoom, ax: (area.x + area.w / 2) / vp.w, ay: (area.y + area.h / 2) / vp.h };
}

export const PIN_ZOOM = 2.5;

/**
 * City layer fade: 0 → 1 as the city's bbox grows from 120px to 300px across
 * on screen (street detail only near city zoom; the world grid fades out in step).
 */
export function cityAlpha(zoom: number, bbox: Box, lat: number, vp = viewport()) {
  const ky = (zoom * Math.max(vp.w, vp.h)) / 360;
  const px = (bbox[2] - bbox[0]) * Math.cos((lat * Math.PI) / 180) * ky;
  return Math.min(1, Math.max(0, (px - 120) / 180));
}
