"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { geoEquirectangular, geoGraticule, geoOrthographic, geoPath, geoDistance, type GeoProjection } from "d3-geo";
import { site } from "@/content/site";
import { getCamera, getIdle, getTarget, setCamera, flyTo, setIdle, subscribe, wrapLon, type GeoEvent } from "@/lib/geo/camera";
import { targetForPath } from "@/lib/geo/targets";
import { useGlobePaused } from "@/lib/geo/globe-pause";
import { recordFrame, setGeoData } from "@/lib/geo/stats";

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

type GeoData = { box: [number, number, number, number]; outer: number[][][]; inner: number[][][]; detail: number[][][] };
type Colors = { line: string; grid: string; label: string; mark: string; strong: string; accent: (theme: string) => string };

const DATA_URL = "/geo/world.json";
const DETAIL_ZOOM = 14;
const GRATICULE_STEPS = [2, 10, 30];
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
        ? { line: "CanvasText", grid: "CanvasText", label: "CanvasText", mark: "CanvasText", strong: "CanvasText", accent: () => "CanvasText" }
        : {
            line: v("--c-map-line"),
            grid: v("--c-map-grid"),
            label: v("--c-text-muted"),
            mark: v("--c-text-secondary"),
            strong: v("--c-border-strong"),
            accent: (theme) => v(`--acc-${theme}`) || v("--c-text-secondary"),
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
        .then((r) => r.json() as Promise<GeoData>)
        .then((d) => {
          if (cancelled) return;
          data.current = d;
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

function mapProjection(w: number, h: number): GeoProjection {
  const c = getCamera();
  const scale = (c.zoom * w) / (2 * Math.PI);
  return geoEquirectangular()
    .rotate([-c.lon, 0])
    .center([0, c.lat])
    .scale(scale)
    .translate([c.ax * w, c.ay * h])
    .clipExtent([
      [-2, -2],
      [w + 2, h + 2],
    ]);
}

function drawMap(canvas: HTMLCanvasElement, { w, h, dpr }: { w: number; h: number; dpr: number }, data: GeoData | null, col: Colors) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cam = getCamera();
  const target = getTarget();
  const projection = mapProjection(w, h);
  const path = geoPath(projection, ctx);
  const pxPerDeg = (projection.scale() * Math.PI) / 180;
  const small = w < 768;
  const labels = !small && document.documentElement.dataset.geo === "home";

  // Graticule: the finest step whose lines stay ≥ 64px apart (2°, 10°, 30°).
  const step = small ? 30 : (GRATICULE_STEPS.find((s) => s * pxPerDeg >= MIN_LABEL_GAP) ?? 30);
  const lonMin = cam.lon - (cam.ax * w) / pxPerDeg;
  const lonMax = cam.lon + ((1 - cam.ax) * w) / pxPerDeg;
  const latMax = Math.min(90, cam.lat + (cam.ay * h) / pxPerDeg);
  const latMin = Math.max(-90, cam.lat - ((1 - cam.ay) * h) / pxPerDeg);
  const xOf = (lon: number) => cam.ax * w + wrapLon(lon - cam.lon) * pxPerDeg;
  const yOf = (lat: number) => cam.ay * h - (lat - cam.lat) * pxPerDeg;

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

  // Coastlines: 110m everywhere; 50m inside the Israel box when zoomed in.
  if (data) {
    ctx.strokeStyle = col.line;
    ctx.lineJoin = "round";
    ctx.beginPath();
    path(multi(data.outer));
    path(multi(cam.zoom >= DETAIL_ZOOM ? data.detail : data.inner));
    ctx.stroke();
  }

  // Degree labels along the top and right edges (Home, md and up).
  if (labels) {
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-atkinson-mono").trim();
    ctx.font = `500 12px ${mono || "ui-monospace"}, ui-monospace, monospace`;
    ctx.fillStyle = col.label;
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    for (const lon of meridians) {
      const x = xOf(lon);
      if (x < 40 || x > w - 64) continue;
      ctx.fillText(fmtLon(lon), x, 12);
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const globeTop = h - (w >= 1024 ? 180 : 140) - 48;
    for (const lat of parallels) {
      const y = yOf(lat);
      if (y < 40 || y > globeTop) continue;
      ctx.fillText(fmtLat(lat), w - 12, y - 8);
    }
  }

  // Places: a small square for each; the target gets the crosshair.
  ctx.fillStyle = col.line;
  for (const l of site.locations) {
    const p = projection([l.lon, l.lat]);
    if (!p) continue;
    ctx.fillRect(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 4, 4);
  }
  const tp = projection([target.lon, target.lat]);
  if (tp) {
    const [x, y] = [Math.round(tp[0]) + 0.5, Math.round(tp[1]) + 0.5];
    ctx.strokeStyle = target.highlight ? col.accent(target.theme) : col.mark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x - 3, y);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 8, y);
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x, y - 3);
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x, y + 8);
    ctx.stroke();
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

  ctx.lineWidth = 1;
  ctx.strokeStyle = col.grid === "CanvasText" ? col.grid : col.line;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  path(graticule30);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (data) {
    ctx.strokeStyle = col.line;
    ctx.beginPath();
    path(multi(data.outer));
    path(multi(data.inner));
    ctx.stroke();
  }

  ctx.strokeStyle = col.strong;
  ctx.beginPath();
  path({ type: "Sphere" });
  ctx.stroke();

  // A dot for every place on the visible side; the active one larger, in its accent.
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
      ctx.fillStyle = col.accent(target.theme);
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
