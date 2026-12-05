import { site, projectNumber, visibleProjects, type CityLocation } from "@/content/site";
import { flyTo, getCamera, getTarget } from "@/lib/geo/camera";
import { pxPerDegree } from "@/lib/geo/scale";
import { targetForPath } from "@/lib/geo/targets";

/**
 * Pins on the Work city map (DESIGN.md: Work city map → Pins). A small store
 * written by the list (highlighted id, dimmed ids) and read by the geo layer,
 * which redraws on change; no animation loop runs for it.
 * Ids: "p:<slug>" for projects (numbered circles), "e:<id>" for experiences (squares).
 */

export type Pin = {
  id: string;
  kind: "project" | "experience";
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

type State = { highlighted: string | null; dimmed: ReadonlySet<string> };
let state: State = { highlighted: null, dimmed: new Set() };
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
  const map = document.querySelector(".geo-map")?.getBoundingClientRect();
  if (!map) return;
  const ky = pxPerDegree(base.zoom, map.width, map.height);
  const kx = ky * Math.cos((base.lat * Math.PI) / 180);
  const dx = (pin.place.lon - base.lon) * kx;
  const dy = (pin.place.lat - base.lat) * ky;
  const len = Math.hypot(dx, dy);
  const isStrip = "geoStrip" in document.documentElement.dataset;
  const max = 0.3 * (isStrip ? map.width : map.width / 3);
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
