import { decode, type Encoded } from "@/lib/geo/decode";
import { ease } from "@/lib/geo/camera";

/**
 * The Hobbies trail map (BRIEF.md: Hobbies → Trail map; DESIGN.md: Off duty → Trail map).
 * A small store the list writes and the geo layer reads: which trail shows, and how much of it is drawn.
 * Trail files (public/geo/trails/<id>.json, baked by scripts/bake-trails.mjs) load only when asked for:
 * prefetched on hover or focus, loaded on select. Frames run only while a trace or fade is in progress.
 */

export type TrailData = {
  id: string;
  bbox: [number, number, number, number];
  km: number;
  /** [lon, lat] points, start to finish. */
  line: number[][];
  /** Cumulative length at each point (degrees, longitude scaled by cos(lat)), for tracing by path length. */
  cum: number[];
};

type Raw = { id: string; bbox: [number, number, number, number]; km: number; line: Encoded };

export type ShownTrail = {
  data: TrailData;
  /** The planned line (dashed grey, no trace). */
  planned: boolean;
  /** 0..1 of the line drawn (by path length). */
  progress: number;
  /** 0..1 opacity (the planned line fades in). */
  alpha: number;
};

const TRACE_MS = 1200;
const FADE_MS = 300;

const cache = new Map<string, Promise<TrailData>>();

export function loadTrail(id: string): Promise<TrailData> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/geo/trails/${id}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`trail ${id}: ${r.status}`);
        return r.json() as Promise<Raw>;
      })
      .then((raw) => {
        const line = decode(raw.line)[0] ?? [];
        const cum = [0];
        for (let i = 1; i < line.length; i++) {
          const cos = Math.cos((((line[i][1] + line[i - 1][1]) / 2) * Math.PI) / 180);
          cum.push(cum[i - 1] + Math.hypot((line[i][0] - line[i - 1][0]) * cos, line[i][1] - line[i - 1][1]));
        }
        return { id: raw.id, bbox: raw.bbox, km: raw.km, line, cum };
      });
    p.catch(() => cache.delete(id)); // a failed load can be tried again
    cache.set(id, p);
  }
  return p;
}

/** Hover or focus: start loading, ignore failures. */
export function prefetchTrail(id: string) {
  loadTrail(id).catch(() => {});
}

let shown: ShownTrail | null = null;
let raf = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export const getTrail = () => shown;
export function subscribeTrail(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Show a trail, not yet drawn (progress 0): the line appears when reveal() runs after the flight. Null clears it. */
export function setTrail(data: TrailData | null, planned = false) {
  cancelAnimationFrame(raf);
  shown = data ? { data, planned, progress: 0, alpha: 0 } : null;
  emit();
}

/** Trace the line (hikes) or fade it in (planned); at once under reduced motion. */
export function reveal(id: string) {
  const s = shown;
  if (!s || s.data.id !== id) return;
  cancelAnimationFrame(raf);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    shown = { ...s, progress: 1, alpha: 1 };
    emit();
    return;
  }
  const t0 = performance.now();
  const ms = s.planned ? FADE_MS : TRACE_MS;
  const tick = (now: number) => {
    if (shown?.data !== s.data) return;
    const t = Math.min((now - t0) / ms, 1);
    shown = s.planned ? { ...s, progress: 1, alpha: t } : { ...s, progress: ease(t), alpha: 1 };
    emit();
    if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
