import { clean, locationFor } from "@/lib/routes";
import type { Location } from "@/content/site";

/**
 * Page layout kinds and the map rect (DESIGN.md: Section city maps). A pure
 * function of the path and the viewport, never of the DOM of the page being
 * navigated to, so the camera can reach a destination's framing before the
 * page exists, and server rendering agrees with it.
 */

export type LayoutKind = "home" | "split" | "full" | "world";

const LG = 1024;
export const HEADER_H = 64;
export const STRIP_SVH = 0.3;

export function layoutKind(path: string): LayoutKind {
  const p = clean(path);
  if (p === "/") return "home";
  const loc = locationFor(p);
  if (!loc?.city) return "world";
  // Full-width pages keep the city faint behind them.
  if (/^\/systems\/[^/]+$/.test(p) || /^\/work\/[^/]+$/.test(p)) return "full";
  return "split";
}

/** The section's city for a path (null on Home and world pages). */
export function cityFor(path: string): (Location & { city: NonNullable<Location["city"]> }) | null {
  const kind = layoutKind(path);
  if (kind === "home" || kind === "world") return null;
  const loc = locationFor(clean(path));
  return loc?.city ? (loc as Location & { city: NonNullable<Location["city"]> }) : null;
}

/** Layout viewport: excludes the scrollbar, like the CSS that lays out the panel and map. */
export function viewport() {
  if (typeof window === "undefined") return { w: 1440, h: 900 };
  return { w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight };
}

export const isLgWidth = (w: number) => w >= LG;

/** Grid metrics at a width (globals.css layout tokens). */
function grid(w: number) {
  const margin = w >= 1440 ? 64 : w >= 1024 ? 48 : w >= 768 ? 32 : w >= 375 ? 20 : 16;
  const gutter = w >= 1440 ? 32 : w >= 768 ? 24 : 12;
  const wrapW = Math.min(w, 1200 + 2 * margin);
  const left = (w - wrapW) / 2 + margin;
  const colW = (wrapW - 2 * margin - 11 * gutter) / 12;
  return { margin, gutter, wrapW, left, colW };
}

/** Split pages at lg: the content panel ends where column 7 starts (CSS: --panel-w). */
export function panelRight(w: number) {
  const g = grid(w);
  return g.left + 6 * g.colW + 6 * g.gutter;
}

/** Columns 9–12 at lg (the margin), as x and width. */
export function marginCols(w: number) {
  const g = grid(w);
  const x = g.left + 8 * (g.colW + g.gutter);
  return { x, w: 4 * g.colW + 3 * g.gutter };
}

export type Rect = { x: number; y: number; w: number; h: number };

/**
 * Where the map is drawn for a path, in viewport px:
 * split → right of the panel, under the header; strip (below lg, city pages) →
 * under the header, 30svh; everything else → the whole viewport.
 */
export function mapRect(path: string, vp = viewport()): Rect {
  const kind = layoutKind(path);
  const city = kind === "split" || kind === "full";
  if (city && !isLgWidth(vp.w)) return { x: 0, y: HEADER_H, w: vp.w, h: Math.round(vp.h * STRIP_SVH) };
  if (kind === "split") {
    const x = Math.round(panelRight(vp.w));
    return { x, y: HEADER_H, w: vp.w - x, h: vp.h - HEADER_H };
  }
  return { x: 0, y: 0, w: vp.w, h: vp.h };
}

/** Is the map drawn into the strip for this path at this width? */
export const usesStrip = (path: string, vp = viewport()) => {
  const k = layoutKind(path);
  return (k === "split" || k === "full") && !isLgWidth(vp.w);
};

/**
 * Inspect: may labels use the margin (columns 9–12) on this page at lg?
 * Not on split pages (the right side is map) or Systems levels (details panel).
 */
export function labelsInMargin(path: string, vp = viewport()) {
  if (!isLgWidth(vp.w)) return false;
  const p = clean(path);
  if (layoutKind(p) === "split") return false;
  if (/^\/systems\/[^/]+$/.test(p)) return false;
  return true;
}
