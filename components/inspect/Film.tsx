"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInspect, type Layer } from "@/components/providers/InspectProvider";
import { loadPageSource } from "@/components/inspect/PageSource";
import type { SourceExcerpt } from "@/lib/sources";
import { highlight } from "@/components/ui/highlight";
import { getProgress, reach } from "@/lib/challenge/progress";
import { labelsInMargin } from "@/lib/geo/layout";
import {
  easedDelay,
  readGaps,
  readGrid,
  readTargets,
  readType,
  spacingTokens,
  stack,
  type Grid,
} from "@/components/inspect/measure";
import { Legend, type LegendEntry } from "@/components/inspect/Legend";
import { SystemSheet } from "@/components/inspect/SystemSheet";

/**
 * The Inspect film (DESIGN.md "Drafting Film"). An aria-hidden, pointer-
 * transparent drawing over the page, rebuilt from live measurements.
 * Its readable twin is the Legend, which carries every value as text.
 *
 * Motion: lines are 1px boxes scaled from 0 (transform, compositor-only);
 * plates reveal with clip-path. Only what is in the viewport at activation
 * animates; everything else is drawn in its final state. Under reduced
 * motion the CSS removes all film animation.
 */

type Line = { x: number; y: number; len: number; dir: "h" | "v"; from: "start" | "end"; dashed?: boolean; delay: number; dur: number };
type Plate = { x: number; y: number; h: number; text: string; kind: "ui" | "code"; delay: number; maxW?: number };
type Snippet = { x: number; y: number; h: number; w: number; excerpt: SourceExcerpt; delay: number };
type Marker = { x: number; y: number; h: number; n: number; delay: number };
type Band = { x: number; w: number };

type Drawing = {
  height: number;
  bands: Band[];
  lines: Line[];
  plates: Plate[];
  snippets: Snippet[];
  markers: Marker[];
  nodes: { x: number; y: number; delay: number }[];
  animate: boolean;
};

const PLATE_H = 22;
const SNIPPET_LINES = 8;

function inView(y: number, h: number) {
  return y + h > window.scrollY && y < window.scrollY + window.innerHeight;
}

function outline(lines: Line[], r: { x: number; y: number; w: number; h: number }, delay: number, dur: number, dashed: boolean) {
  const q = dur / 4;
  lines.push(
    { x: r.x, y: r.y, len: r.w, dir: "h", from: "start", dashed, delay, dur: q },
    { x: r.x + r.w, y: r.y, len: r.h, dir: "v", from: "start", dashed, delay: delay + q, dur: q },
    { x: r.x, y: r.y + r.h, len: r.w, dir: "h", from: "end", dashed, delay: delay + 2 * q, dur: q },
    { x: r.x, y: r.y, len: r.h, dir: "v", from: "end", dashed, delay: delay + 3 * q, dur: q },
  );
}

function leader(lines: Line[], ax: number, ay: number, px: number, py: number, delay: number) {
  const elbow = px - 10;
  lines.push({ x: ax, y: ay, len: Math.max(0, elbow - ax), dir: "h", from: "start", delay, dur: 60 });
  if (Math.abs(py - ay) > 0.5)
    lines.push({ x: elbow, y: Math.min(ay, py), len: Math.abs(py - ay), dir: "v", from: py > ay ? "start" : "end", delay: delay + 60, dur: 40 });
  lines.push({ x: elbow, y: py, len: 10, dir: "h", from: "start", delay: delay + 100, dur: 20 });
}

function build(
  layer: "ui" | "code",
  grid: Grid,
  sources: Record<string, SourceExcerpt>,
  animate: boolean,
): { drawing: Drawing; entries: LegendEntry[] } {
  // Labels use the margin only where the page leaves it free (not on split pages or Systems levels).
  const lg = labelsInMargin(location.pathname);
  const tokens = spacingTokens();
  const targets = readTargets(grid, lg);
  const lines: Line[] = [];
  const plates: Plate[] = [];
  const snippets: Snippet[] = [];
  const markers: Marker[] = [];
  const nodes: Drawing["nodes"] = [];
  const entries: LegendEntry[] = [];
  const marginItems: (Plate & { ax: number; ay: number; anchorDelay: number })[] = [];
  const height = document.documentElement.scrollHeight;
  let bands: Band[] = [];

  // Outlines, in reading order; only visible ones are staggered.
  const sorted = [...targets].sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x);
  const visibleCount = Math.min(8, sorted.filter((t) => inView(t.rect.y, t.rect.h)).length);
  let k = 0;
  const outlineDur = layer === "ui" ? 480 : 360;
  const outlineStart = layer === "ui" ? 120 : 0;
  const outlineSpan = layer === "ui" ? 320 : 240;

  if (layer === "ui") {
    // Grid: the 12 real columns. Bands fade (decoration); dashed edges sweep left to right.
    bands = grid.cols.map((c) => ({ x: c.x, w: c.w }));
    grid.cols.forEach((c, i) => {
      const d = easedDelay(i, grid.cols.length, 180);
      lines.push({ x: c.x, y: 0, len: height, dir: "v", from: "start", dashed: true, delay: d, dur: 400 });
      lines.push({ x: c.x + c.w, y: 0, len: height, dir: "v", from: "start", dashed: true, delay: d, dur: 400 });
    });
    const gridText = `${grid.cols.length} col · gutter ${Math.round(grid.gutter)}px · margin ${Math.round(grid.margin)}px`;
    entries.push({ layer: "ui", label: "Grid", value: gridText });
    // In the margin column, above the other plates; below the header when there is one (Home has none).
    const headerH = document.querySelector(".site-header") ? 64 : 0;
    if (lg) plates.push({ x: grid.marginX, y: window.scrollY + headerH + 16, h: PLATE_H, text: gridText, kind: "ui", delay: 400, maxW: grid.marginW });
  }

  for (const t of sorted) {
    const isVis = inView(t.rect.y, t.rect.h);
    const delay = isVis ? outlineStart + easedDelay(k, visibleCount, outlineSpan) : 0;
    if (isVis) k++;
    outline(lines, t.rect, delay, outlineDur, layer === "code");
    nodes.push({ x: t.rect.x, y: t.rect.y, delay });
    const text =
      layer === "ui" ? `${t.name} · ${Math.round(t.rect.w)}×${Math.round(t.rect.h)}` : `<${t.name}>`;
    const excerpt = sources[t.name];
    entries.push({
      layer,
      label: layer === "ui" ? t.name : `<${t.name}>`,
      value: layer === "ui" ? `${Math.round(t.rect.w)} × ${Math.round(t.rect.h)} px` : excerpt ? `${excerpt.path}:${excerpt.start}` : t.source ?? "",
      code: layer === "code" && t.isSection ? excerpt : undefined,
      anchorY: t.rect.y,
    });
    const arrive = delay + outlineDur / 4; // top edge drawn
    if (lg) {
      if (t.isSection && t.name !== "Footer" && t.name !== "Hero" && layer === "code" && excerpt) {
        const lineCount = Math.min(SNIPPET_LINES, excerpt.code.split("\n").length);
        marginItems.push({
          x: grid.marginX, y: t.rect.y, h: 44 + lineCount * 20.8 + 24, text: "", kind: "code", delay: arrive,
          ax: t.rect.x + t.rect.w, ay: t.rect.y, anchorDelay: arrive,
          // snippet marker; converted below
          maxW: -1,
        });
        (marginItems[marginItems.length - 1] as unknown as { excerpt: SourceExcerpt }).excerpt = excerpt;
      } else if (t.name === "Footer") {
        plates.push({ x: t.rect.x, y: t.rect.y + 8, h: PLATE_H, text, kind: layer, delay: arrive });
      } else {
        marginItems.push({ x: grid.marginX, y: t.rect.y - PLATE_H / 2, h: PLATE_H, text, kind: layer, delay: arrive + 120, ax: t.rect.x + t.rect.w, ay: t.rect.y, anchorDelay: arrive });
      }
    }
  }

  if (layer === "ui") {
    // Type samples: plates in the margin, leaders from the end of the text.
    readType().forEach((s, i) => {
      const text = `${s.el} · ${s.token} · ${s.value}`;
      entries.push({ layer, label: `${s.el} (${s.token})`, value: s.value, anchorY: s.top });
      const d = 300 + easedDelay(i, 6, 300);
      if (lg) marginItems.push({ x: grid.marginX, y: s.anchor.y - PLATE_H / 2, h: PLATE_H, text, kind: "ui", delay: d + 120, ax: s.anchor.x + 8, ay: s.anchor.y, anchorDelay: d });
    });

    // Spacing: dimension lines in the real gaps, slash ticks at both ends.
    readGaps(grid, tokens).forEach((g, i) => {
      const len = g.y2 - g.y1;
      const vis = inView(g.y1, len);
      const d = vis ? 360 + easedDelay(i, 4, 160) : 0;
      lines.push({ x: g.x, y: g.y1, len, dir: "v", from: "start", delay: d, dur: 240 });
      const text = `${g.token} · ${g.value}`;
      entries.push({ layer, label: g.where, value: text, anchorY: g.y1 });
      if (lg) {
        if (len >= 28) plates.push({ x: g.x + 12, y: g.y1 + len / 2 - PLATE_H / 2, h: PLATE_H, text, kind: "ui", delay: d + 240 });
        else marginItems.push({ x: grid.marginX, y: g.y1, h: PLATE_H, text, kind: "ui", delay: d + 360, ax: g.x, ay: g.y1 + len / 2, anchorDelay: d + 240 });
      }
      (nodes as { x: number; y: number; delay: number; tick?: boolean }[]).push(
        { x: g.x, y: g.y1, delay: d, tick: true } as never,
        { x: g.x, y: g.y2, delay: d + 240, tick: true } as never,
      );
    });
  }

  // Margin column (lg): stack everything without overlap, then draw leaders.
  for (const it of stack(marginItems)) {
    const ex = (it as unknown as { excerpt?: SourceExcerpt }).excerpt;
    if (ex) {
      snippets.push({ x: it.x, y: it.y, h: it.h, w: grid.marginW, excerpt: ex, delay: it.delay });
      leader(lines, it.ax, it.ay, it.x, it.y + 12, it.anchorDelay);
    } else {
      plates.push({ x: it.x, y: it.y, h: it.h, text: it.text, kind: it.kind, delay: it.delay, maxW: grid.marginW });
      leader(lines, it.ax, it.ay, it.x, it.y + it.h / 2, it.anchorDelay);
    }
  }

  // Number entries in reading order; below lg, markers carry the numbers.
  entries.sort((a, b) => (a.anchorY ?? -1) - (b.anchorY ?? -1));
  entries.forEach((e, i) => (e.n = i + 1));
  if (!lg) {
    const mx = Math.max(2, grid.contentLeft - 20);
    const ms = stack(
      entries
        .filter((e) => e.anchorY !== undefined)
        .map((e) => ({ x: mx, y: e.anchorY!, h: 18, n: e.n!, delay: 0 })),
      2,
    );
    markers.push(...ms.map((m, i) => ({ ...m, delay: inView(m.y, 18) ? 200 + easedDelay(i, 8, 300) : 0 })));
  }

  return { drawing: { height, bands, lines, plates, snippets, markers, nodes, animate }, entries };
}

/* ---------------- rendering ---------------- */

function anim(name: string, dur: number, delay: number, ease = "var(--ease-plot)") {
  return { animation: `${name} ${dur}ms ${ease} ${delay}ms both` };
}

function FilmLayer({ d, layer, leaving }: { d: Drawing; layer: "ui" | "code"; leaving: boolean }) {
  const a = d.animate && !leaving;
  const color = "var(--c-design)";
  return (
    <div className={`film-layer ${leaving ? "film-leaving" : ""}`} data-film={layer} style={{ height: d.height }}>
      {d.bands.map((b, i) => (
        <div key={`b${i}`} className="film-band" style={{ left: b.x, width: b.w, height: d.height, ...(a ? anim("film-fade", 200, 0, "var(--ease-out)") : {}) }} />
      ))}
      {d.lines.map((l, i) => {
        const horizontal = l.dir === "h";
        const dash = l.dashed
          ? `repeating-linear-gradient(${horizontal ? "to right" : "to bottom"}, ${color} 0 ${layer === "code" ? 4 : 2}px, transparent ${layer === "code" ? 4 : 2}px ${layer === "code" ? 6 : 6}px)`
          : color;
        const origin = horizontal ? (l.from === "start" ? "left center" : "right center") : l.from === "start" ? "center top" : "center bottom";
        return (
          <div
            key={`l${i}`}
            className="film-line"
            style={{
              left: horizontal ? l.x : l.x - 0.5,
              top: horizontal ? l.y - 0.5 : l.y,
              width: horizontal ? l.len : "var(--film-line)",
              height: horizontal ? "var(--film-line)" : l.len,
              background: dash,
              transformOrigin: origin,
              ...(a && l.delay >= 0 && l.dur > 0 ? anim(horizontal ? "film-draw-x" : "film-draw-y", l.dur, l.delay) : {}),
            }}
          />
        );
      })}
      {d.nodes.map((n, i) => {
        const tick = (n as { tick?: boolean }).tick;
        return tick ? (
          <div key={`n${i}`} className="film-tick" style={{ left: n.x - 3.5, top: n.y, ...(a ? anim("film-fade", 1, n.delay) : {}) }} />
        ) : (
          <div key={`n${i}`} className="film-node" style={{ left: n.x - 2.5, top: n.y - 2.5, ...(a ? anim("film-fade", 80, n.delay, "var(--ease-out)") : {}) }} />
        );
      })}
      {d.plates.map((p, i) => (
        <div
          key={`p${i}`}
          className={p.kind === "ui" ? "film-plate" : "film-tag"}
          style={{ left: p.x, top: p.y, maxWidth: p.maxW && p.maxW > 0 ? p.maxW : undefined, ...(a ? anim("film-reveal", 120, p.delay, "var(--ease-out)") : {}) }}
        >
          {p.text}
        </div>
      ))}
      {d.snippets.map((s, i) => {
        const lines = s.excerpt.code.split("\n").slice(0, SNIPPET_LINES);
        return (
          <div
            key={`s${i}`}
            className="film-snippet"
            style={{ left: s.x, top: s.y, width: s.w, ...(a ? anim("film-reveal-down", 280, s.delay, "var(--ease-out)") : {}) }}
          >
            <div className="film-snippet-head">
              {s.excerpt.path}:{s.excerpt.start}–{s.excerpt.start + lines.length - 1}
            </div>
            <pre className="code-lines film-snippet-body" style={{ counterReset: `line ${s.excerpt.start - 1}` }}>
              {lines.map((l, j) => (
                <span key={j} className="code-line">
                  {highlight(l)}
                  {"\n"}
                </span>
              ))}
            </pre>
          </div>
        );
      })}
      {d.markers.map((m) => (
        <div key={`m${m.n}`} className="film-marker" style={{ left: m.x, top: m.y, ...(a ? anim("film-reveal", 120, m.delay, "var(--ease-out)") : {}) }}>
          {m.n}
        </div>
      ))}
    </div>
  );
}

/**
 * Security challenge, stage 1: the Code layer lists the page's HTML comment
 * (it is in the served HTML anyway). Reading it completes stage 1, but only
 * for a player already on that stage; it never starts the challenge.
 */
function challengeComment(entries: LegendEntry[]) {
  const el = document.querySelector<HTMLElement>("[data-challenge-comment]");
  const text = el?.dataset.challengeComment?.trim();
  if (!text) return;
  const code = `<!-- ${text} -->`;
  entries.push({
    layer: "code",
    label: "HTML comment in this page",
    value: "Left in the served HTML. Comments ship to every visitor.",
    code: { name: "comment", path: `${location.pathname} (served HTML)`, start: 1, total: 1, code },
    n: entries.length + 1,
  });
  const p = getProgress();
  if (p.started && p.stage === 1) reach(2);
}

export function Film({ sources }: { sources: Record<string, SourceExcerpt> }) {
  const { layers, anyOn, allOff, lastToggled, setStatus } = useInspect();
  const [drawings, setDrawings] = useState<Partial<Record<"ui" | "code", Drawing>>>({});
  const [entries, setEntries] = useState<Partial<Record<"ui" | "code", LegendEntry[]>>>({});
  const [leaving, setLeaving] = useState<Partial<Record<"ui" | "code", boolean>>>({});
  const freshRef = useRef<Partial<Record<"ui" | "code", boolean>>>({});
  const prevLayers = useRef(layers);
  const timers = useRef<Partial<Record<string, ReturnType<typeof setTimeout>>>>({});

  const measure = useCallback(() => {
    const grid = readGrid();
    if (!grid) return;
    const nextD: Partial<Record<"ui" | "code", Drawing>> = {};
    const nextE: Partial<Record<"ui" | "code", LegendEntry[]>> = {};
    for (const layer of ["ui", "code"] as const) {
      if (!layers[layer]) continue;
      const fresh = !!freshRef.current[layer];
      const { drawing, entries } = build(layer, grid, sources, fresh);
      if (layer === "code") challengeComment(entries);
      nextD[layer] = drawing;
      nextE[layer] = entries;
      if (fresh) {
        freshRef.current[layer] = false;
        const said = `${layer === "ui" ? "UI" : "Code"} layer on, ${entries.length} values listed`;
        if (layer === "ui") setStatus(said);
        // The Code layer waits for the page source, so the status is said once, with the file count.
        else
          void loadPageSource(location.pathname).then((s) =>
            setStatus(s ? `${said}; page source: ${s.files.length} files in the values list` : said),
          );
      }
    }
    setDrawings((prev) => ({ ...prev, ...nextD }));
    setEntries((prev) => ({ ...prev, ...nextE }));
  }, [layers, sources, setStatus]);

  // Layer switched on: draw fresh (animated). Switched off: fade, then unmount.
  useEffect(() => {
    for (const layer of ["ui", "code"] as const) {
      const was = prevLayers.current[layer];
      const now = layers[layer];
      if (now && !was) {
        clearTimeout(timers.current[layer]);
        setLeaving((l) => ({ ...l, [layer]: false }));
        freshRef.current[layer] = true;
      }
      if (!now && was) {
        setLeaving((l) => ({ ...l, [layer]: true }));
        setEntries((e) => ({ ...e, [layer]: undefined }));
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        timers.current[layer] = setTimeout(() => {
          setDrawings((d) => ({ ...d, [layer]: undefined }));
          setLeaving((l) => ({ ...l, [layer]: false }));
        }, reduce ? 0 : 140);
      }
    }
    prevLayers.current = layers;
    measure();
  }, [layers, measure]);

  // Redraw (without animation) when the page changes size, theme or content.
  useEffect(() => {
    if (!layers.ui && !layers.code) return;
    let raf = 0;
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(measure);
      }, 150);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    window.addEventListener("resize", schedule);
    window.addEventListener("themechange", schedule);
    return () => {
      ro.disconnect();
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("themechange", schedule);
    };
  }, [layers.ui, layers.code, measure]);

  // Escape turns every layer off and returns focus to the toggle that last changed.
  useEffect(() => {
    if (!anyOn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      allOff();
      const target = lastToggled
        ? Array.from(document.querySelectorAll<HTMLElement>(`[data-layer-toggle="${lastToggled}"]`)).find((b) => b.offsetParent)
        : null;
      target?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [anyOn, allOff, lastToggled]);

  const legendEntries = [...(entries.ui ?? []), ...(entries.code ?? [])];

  return (
    <>
      {(["ui", "code"] as const).map((layer) =>
        drawings[layer] ? (
          <div key={layer} aria-hidden="true" className="film" style={{ height: drawings[layer]!.height }}>
            <FilmLayer d={drawings[layer]!} layer={layer} leaving={!!leaving[layer]} />
          </div>
        ) : null,
      )}
      {layers.system ? <SystemSheet /> : null}
      {anyOn ? <Legend entries={legendEntries} sources={sources} /> : null}
    </>
  );
}

export type { Layer };
