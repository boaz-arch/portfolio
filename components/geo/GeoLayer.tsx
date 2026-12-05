"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { geoGraticule, geoOrthographic, geoPath, geoProjection, geoDistance, type GeoProjection } from "d3-geo";
import { CITIES } from "@/lib/geo/cities";
import { site } from "@/content/site";
import { getCamera, getIdle, getTarget, setCamera, flyTo, setIdle, subscribe, wrapLon, isFlying, type GeoEvent } from "@/lib/geo/camera";
import { cityAlpha, isWorkPath, loadCity, loadedCities, onCityLoaded, type CityData } from "@/lib/geo/city";
import { cityFor, layoutKind, usesStrip, viewport } from "@/lib/geo/layout";
import { pxPerDegree } from "@/lib/geo/scale";
import { drawnPinsInViewport, getPins, pinR, pinsFor, setDrawnPins, subscribePins, type Pin } from "@/lib/geo/pins";
import { targetForPath } from "@/lib/geo/targets";
import { useGlobePaused } from "@/lib/geo/globe-pause";
import { recordFrame, setGeoData } from "@/lib/geo/stats";
import { decode, type Encoded } from "@/lib/geo/decode";
import { getTrail, subscribeTrail, type ShownTrail } from "@/lib/geo/trails";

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
  /** Work city map (DESIGN.md: Work city map → City layer). */
  water: string;
  park: string;
  road: string;
  /** Land fill: the map ground on Home and during travel, the page bg on section pages. */
  ground: string;
  bg: string;
  surface1: string;
  surface3: string;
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
  // The map's box follows the layout kind (DESIGN.md: Section city maps → Layout kinds); the camera is in
  // viewport space, so the box changing never moves the geography.
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.layout = layoutKind(pathname);
    const city = cityFor(pathname);
    if (city) void loadCity(city.id);
    const unstrip = followStrip(pathname);
    const t = targetForPath(pathname);
    if (process.env.NODE_ENV !== "production")
      ((window as unknown as { __geo?: { log: unknown[] } }).__geo?.log ?? []).push({ pathname, layout: html.dataset.layout, travel: html.dataset.travel ?? null, t });
    if (first.current) {
      first.current = false;
      setCamera(t);
    } else {
      flyTo(t);
    }
    return unstrip;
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
            water: "Canvas",
            park: "Canvas",
            road: "CanvasText",
            ground: "Canvas",
            bg: "Canvas",
            surface1: "Canvas",
            surface3: "Canvas",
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
            water: v("--c-map-water"),
            park: v("--c-map-park"),
            road: v("--c-map-road"),
            ground: v("--c-map-bg"),
            bg: v("--c-bg"),
            surface1: v("--c-surface-1"),
            surface3: v("--c-surface-3"),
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
      drawMap(map, size(map), data.current, colors.current!, loadedCities());
      drawGlobe(globe, size(globe), data.current, colors.current!);
      recordFrame(performance.now() - t0);
    };

    // Dev only: lets the check scripts read the camera (scripts/check-city.mjs). Not in production builds.
    if (process.env.NODE_ENV !== "production")
      (window as unknown as { __geo: unknown }).__geo = { getCamera, getTarget, isFlying, pins: drawnPinsInViewport, trail: getTrail, log: [] as unknown[] };
    const onEvent = (e: GeoEvent) => {
      if (e.type === "jump") fadeShift(mapWrap.current, globe, e.dx, e.dy, draw);
      else draw();
    };
    const unsubscribe = subscribe(onEvent);
    const unsubscribePins = subscribePins(draw);
    const unsubscribeCities = onCityLoaded(draw);
    const unsubscribeTrail = subscribeTrail(draw);

    // Theme changes swap the tokens: read them again and redraw once.
    const themeObserver = new MutationObserver(() => {
      readColors();
      draw();
    });
    themeObserver.observe(html, { attributes: true, attributeFilter: ["data-theme"] });

    // The canvases changing size (layout kind, strip, travel) only need a redraw: the camera is in viewport space.
    const ro = new ResizeObserver(() => draw());
    ro.observe(map);
    ro.observe(globe);
    // A real viewport resize changes the framings: re-anchor (a Home hover preview keeps its place).
    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const t = targetForPath(location.pathname);
        const cur = getTarget();
        setCamera(cur.highlight && location.pathname === "/" ? { ...cur, ax: t.ax, ay: t.ay } : t);
      });
    };
    window.addEventListener("resize", onResize);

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
      unsubscribePins();
      unsubscribeCities();
      unsubscribeTrail();
      themeObserver.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", onResize);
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

/**
 * Below lg on city pages the map is drawn into the strip under the header
 * (CSS: html[data-layout] + .geo-map) and follows it on scroll with a
 * transform: no redraw. Returns a cleanup.
 */
function followStrip(path: string): () => void {
  const html = document.documentElement;
  let raf = 0;
  const set = () => html.style.setProperty("--strip-y", `${-Math.round(window.scrollY)}px`);
  const sync = () => {
    if (usesStrip(path)) html.dataset.strip = "";
    else delete html.dataset.strip;
    set();
  };
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(set);
  };
  sync();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", sync);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", sync);
  };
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


/**
 * Equirectangular with its standard parallel at the camera's latitude:
 * x = λ·cos φ₀, y = φ, so shapes keep their proportions where you look.
 */
function mapProjection(canvas: HTMLCanvasElement, w: number, h: number): { projection: GeoProjection; kx: number; ky: number; ox: number; oy: number; vw: number; vh: number } {
  const c = getCamera();
  // Viewport space (DESIGN.md: Section city maps → Camera): scale by the viewport's larger side, anchor as
  // viewport fractions, then shift by the canvas's own (untransformed) offset in the fixed layer.
  const vp = viewport();
  const wrap = canvas.parentElement as HTMLElement | null;
  const ox = wrap?.offsetLeft ?? 0;
  const oy = wrap?.offsetTop ?? 0;
  const ky = pxPerDegree(c.zoom, vp.w, vp.h);
  const cos0 = Math.cos((c.lat * Math.PI) / 180);
  const projection = geoProjection((lambda: number, phi: number) => [lambda * cos0, phi])
    .rotate([-c.lon, 0])
    .center([0, c.lat])
    .scale((ky * 180) / Math.PI)
    .translate([c.ax * vp.w - ox, c.ay * vp.h - oy])
    .clipExtent([
      [-2, -2],
      [w + 2, h + 2],
    ]);
  return { projection, kx: ky * cos0, ky, ox, oy, vw: vp.w, vh: vp.h };
}

function grey(t: number) {
  // Decorative dot greys from #161718 to #3c3c3c.
  const v = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgb(${v(0x16, 0x3c)} ${v(0x17, 0x3c)} ${v(0x18, 0x3c)})`;
}

function drawMap(
  canvas: HTMLCanvasElement,
  { w, h, dpr }: { w: number; h: number; dpr: number },
  data: GeoData | null,
  col: Colors,
  cities: ReadonlyMap<string, CityData>,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cam = getCamera();
  const target = getTarget();
  const { projection, kx, ky, ox, oy, vw, vh } = mapProjection(canvas, w, h);
  const path = geoPath(projection, ctx);
  const home = document.documentElement.dataset.geo === "home" || !!document.documentElement.dataset.travel;
  const light = document.documentElement.dataset.theme === "light";
  // Each loaded city in view fades in near street level; the world grid, labels and coast fade out in step.
  const shown = [...cities.values()]
    .map((c) => ({ c, a: cityAlpha(cam.zoom, c.bbox, (c.bbox[1] + c.bbox[3]) / 2, { w: vw, h: vh }) }))
    .filter(({ c, a }) => a > 0 && boxInView(projection, c.sea, w, h));
  const ca = shown.reduce((m, s) => Math.max(m, s.a), 0);
  const world = 1 - ca;

  // Graticule: the finest step whose meridians stay ≥ 64px apart (5° at the resting zoom).
  const step = GRATICULE_STEPS.find((s) => s * kx >= MIN_LABEL_GAP) ?? 30;
  const cx = cam.ax * vw - ox;
  const cy = cam.ay * vh - oy;
  const lonMin = cam.lon - cx / kx;
  const lonMax = cam.lon + (w - cx) / kx;
  const latMax = Math.min(90, cam.lat + cy / ky);
  const latMin = Math.max(-90, cam.lat - (h - cy) / ky);
  const xOf = (lon: number) => cx + wrapLon(lon - cam.lon) * kx;
  const yOf = (lat: number) => cy - (lat - cam.lat) * ky;

  ctx.lineWidth = 1;
  ctx.strokeStyle = col.grid;
  ctx.globalAlpha = world;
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
  ctx.globalAlpha = 1;

  // The page's pins (DESIGN.md: Work city map → Pins; Off duty → Pins). Work's belong to its city and fade with it;
  // Hobbies' are places anywhere, so they draw at every zoom.
  const pagePins = home ? [] : pinsFor(location.pathname);
  const pinA = !pagePins.length ? 0 : isWorkPath(location.pathname) ? (shown.find((s) => s.c.id === "work")?.a ?? 0) : 1;
  // Hobbies trail map (DESIGN.md: Off duty → Trail map): once drawing starts, the selected hike's own pin gives way to the start marker.
  const trail = !home && location.pathname === "/hobbies" ? getTrail() : null;
  const drawing = trail && (trail.planned ? trail.alpha > 0 : trail.progress > 0) ? trail : null;
  const hidePin = drawing && !drawing.planned ? `a:${drawing.data.id}` : null;
  const laid = pinA > 0 ? layoutPins(projection, ctx, hidePin ? pagePins.filter((p) => p.id !== hidePin) : pagePins) : null;
  for (const { c, a } of shown) drawCity(ctx, projection, path, c, col, a, home ? col.ground : col.bg, laid?.boxes ?? []);

  // Degree labels (Home): meridians along the top, parallels at the right edge.
  if (home && world > 0) {
    ctx.globalAlpha = world;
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
    ctx.globalAlpha = 1;
  }

  // Places: decorative city dots, then each section's place (world scale only).
  ctx.globalAlpha = world;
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

  ctx.globalAlpha = 1;

  // Crosshair at the target: dot, ring, and four arms outside the ring. At city zoom, or wherever pins show, the pins replace it.
  const tp = ca > 0.5 || laid ? null : projection([target.lon, target.lat]);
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

  if (drawing) drawTrail(ctx, projection, drawing, col, w, h);

  if (laid) {
    drawPins(ctx, laid, col, pinA);
    // Hit targets for the list link, only once the pins are clearly there.
    if (pinA > 0.5) setDrawnPins(ctx.canvas, laid.list.map((p) => ({ id: p.id, x: p.x, y: p.y, r: pinR(p.kind) })));
    else setDrawnPins(null, []);
  } else setDrawnPins(null, []);
}

/**
 * The city layer: sea and land, inland water and parks (filled by projecting
 * each vertex, nonzero rule; the bake normalised the winding), reef, coast,
 * roads, place names. Never geoPath polygons (spherical winding).
 */
function drawCity(
  ctx: CanvasRenderingContext2D,
  projection: GeoProjection,
  path: ReturnType<typeof geoPath>,
  city: CityData,
  col: Colors,
  alpha: number,
  ground: string,
  avoid: Box[],
) {
  const fill = (rings: number[][][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const p = projection(ring[i] as [number, number]);
        if (!p) continue;
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
    }
    ctx.fill("nonzero");
  };
  const stroke = (lines: number[][][], color: string, width: number, a = 1) => {
    ctx.globalAlpha = alpha * a;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    path(multi(lines));
    ctx.stroke();
  };
  const [W, S, E, N] = city.sea;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Sea, then the land over it; a city with no coastline is all land (no sea fill).
  if (city.hasSea) {
    fill([[[W, S], [E, S], [E, N], [W, N], [W, S]]], col.water);
    fill(city.land, ground);
  }
  fill(city.park, col.park);
  fill(city.water, col.water);
  ctx.setLineDash([3, 3]);
  stroke(city.reef, col.line, 1);
  ctx.setLineDash([]);
  stroke(city.minor, col.road, 1, 0.5);
  stroke(city.main, col.road, 1);
  stroke(city.major, col.road, 1.5);
  stroke(city.coast, col.line, 1);

  // Place names: mono 10px, tracking 0.08em, uppercase (DESIGN.md: Place names).
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-atkinson-mono").trim();
  ctx.font = `500 10px ${mono || "ui-monospace"}, ui-monospace, monospace`;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.8px";
  ctx.globalAlpha = alpha;
  ctx.fillStyle = col.label;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // The city's own name first; then each name only where it overlaps none already placed (4px apart).
  const placed: Box[] = [...avoid];
  const order = city.labels; // the bake orders them by place rank
  for (const [name, lon, lat] of order) {
    const p = projection([lon, lat]);
    if (!p) continue;
    const text = name.toUpperCase();
    const half = ctx.measureText(text).width / 2 + 4;
    const box: Box = [p[0] - half, p[1] - 9, p[0] + half, p[1] + 9];
    if (placed.some((q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) continue;
    placed.push(box);
    ctx.fillText(text, Math.round(p[0]), Math.round(p[1]));
  }
  ctx.restore();
}

type Box = [number, number, number, number];

/** Does a lon/lat box overlap the canvas? */
function boxInView(projection: GeoProjection, [W, S, E, N]: Box, w: number, h: number) {
  const a = projection([W, N]);
  const b = projection([E, S]);
  if (!a || !b) return false;
  return !(b[0] < 0 || a[0] > w || b[1] < 0 || a[1] > h);
}

type LaidPin = Pin & { x: number; y: number; hi: boolean; dim: boolean; label?: Box };

const PIN_FONT = (ctx: CanvasRenderingContext2D) => {
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-atkinson-mono").trim();
  ctx.font = `500 11px ${mono || "ui-monospace"}, ui-monospace, monospace`;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
};

/**
 * Where each pin and the highlighted pin's label land on screen. The open
 * case study's project is highlighted unless a row says otherwise.
 * Returns the boxes place names must avoid.
 */
function layoutPins(projection: GeoProjection, ctx: CanvasRenderingContext2D, source: Pin[]) {
  const { highlighted, selected, dimmed } = getPins();
  const m = location.pathname.match(/^\/work\/([^/?#]+)/);
  const hi = highlighted ?? selected ?? (m ? `p:${m[1]}` : null);
  const w = ctx.canvas.clientWidth;
  const list: LaidPin[] = [];
  const boxes: Box[] = [];
  PIN_FONT(ctx);
  for (const p of source) {
    const xy = projection([p.place.lon, p.place.lat]);
    if (!xy) continue;
    const [x, y] = [Math.round(xy[0]) + 0.5, Math.round(xy[1]) + 0.5];
    const r = pinR(p.kind);
    const pin: LaidPin = { ...p, x, y, hi: p.id === hi, dim: dimmed.has(p.id) };
    boxes.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]);
    if (pin.hi) {
      // Label plate 4px from the pin, on the right unless that leaves the canvas.
      const tw = ctx.measureText(p.place.name).width + 12;
      const left = x + r + 4 + tw > w - 4;
      const x0 = left ? x - r - 4 - tw : x + r + 4;
      pin.label = [x0, y - 10, x0 + tw, y + 10];
      boxes.push(pin.label);
    }
    list.push(pin);
  }
  // Dimmed under normal under the highlighted one.
  list.sort((a, b) => Number(a.hi) - Number(b.hi) || Number(b.dim) - Number(a.dim));
  return { list, boxes };
}

/** Pins (DESIGN.md: Work city map → Pins): projects as numbered circles, experiences as squares. */
function drawPins(ctx: CanvasRenderingContext2D, laid: { list: LaidPin[] }, col: Colors, alpha: number) {
  ctx.save();
  PIN_FONT(ctx);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const p of laid.list) {
    const r = pinR(p.kind);
    const shape = (rr: number) => {
      ctx.beginPath();
      if (p.kind === "project") ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
      else ctx.rect(p.x - rr, p.y - rr, rr * 2, rr * 2);
    };
    ctx.globalAlpha = alpha * (p.dim ? 0.3 : 1);
    if (p.inProgress && !p.dim) {
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = col.mark;
      shape(r + 4);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    shape(r);
    ctx.fillStyle = p.hi ? col.text : col.surface1;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = col.text;
    ctx.stroke();
    if (p.num && !p.dim) {
      ctx.fillStyle = p.hi ? col.bg : col.text;
      ctx.fillText(p.num, p.x, p.y + 0.5);
    }
    if (p.label) {
      const [x0, y0, x1, y1] = p.label;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col.surface3;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.strokeStyle = col.strong;
      ctx.strokeRect(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.round(x1 - x0) - 1, Math.round(y1 - y0) - 1);
      ctx.fillStyle = col.text;
      ctx.textAlign = "left";
      ctx.fillText(p.place.name, x0 + 6, (y0 + y1) / 2 + 0.5);
      ctx.textAlign = "center";
    }
  }
  ctx.restore();
}

/**
 * A hike's line (DESIGN.md: Off duty → Trail map): the map under it dimmed, a halo in the background color, then the
 * Hobbies accent traced by path length, with a start ring and (once complete) a finish square. The planned line is a
 * quieter dashed grey with one "PLANNED" label.
 */
function drawTrail(ctx: CanvasRenderingContext2D, projection: GeoProjection, t: ShownTrail, col: Colors, w: number, h: number) {
  const html = document.documentElement;
  const forced = matchMedia("(forced-colors: active)").matches;
  const accent = forced ? "Highlight" : getComputedStyle(html).getPropertyValue("--acc-hobbies").trim() || col.text;
  const strip = "strip" in html.dataset;
  const { line, cum } = t.data;
  const total = cum[cum.length - 1] || 1;
  const L = t.progress * total;
  const pts: [number, number][] = [];
  for (let i = 0; i < line.length; i++) {
    if (cum[i] <= L) {
      const p = projection(line[i] as [number, number]);
      if (p) pts.push(p as [number, number]);
      continue;
    }
    const f = (L - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    const a = line[i - 1];
    const b = line[i];
    const p = projection([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    if (p) pts.push(p as [number, number]);
    break;
  }
  if (pts.length < 2) return;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  ctx.save();
  // The dimmed map: the rest stays quiet under the line.
  ctx.globalAlpha = 0.4 * (t.planned ? t.alpha : Math.min(1, t.progress * 6));
  ctx.fillStyle = col.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (t.planned) {
    ctx.globalAlpha = t.alpha;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = col.mark;
    trace();
    ctx.stroke();
    ctx.setLineDash([]);
    const [mx, my] = pts[Math.floor(pts.length / 2)];
    const mono = getComputedStyle(html).getPropertyValue("--font-atkinson-mono").trim();
    ctx.font = `500 10px ${mono || "ui-monospace"}, ui-monospace, monospace`;
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.8px";
    ctx.fillStyle = col.text;
    ctx.textBaseline = "middle";
    ctx.textAlign = mx > w - 90 ? "right" : "left";
    ctx.fillText("PLANNED", mx + (mx > w - 90 ? -10 : 10), my);
    ctx.restore();
    return;
  }
  const lw = strip ? 4 : 2.5;
  ctx.globalAlpha = 1;
  ctx.lineWidth = lw + 2;
  ctx.strokeStyle = col.bg;
  trace();
  ctx.stroke();
  ctx.lineWidth = lw;
  ctx.strokeStyle = accent;
  trace();
  ctx.stroke();
  // Start: a ring; finish: a filled square, once the trace arrives.
  const [sx, sy] = pts[0];
  ctx.lineWidth = 2;
  ctx.fillStyle = col.bg;
  ctx.beginPath();
  ctx.arc(sx, sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (t.progress >= 1) {
    const [ex, ey] = pts[pts.length - 1];
    ctx.fillStyle = accent;
    ctx.fillRect(Math.round(ex) - 4, Math.round(ey) - 4, 8, 8);
    ctx.strokeStyle = col.bg;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(ex) - 4.5, Math.round(ey) - 4.5, 9, 9);
  }
  ctx.restore();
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
