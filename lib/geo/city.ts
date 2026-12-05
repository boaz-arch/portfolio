import { site } from "@/content/site";
import { decode, type Encoded } from "@/lib/geo/decode";

/**
 * The Work city map (DESIGN.md: Work city map): the fitted street-level
 * zoom, the map area it fits into, the strip mode below lg, and the baked
 * OSM layers (public/geo/work-city.json, from scripts/bake-city.mjs).
 */

export const CITY_URL = "/geo/work-city.json";
const LG = 1024;
const isLg = () => window.innerWidth >= LG;

type Box = [number, number, number, number];
type Lines = number[][][];
export type CityData = {
  bbox: Box;
  pad: Box;
  sea: Box;
  land: Lines;
  coast: Lines;
  water: Lines;
  park: Lines;
  reef: Lines;
  major: Lines;
  main: Lines;
  minor: Lines;
  labels: [string, number, number][];
};
type RawCity = Omit<CityData, "land" | "coast" | "water" | "park" | "reef" | "major" | "main" | "minor"> &
  Record<"land" | "coast" | "water" | "park" | "reef" | "major" | "main" | "minor", Encoded>;

let cache: Promise<CityData | null> | null = null;
/** Fetched once, after first paint, only when /work or a case study is shown. */
export function loadCity(): Promise<CityData | null> {
  cache ??= fetch(CITY_URL)
    .then((r) => r.json() as Promise<RawCity>)
    .then((raw) => ({
      ...raw,
      land: decode(raw.land),
      coast: decode(raw.coast),
      water: decode(raw.water),
      park: decode(raw.park),
      reef: decode(raw.reef),
      major: decode(raw.major),
      main: decode(raw.main),
      minor: decode(raw.minor),
    }))
    .catch(() => null);
  return cache;
}

export const isWorkPath = (path: string) => path === "/work" || path.startsWith("/work/");

/** /work below lg draws the map into the strip at the top of the page. */
export function stripEl(): HTMLElement | null {
  if (typeof window === "undefined" || isLg()) return null;
  const el = document.querySelector<HTMLElement>("[data-map-strip]");
  return el && el.offsetHeight > 0 ? el : null;
}

/** The canvas box: the strip in strip mode, else the viewport. */
function canvasSize() {
  const strip = "geoStrip" in document.documentElement.dataset ? stripEl() : null;
  return strip ? { w: window.innerWidth, h: strip.offsetHeight } : { w: window.innerWidth, h: window.innerHeight };
}

/** Columns 9–12 at lg (the margin), as a width in px. */
function marginWidth() {
  const w = window.innerWidth;
  const margin = w >= 1440 ? 64 : 48;
  const wrapW = Math.min(w, 1200 + 2 * margin);
  return ((wrapW - 2 * margin) * 4) / 12;
}

/**
 * The map area the city is fitted into: the strip (/work below lg), the
 * margin column at lg, or the top-right quarter on a narrow case study.
 */
function area(kind: "work" | "case") {
  const { w, h } = canvasSize();
  if (kind === "work" && "geoStrip" in document.documentElement.dataset) return { aw: w, ah: h, w, h };
  if (isLg()) return { aw: marginWidth(), ah: h * 0.8, w, h };
  return { aw: w * 0.44, ah: h * 0.4, w, h };
}

/**
 * Street level: the zoom at which the bbox fills 90% of the map area in both
 * directions, times workCity.zoom. Camera scale: zoom · max(w, h) / 360 px per degree.
 */
export function cityZoom(kind: "work" | "case" = "work") {
  const c = site.workCity;
  const [W, S, E, N] = c.bbox;
  const { aw, ah, w, h } = area(kind);
  const cos = Math.cos((c.lat * Math.PI) / 180);
  const pxPerDeg = 0.9 * Math.min(aw / ((E - W) * cos), ah / (N - S));
  return ((pxPerDeg * 360) / Math.max(w, h)) * (c.zoom ?? 1);
}

export const PIN_ZOOM = 2.5;

/** 0 → 1 as the camera passes 0.25× → 0.6× city zoom (city layer in, world grid and coast out). */
export function cityAlpha(zoom: number) {
  if (typeof window === "undefined") return 0;
  const z = zoom / cityZoom("work");
  return Math.min(1, Math.max(0, (z - 0.25) / (0.6 - 0.25)));
}
