import { geoDistance, geoInterpolate } from "d3-geo";

/**
 * The map camera (DESIGN.md: Motion → Map travel). One shared store drives
 * the world map, the globe and the coordinates line, so they always agree.
 *
 * A flight moves the centre along the great circle (geoInterpolate), and
 * pulls the zoom out in proportion to the distance, so long journeys zoom
 * out, travel and come back in, while short hops stay close. Flights are
 * interruptible: a new target starts from wherever the camera is.
 *
 * Under reduced motion there is no flight: listeners get a "jump" event and
 * the geo layer fades the map out, moves it, and fades it back in.
 */

export type Camera = {
  lon: number;
  lat: number;
  /** 1 = the whole world across the viewport width. */
  zoom: number;
  /** Where the centre sits on screen, as fractions of the viewport. */
  ax: number;
  ay: number;
};

export type Target = Camera & {
  /** Shown in the coordinates line ("Jerusalem, Israel"). */
  label: string;
  /** Location id to highlight on the map and globe; null = none. */
  highlight: string | null;
  /** Theme of the highlighted place, for its accent color. */
  theme: string;
};

type Flight = {
  from: Camera;
  to: Target;
  start: number;
  duration: number;
  interp: (t: number) => [number, number];
  k: number;
  idleFrom: number;
  done: (arrived: boolean) => void;
};

export type FlyOptions = {
  /** Flight time in ms (default 700). */
  duration?: number;
  /** Minimum pull-out at mid-flight (0 = none); long journeys pull out more anyway. */
  minPullOut?: number;
};

export type GeoEvent = { type: "frame" } | { type: "jump"; dx: number; dy: number };
type Listener = (e: GeoEvent) => void;

const FLIGHT_MS = 700;
const IDLE_DEG_PER_S = 6;

let cam: Camera = { lon: 35.22, lat: 31.78, zoom: 22, ax: 0.62, ay: 0.5 };
let target: Target = { ...cam, label: "Jerusalem, Israel", highlight: null, theme: "home" };
let flight: Flight | null = null;
let idle = 0; // globe-only rotation offset (degrees of longitude)
let idleOn = false;
let idleHold = false; // pointer or focus in the Home menu
let raf = 0;
let last = 0;
const listeners = new Set<Listener>();

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2); // ≈ cubic-bezier(.65,0,.35,1)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

export function getCamera() {
  return cam;
}
export function getTarget() {
  return target;
}
/** Globe rotation offset from the idle turn, in degrees. */
export function getIdle() {
  return idle;
}
export function isFlying() {
  return flight !== null;
}

export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function emit(e: GeoEvent) {
  for (const fn of listeners) fn(e);
}

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Put the camera at a target with no motion (first paint, resize). */
export function setCamera(t: Target) {
  flight?.done(false);
  flight = null;
  target = t;
  cam = { lon: t.lon, lat: t.lat, zoom: t.zoom, ax: t.ax, ay: t.ay };
  emit({ type: "frame" });
}

/**
 * Fly to a target (interruptible). Resolves true on arrival, false if a newer
 * flight took over. Reduced motion: a jump the geo layer fades; resolves at once.
 */
export function flyTo(t: Target, opts: FlyOptions = {}): Promise<boolean> {
  const same =
    Math.abs(wrap(t.lon - target.lon)) < 1e-6 &&
    Math.abs(t.lat - target.lat) < 1e-6 &&
    Math.abs(t.zoom - target.zoom) < 1e-6 &&
    t.ax === target.ax &&
    t.ay === target.ay;
  const highlightChanged = t.highlight !== target.highlight || t.label !== target.label;
  target = t;
  if (same && !flight) {
    if (highlightChanged) emit({ type: "frame" });
    return Promise.resolve(true);
  }
  flight?.done(false);

  if (reducedMotion()) {
    const dx = Math.sign(wrap(t.lon - cam.lon));
    const dy = -Math.sign(t.lat - cam.lat);
    flight = null;
    cam = { lon: t.lon, lat: t.lat, zoom: t.zoom, ax: t.ax, ay: t.ay };
    idle = 0;
    emit({ type: "jump", dx, dy });
    return Promise.resolve(true);
  }

  const a: [number, number] = [cam.lon, cam.lat];
  const b: [number, number] = [t.lon, t.lat];
  const deg = (geoDistance(a, b) * 180) / Math.PI;
  let done: (arrived: boolean) => void = () => {};
  const promise = new Promise<boolean>((resolve) => (done = resolve));
  flight = {
    from: { ...cam },
    to: t,
    start: performance.now(),
    duration: opts.duration ?? FLIGHT_MS,
    interp: geoInterpolate(a, b),
    // Long journeys pull out (up to 4× wider at mid-flight); short hops barely.
    k: Math.max(Math.min(Math.max(deg / 40, 0), 3), opts.minPullOut ?? 0),
    idleFrom: idle,
    done,
  };
  start();
  return promise;
}

/** The slow idle turn of the globe (Home only; off under reduced motion). */
export function setIdle(on: boolean) {
  idleOn = on && !reducedMotion();
  if (idleOn) start();
}

/** The idle turn pauses while the pointer or focus is in the Home menu. */
export function setIdleHold(hold: boolean) {
  idleHold = hold;
  if (!hold && idleOn) start();
}

function start() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function tick(now: number) {
  raf = 0;
  const dt = Math.min(now - last, 100) / 1000;
  last = now;

  if (flight) {
    const t = Math.min((now - flight.start) / flight.duration, 1);
    const e = ease(t);
    const [lon, lat] = flight.interp(e);
    const z = Math.exp(lerp(Math.log(flight.from.zoom), Math.log(flight.to.zoom), e)) / (1 + flight.k * Math.sin(Math.PI * e));
    cam = {
      lon,
      lat,
      zoom: z,
      ax: lerp(flight.from.ax, flight.to.ax, e),
      ay: lerp(flight.from.ay, flight.to.ay, e),
    };
    // The globe's idle offset settles to 0 so it faces the target on arrival.
    idle = flight.idleFrom * (1 - e);
    if (t >= 1) {
      cam = { lon: flight.to.lon, lat: flight.to.lat, zoom: flight.to.zoom, ax: flight.to.ax, ay: flight.to.ay };
      const done = flight.done;
      flight = null;
      done(true);
    }
  } else if (idleOn && !idleHold && !document.hidden) {
    idle = wrap(idle + IDLE_DEG_PER_S * dt);
  }

  emit({ type: "frame" });
  if (flight || (idleOn && !idleHold)) raf = requestAnimationFrame(tick);
}

/** "31.78° N · 35.22° E" */
export function formatCoords(lat: number, lon: number) {
  const la = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}`;
  const lo = `${Math.abs(wrap(lon)).toFixed(2)}° ${wrap(lon) >= 0 ? "E" : "W"}`;
  return `${la} · ${lo}`;
}

export { wrap as wrapLon };
