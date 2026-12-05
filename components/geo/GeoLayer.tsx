"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { geoGraticule, geoOrthographic, geoPath, geoProjection, geoDistance, type GeoProjection } from "d3-geo";
import { CITIES } from "@/lib/geo/cities";
import { site } from "@/content/site";
import { getCamera, getIdle, getTarget, setCamera, flyTo, setIdle, subscribe, wrapLon, type GeoEvent } from "@/lib/geo/camera";
import { targetForPath } from "@/lib/geo/targets";
import { useGlobePaused } from "@/lib/geo/globe-pause";
import { recordFrame, setGeoData } from "@/lib/geo/stats";
import { decode, type Encoded } from "@/lib/geo/decode";

/**
 * The geo layer (DESIGN.md: Geo layer). One persistent layer in the root
 * layout, outside every page's <ViewTransition>, so it never reloads:
 * the world map (full viewport, equirectangular) and the wireframe globe
 * (orthographic). Both canvases are aria-hidden decoration; everything they
 * show is also in the page as text.
 *
 * Frames are drawn only while the camera moves (a flight or the idle globe
 * turn); otherwise nothing runs. Geo data loads after first paint.
 */

type Lines = number[][][];
/** Decoded world.json (scripts/build-geo.mjs): coast layers, lakes (no rivers) and the globe's coarse set. */
type GeoData = { box: [number, number, number, number]; outer: Lines; inner: Lines; detail: Lines; lakes: Lines; globe: Lines; globeLakes: Lines };
type RawGeo = { box: [number, number, number, number] } & Record<"outer" | "inner" | "detail" | "lakes" | "globe" | "globeLakes", Encoded>;
type Colors = {
  line: string;
  grid: string;
  label: string;
  mark: string;
  strong: string;
  dot: string;
  crossDot: string;
  crossRing: string;
  crossArm: string;
  /** The globe keeps its own line color (DESIGN.md: Globe canvas). */
  globeLine: string;
  /** Solid fill of the globe disk, so the map never shows through it. */
  globeFill: string;
  /** The active place on the globe: text color (no section accents). */
  text: string;
};

const DATA_URL = "/geo/world.json";
const DETAIL_ZOOM = 14;
const GRATICULE_STEPS = [2, 5, 10, 30];
const MIN_LABEL_GAP = 64;

export function GeoLayer() {
  const pathname = usePathname();
  const mapRef = useRef<HTMLCanvasElement>(null);
  const globeRef = useRef<HTMLCanvasElement>(null);
  const mapWrap = useRef<HTMLDivElement>(null);
  const data = useRef<GeoData | null>(null);
  const colors = useRef<Colors | null>(null);
  const first = useRef(true);
  const paused = useGlobePaused();
  const isHome = pathname === "/";

  // Mirror the mode for CSS (map intensity, globe size and position).
  useEffect(() => {
    document.documentElement.dataset.geo = isHome ? "home" : "section";
  }, [isHome]);

  // Fly with every navigation; the first page puts the camera in place.
  useEffect(() => {
    const t = targetForPath(pathname);
    if (first.current) {
      first.current = false;
      setCamera(t);
    } else {
      flyTo(t);
    }
  }, [pathname]);

  // The idle globe turn: Home only, not paused (WCAG 2.2.2), not under reduced motion.
  useEffect(() => {
    setIdle(isHome && !paused);
    return () => setIdle(false);
  }, [isHome, paused]);

  // Drawing, sizing, theme and data.
  useEffect(() => {
    const map = mapRef.current!;
    const globe = globeRef.current!;
    const html = document.documentElement;

    const readColors = () => {
      const cs = getComputedStyle(html);
      const v = (n: string) => cs.getPropertyValue(n).trim();
      const forced = matchMedia("(forced-colors: active)").matches;
      colors.current = forced
        ? {
            line: "CanvasText",
            grid: "CanvasText",
            label: "CanvasText",
            mark: "CanvasText",
            strong: "CanvasText",
            dot: "CanvasText",
            crossDot: "CanvasText",
            crossRing: "CanvasText",
            crossArm: "CanvasText",
            globeLine: "CanvasText",
            globeFill: "Canvas",
            text: "CanvasText",
          }
        : {
            line: v("--c-map-line"),
            grid: v("--c-map-grid"),
            label: v("--c-map-label"),
            dot: v("--c-map-dot"),
            crossDot: v("--c-map-cross-dot"),
            crossRing: v("--c-map-cross-ring"),
            crossArm: v("--c-map-cross-arm"),
            globeLine: v("--c-globe-line"),
            globeFill: v("--c-map-bg"),
            mark: v("--c-text-secondary"),
            strong: v("--c-border-strong"),
            text: v("--c-text"),
          };
    };

    const size = (c: HTMLCanvasElement) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = c.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      return { w: r.width, h: r.height, dpr };
    };

    const draw = () => {
      const t0 = performance.now();
      if (!colors.current) readColors();
      drawMap(map, size(map), data.current, colors.current!);
      drawGlobe(globe, size(globe), data.current, colors.current!);
      recordFrame(performance.now() - t0);
    };

    const onEvent = (e: GeoEvent) => {
      if (e.type === "jump") fadeShift(mapWrap.current, globe, e.dx, e.dy, draw);
      else draw();
    };
    const unsubscribe = subscribe(onEvent);

    // Theme changes swap the tokens: read them again and redraw once.
    const themeObserver = new MutationObserver(() => {
      readColors();
      draw();
    });
    themeObserver.observe(html, { attributes: true, attributeFilter: ["data-theme"] });

    // Resize: re-anchor the current framing (anchors depend on width) and redraw.
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const t = targetForPath(location.pathname);
        const cur = getTarget();
        // Keep a Home hover preview where it is; only the anchor changes.
        setCamera(cur.highlight && location.pathname === "/" ? { ...cur, ax: t.ax, ay: t.ay } : t);
      });
    });
    ro.observe(map);
    ro.observe(globe);

    // Load the coastlines after first paint, so the name and menu never wait.
    let cancelled = false;
    const load = () =>
      fetch(DATA_URL)
        .then((r) => r.json() as Promise<RawGeo>)
        .then((raw) => {
          if (cancelled) return;
          data.current = {
            box: raw.box,
            outer: decode(raw.outer),
            inner: decode(raw.inner),
            detail: decode(raw.detail),
            lakes: decode(raw.lakes),
            globe: decode(raw.globe),
            globeLakes: decode(raw.globeLakes),
          };
          setGeoData(DATA_URL);
          draw();
        })
        .catch(() => {
          /* no map: the page works without it */
        });
    const idleId =
      "requestIdleCallback" in window ? window.requestIdleCallback(load, { timeout: 1000 }) : globalThis.setTimeout(load, 200);

    draw();
    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId as number);
      else clearTimeout(idleId as number);
      unsubscribe();
      themeObserver.disconnect();
      ro.disconnect();
      cancelAnimationFrame(resizeRaf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="geo-layer">
      <div ref={mapWrap} className="geo-map">
        <canvas ref={mapRef} />
      </div>
      <canvas ref={globeRef} className="geo-globe" />
    </div>
  );
}

/** Reduced motion: fade the map out, move it, fade it back in with a 12px shift in the direction of travel. */
function fadeShift(wrap: HTMLElement | null, globe: HTMLCanvasElement, dx: number, dy: number, draw: () => void) {
  const els = [wrap, globe].filter(Boolean) as HTMLElement[];
  const out = els.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-in", fill: "forwards" }));
  out[0]?.finished
    .then(() => {
      draw();
      for (const [i, el] of els.entries()) {
        el.animate(
          [
            { opacity: 0, transform: `translate(${dx * 12}px, ${dy * 12}px)` },
            { opacity: 1, transform: "translate(0, 0)" },
          ],
          { duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
        out[i].cancel();
      }
    })
    .catch(() => draw());
}

function multi(lines: number[][][]) {
  return { type: "MultiLineString" as const, coordinates: lines };
}

/** Vertical pixels per degree of latitude for a camera zoom (DESIGN.md: Projection). */
export function pxPerDegree(zoom: number, w: number, h: number) {
  return (zoom * Math.max(w, h)) / 360;
}

/**
 * Equirectangular with its standard parallel at the camera's latitude:
 * x = λ·cos φ₀, y = φ, so shapes keep their proportions where you look.
 */
function mapProjection(w: number, h: number): { projection: GeoProjection; kx: number; ky: number } {
  const c = getCamera();
  const ky = pxPerDegree(c.zoom, w, h);
  const cos0 = Math.cos((c.lat * Math.PI) / 180);
  const projection = geoProjection((lambda: number, phi: number) => [lambda * cos0, phi])
    .rotate([-c.lon, 0])
    .center([0, c.lat])
    .scale((ky * 180) / Math.PI)
    .translate([c.ax * w, c.ay * h])
    .clipExtent([
      [-2, -2],
      [w + 2, h + 2],
    ]);
  return { projection, kx: ky * cos0, ky };
}

function grey(t: number) {
  // Decorative dot greys from #161718 to #3c3c3c.
  const v = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgb(${v(0x16, 0x3c)} ${v(0x17, 0x3c)} ${v(0x18, 0x3c)})`;
}

function drawMap(canvas: HTMLCanvasElement, { w, h, dpr }: { w: number; h: number; dpr: number }, data: GeoData | null, col: Colors) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cam = getCamera();
  const target = getTarget();
  const { projection, kx, ky } = mapProjection(w, h);
  const path = geoPath(projection, ctx);
  const home = document.documentElement.dataset.geo === "home" || !!document.documentElement.dataset.travel;
  const light = document.documentElement.dataset.theme === "light";

  // Graticule: the finest step whose meridians stay ≥ 64px apart (5° at the resting zoom).
  const step = GRATICULE_STEPS.find((s) => s * kx >= MIN_LABEL_GAP) ?? 30;
  const lonMin = cam.lon - (cam.ax * w) / kx;
  const lonMax = cam.lon + ((1 - cam.ax) * w) / kx;
  const latMax = Math.min(90, cam.lat + (cam.ay * h) / ky);
  const latMin = Math.max(-90, cam.lat - ((1 - cam.ay) * h) / ky);
  const xOf = (lon: number) => cam.ax * w + wrapLon(lon - cam.lon) * kx;
  const yOf = (lat: number) => cam.ay * h - (lat - cam.lat) * ky;

  ctx.lineWidth = 1;
  ctx.strokeStyle = col.grid;
  ctx.beginPath();
  const meridians: number[] = [];
  if (lonMax - lonMin < 360) {
    for (let lon = Math.ceil(lonMin / step) * step; lon <= lonMax; lon += step) {
      const x = Math.round(xOf(lon)) + 0.5;
      meridians.push(lon);
      ctx.moveTo(x, Math.max(0, yOf(90)));
      ctx.lineTo(x, Math.min(h, yOf(-90)));
    }
  }
  const parallels: number[] = [];
  for (let lat = Math.ceil(latMin / step) * step; lat <= latMax; lat += step) {
    const y = Math.round(yOf(lat)) + 0.5;
    parallels.push(lat);
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Coastlines: 50m everywhere; 10m inside the Israel box when zoomed in close. Lakes as outlines (no rivers).
  if (data) {
    ctx.strokeStyle = col.line;
    ctx.lineJoin = "round";
    ctx.beginPath();
    path(multi(data.outer));
    path(multi(cam.zoom >= DETAIL_ZOOM ? data.detail : data.inner));
    path(multi(data.lakes));
    ctx.stroke();
  }

  // Degree labels (Home): meridians along the top, parallels at the right edge.
  if (home) {
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-atkinson-mono").trim();
    ctx.font = `500 10px ${mono || "ui-monospace"}, ui-monospace, monospace`;
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.8px";
    ctx.fillStyle = col.label;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    for (const lon of meridians) {
      const x = xOf(lon);
      if (x < 8 || x > w - 48) continue;
      ctx.fillText(fmtLon(lon), Math.round(x) + 4, 12);
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    for (const lat of parallels) {
      const y = yOf(lat);
      if (y < 32 || y > h - 8) continue;
      ctx.fillText(fmtLat(lat), w - 10, Math.round(y) - 4);
    }
  }

  // Places: decorative city dots, then each section's place.
  for (const [lon, lat, b] of CITIES) {
    const p = projection([lon, lat]);
    if (!p) continue;
    ctx.fillStyle = light ? col.dot : grey(b);
    ctx.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2);
  }
  ctx.fillStyle = col.dot;
  for (const l of site.locations) {
    const p = projection([l.lon, l.lat]);
    if (!p) continue;
    ctx.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2);
  }

  // Crosshair at the target: dot, ring, and four arms outside the ring.
  const tp = projection([target.lon, target.lat]);
  if (tp) {
    const [x, y] = [Math.round(tp[0]) + 0.5, Math.round(tp[1]) + 0.5];
    ctx.lineWidth = 1;
    ctx.strokeStyle = col.crossArm;
    ctx.beginPath();
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      ctx.moveTo(x + dx * 7, y + dy * 7);
      ctx.lineTo(x + dx * 26, y + dy * 26);
    }
    ctx.stroke();
    ctx.strokeStyle = target.highlight ? col.mark : col.crossRing; // no section accents on the map
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = col.crossDot;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

const graticule30 = geoGraticule().step([30, 30])();

function drawGlobe(canvas: HTMLCanvasElement, { w, h, dpr }: { w: number; h: number; dpr: number }, data: GeoData | null, col: Colors) {
  const ctx = canvas.getContext("2d");
  if (!ctx || w < 2) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cam = getCamera();
  const target = getTarget();
  const r = Math.min(w, h) / 2 - 1;
  const center: [number, number] = [cam.lon + getIdle(), cam.lat];
  const projection = geoOrthographic()
    .rotate([-center[0], -center[1]])
    .scale(r)
    .translate([w / 2, h / 2]);
  const path = geoPath(projection, ctx);

  // Opaque disk: the globe reads as a solid object over the map, not a see-through wireframe.
  ctx.fillStyle = col.globeFill;
  ctx.beginPath();
  path({ type: "Sphere" });
  ctx.fill();

  ctx.lineWidth = 1;
  ctx.strokeStyle = col.globeLine;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  path(graticule30);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (data) {
    ctx.strokeStyle = col.globeLine;
    ctx.beginPath();
    path(multi(data.globe));
    path(multi(data.globeLakes));
    ctx.stroke();
  }

  ctx.strokeStyle = col.strong;
  ctx.beginPath();
  path({ type: "Sphere" });
  ctx.stroke();

  // A dot for every place on the visible side; the active one larger, in white.
  for (const l of site.locations) {
    if (geoDistance([l.lon, l.lat], center) > Math.PI / 2 - 0.05) continue;
    const p = projection([l.lon, l.lat]);
    if (!p) continue;
    const active = l.id === target.highlight;
    if (active) continue;
    ctx.fillStyle = col.mark;
    ctx.fillRect(Math.round(p[0]) - 1.5, Math.round(p[1]) - 1.5, 3, 3);
  }
  const active = site.locations.find((l) => l.id === target.highlight);
  if (active && geoDistance([active.lon, active.lat], center) < Math.PI / 2) {
    const p = projection([active.lon, active.lat]);
    if (p) {
      ctx.fillStyle = col.text; // white, no section accents
      ctx.fillRect(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 6, 6);
    }
  }
}

function fmtLon(lon: number) {
  const v = Math.round(wrapLon(lon));
  return v === 0 || Math.abs(v) === 180 ? `${Math.abs(v)}°` : `${Math.abs(v)}°${v > 0 ? "E" : "W"}`;
}
function fmtLat(lat: number) {
  const v = Math.round(lat);
  return v === 0 ? "0°" : `${Math.abs(v)}°${v > 0 ? "N" : "S"}`;
}
