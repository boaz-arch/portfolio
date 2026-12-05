import { site, projectNumber, visibleProjects, type CityLocation } from "@/content/site";
import { flyTo, getCamera, getTarget } from "@/lib/geo/camera";
import { pxPerDegree } from "@/lib/geo/scale";
import { targetForPath } from "@/lib/geo/targets";
import { mapRect, viewport } from "@/lib/geo/layout";
import { placeOf } from "@/lib/geo/hobbies";

/**
 * Pins on the Work city map (DESIGN.md: Work city map → Pins). A small store
 * written by the list (highlighted id, dimmed ids) and read by the geo layer,
 * which redraws on change; no animation loop runs for it.
 * Ids: "p:<slug>" for projects (numbered circles), "e:<id>" for experiences (squares).
 */

export type Pin = {
  id: string;
  kind: "project" | "experience" | "achievement";
  /** "01", … for projects; "" for experiences. */
  num: string;
  place: CityLocation;
  inProgress: boolean;
};

export function pins(): Pin[] {
  const out: Pin[] = [];
  for (const p of visibleProjects())
    if (p.cityLocation)
      out.push({ id: `p:${p.slug}`, kind: "project", num: projectNumber(p.slug), place: p.cityLocation, inProgress: p.status === "in-progress" });
  for (const e of site.experiences)
    if (e.cityLocation) out.push({ id: `e:${e.id}`, kind: "experience", num: "", place: e.cityLocation, inProgress: false });
  return out;
}

/** hot: the pin under the pointer on the map (its row shows its hover state). */
/** Hobbies: located achievements, "a:<id>" (DESIGN.md: Off duty → Pins). */
export function hobbyPins(): Pin[] {
  const out: Pin[] = [];
  for (const h of site.hobbies)
    for (const a of h.achievements) {
      const place = placeOf(a);
      if (place) out.push({ id: `a:${a.id}`, kind: "achievement", num: "", place, inProgress: false });
    }
  return out;
}

/** The pins a page shows: Work's on /work and case studies, Hobbies' on /hobbies; none elsewhere. */
export function pinsFor(path: string): Pin[] {
  if (path === "/work" || path.startsWith("/work/")) return pins();
  if (path === "/hobbies") return hobbyPins();
  return [];
}

/** Drawn half-size of a pin (circle radius or square half-side). */
export const pinR = (kind: Pin["kind"]) => (kind === "project" ? 11 : kind === "experience" ? 8 : 7);

/** selected: a pin chosen in the list (Hobbies); it stays highlighted while nothing is hovered. */
type State = { highlighted: string | null; hot: string | null; selected: string | null; dimmed: ReadonlySet<string> };
let state: State = { highlighted: null, hot: null, selected: null, dimmed: new Set() };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export const getPins = () => state;
export function subscribePins(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function highlightPin(id: string | null) {
  if (state.highlighted === id) return;
  state = { ...state, highlighted: id };
  emit();
}

export function selectPin(id: string | null) {
  if (state.selected === id) return;
  state = { ...state, selected: id };
  emit();
}

/** Pointer over a pin on the map (or off it): highlights the pin and marks its row. */
export function setHotPin(id: string | null) {
  if (state.hot === id && state.highlighted === id) return;
  state = { ...state, hot: id, highlighted: id };
  emit();
}

/**
 * Where the geo layer last drew the pins, in canvas px (DESIGN.md: Work city
 * map → Pin → list). Canvas-relative, so a strip moved by CSS on scroll
 * still hit-tests right: the canvas box is read at hit time.
 */
type Drawn = { id: string; x: number; y: number; r: number };
let drawn: { canvas: HTMLCanvasElement | null; list: Drawn[] } = { canvas: null, list: [] };
export function setDrawnPins(canvas: HTMLCanvasElement | null, list: Drawn[]) {
  drawn = { canvas, list };
}

/** Dev and checks: drawn pins in viewport px. */
export function drawnPinsInViewport() {
  const cv = drawn.canvas;
  if (!cv) return [];
  const r = cv.getBoundingClientRect();
  return drawn.list.map((p) => ({ id: p.id, x: r.left + p.x, y: r.top + p.y }));
}

/** The pin under a viewport point (radius + 4px), or null. The topmost (last drawn) wins. */
export function pinAt(clientX: number, clientY: number): string | null {
  const cv = drawn.canvas;
  if (!cv || !drawn.list.length) return null;
  const box = (cv.parentElement ?? cv).getBoundingClientRect();
  if (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom) return null;
  const r = cv.getBoundingClientRect();
  const x = clientX - r.left;
  const y = clientY - r.top;
  for (let i = drawn.list.length - 1; i >= 0; i--) {
    const p = drawn.list[i];
    if (Math.hypot(x - p.x, y - p.y) <= p.r + 4) return p.id;
  }
  return null;
}

export function setDimmed(ids: string[]) {
  const next = new Set(ids);
  if (next.size === state.dimmed.size && ids.every((i) => state.dimmed.has(i))) return;
  state = { ...state, dimmed: next };
  emit();
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Row hover/focus on /work: pan toward the pin by at most 30% of the map
 * width (400ms). Reduced motion: no pan, the highlight alone.
 */
export function panToward(id: string) {
  const pin = pins().find((p) => p.id === id);
  if (!pin || reduced() || location.pathname !== "/work") return;
  const base = targetForPath("/work");
  const vp = viewport();
  const ky = pxPerDegree(base.zoom, vp.w, vp.h);
  const kx = ky * Math.cos((base.lat * Math.PI) / 180);
  const dx = (pin.place.lon - base.lon) * kx;
  const dy = (pin.place.lat - base.lat) * ky;
  const len = Math.hypot(dx, dy);
  const max = 0.3 * mapRect("/work", vp).w;
  const f = len > max ? max / len : 1;
  void flyTo({ ...base, lon: base.lon + (dx * f) / kx, lat: base.lat + (dy * f) / ky }, { duration: 400 });
}

/** Leaving the row: back to the city framing (only if a row pan moved it). */
export function panBack() {
  if (location.pathname !== "/work") return;
  const base = targetForPath("/work");
  const t = getTarget();
  const c = getCamera();
  if (Math.abs(t.lon - base.lon) < 1e-9 && Math.abs(t.lat - base.lat) < 1e-9 && Math.abs(c.zoom - base.zoom) < 1e-6) return;
  if (reduced()) return;
  void flyTo(base, { duration: 400 });
}
