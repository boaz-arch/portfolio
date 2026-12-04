/**
 * Reads the live page and turns it into drawing instructions for the
 * Inspect film. Every number comes from getBoundingClientRect or
 * getComputedStyle; token names come from the CSS variables Tailwind emits.
 * Nothing here is typed by hand.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type Grid = {
  cols: { x: number; w: number }[];
  gutter: number;
  margin: number;
  contentLeft: number;
  contentRight: number;
  /** Left edge of column 9: the Inspect margin, from lg up */
  marginX: number;
  marginW: number;
};

export type Target = {
  name: string;
  rect: Rect;
  source?: string;
  isSection: boolean;
};

export type TypeSample = { el: string; token: string; value: string; anchor: { x: number; y: number }; top: number; left: number };
export type Gap = { x: number; y1: number; y2: number; token: string; value: string; where: string };

const SPACING_KEYS = ["1", "2", "3", "4", "5", "6", "8", "10", "11", "12", "14", "16", "20", "24", "32"];
const TYPE_TOKENS = ["display", "page-title", "headline", "title", "subtitle", "lead", "body", "small", "label"];

export function docRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

const px = (v: string) => Math.round(parseFloat(v) * 100) / 100;
const fmt = (n: number) => `${Math.round(n)}px`;

/** Spacing tokens as { px: "space-N" }, read from the emitted CSS variables. */
export function spacingTokens(): Map<number, string> {
  const cs = getComputedStyle(document.documentElement);
  const map = new Map<number, string>();
  for (const k of SPACING_KEYS) {
    const v = cs.getPropertyValue(`--spacing-${k}`).trim();
    if (v) map.set(px(v), `space-${k}`);
  }
  // Resolve --section-y (a clamp()) to pixels with a probe.
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;height:var(--section-y)";
  document.body.appendChild(probe);
  const sectionY = probe.getBoundingClientRect().height;
  probe.remove();
  if (sectionY) map.set(Math.round(sectionY * 100) / 100, "section-y");
  return map;
}

export function tokenFor(map: Map<number, string>, value: number) {
  for (const [v, name] of map) if (Math.abs(v - value) < 0.6) return name;
  return "no token";
}

export function readGrid(): Grid | null {
  const wrap = document.querySelector("main .wrap");
  if (!wrap) return null;
  const cs = getComputedStyle(wrap);
  const tracks = cs.gridTemplateColumns.split(" ").map(parseFloat).filter((n) => !Number.isNaN(n));
  const gutter = parseFloat(cs.columnGap) || 0;
  const pl = parseFloat(cs.paddingLeft) || 0;
  const r = docRect(wrap);
  let x = r.x + pl;
  const cols = tracks.map((w) => {
    const c = { x, w };
    x += w + gutter;
    return c;
  });
  const last = cols[cols.length - 1];
  return {
    cols,
    gutter,
    margin: pl,
    contentLeft: cols[0]?.x ?? r.x,
    contentRight: last ? last.x + last.w : r.x + r.w,
    marginX: cols[8]?.x ?? r.x + r.w,
    marginW: last && cols[8] ? last.x + last.w - cols[8].x : 0,
  };
}

function visible(el: Element) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && (el as HTMLElement).offsetParent !== null;
}

export function readTargets(grid: Grid, lg: boolean): Target[] {
  const els = Array.from(document.querySelectorAll<HTMLElement>("main [data-inspect], footer[data-inspect]"));
  const out: Target[] = [];
  for (const el of els) {
    if (!visible(el)) continue;
    const name = el.dataset.inspect!;
    let rect = docRect(el);
    const isSection = el.tagName === "SECTION" || el.tagName === "FOOTER" || el.parentElement?.tagName === "MAIN";
    if (isSection) {
      // Outline the content box on the grid, not the full-bleed section.
      const right = lg && el.tagName !== "FOOTER" ? grid.cols[7].x + grid.cols[7].w : grid.contentRight;
      rect = { x: grid.contentLeft, y: rect.y, w: right - grid.contentLeft, h: rect.h };
    }
    out.push({ name, rect, source: el.dataset.source, isSection });
  }
  return out;
}

function firstLineBox(el: Element) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const boxes = Array.from(range.getClientRects()).filter((b) => b.width > 0);
  const b = boxes[0] ?? el.getBoundingClientRect();
  const right = Math.max(...boxes.filter((x) => Math.abs(x.top - b.top) < 2).map((x) => x.right), b.right);
  return { left: b.left + window.scrollX, top: b.top + window.scrollY, right: right + window.scrollX, h: b.height };
}

export function readType(): TypeSample[] {
  const picks: Element[] = [];
  const add = (el: Element | null) => el && visible(el) && !picks.includes(el) && picks.push(el);
  document.querySelectorAll("main h1, main h2").forEach((h) => add(h));
  add(document.querySelector("main .text-lead"));
  add(document.querySelector("main p.text-body"));
  add(document.querySelector("main h3.text-title"));
  add(document.querySelector("main .text-small"));
  add(document.querySelector("main button.text-label"));

  return picks.map((el) => {
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? fs * 1.2 : parseFloat(cs.lineHeight);
    const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) / fs;
    const token = TYPE_TOKENS.find((t) => el.classList.contains(`text-${t}`)) ?? "no token";
    const lsText = Math.abs(ls) < 0.0005 ? "0" : `${ls < 0 ? "−" : ""}${Math.abs(ls).toFixed(3).replace(/0+$/, "")}em`;
    const value = `${Math.round(fs)}/${Math.round(lh)} · ${cs.fontWeight} · ${lsText}`;
    const box = firstLineBox(el);
    return {
      el: el.tagName.toLowerCase(),
      token,
      value,
      anchor: { x: box.right, y: box.top + box.h / 2 },
      top: box.top,
      left: box.left,
    };
  });
}

export function readGaps(grid: Grid, tokens: Map<number, string>): Gap[] {
  const gaps: Gap[] = [];
  const x = Math.max(4, grid.contentLeft - 12);
  document.querySelectorAll<HTMLElement>("main section.section").forEach((sec) => {
    if (!visible(sec)) return;
    const r = docRect(sec);
    const pt = parseFloat(getComputedStyle(sec).paddingTop);
    if (pt > 0) {
      gaps.push({ x, y1: r.y, y2: r.y + pt, token: tokenFor(tokens, pt), value: fmt(pt), where: `${sec.dataset.inspect ?? "section"} padding-top` });
    }
    const kids = sec.querySelector(":scope > .wrap")?.children;
    if (kids && kids.length > 1) {
      const a = docRect(kids[0]);
      const b = docRect(kids[1]);
      const g = b.y - (a.y + a.h);
      if (g > 4) gaps.push({ x, y1: a.y + a.h, y2: b.y, token: tokenFor(tokens, g), value: fmt(g), where: `${sec.dataset.inspect ?? "section"} heading to content` });
    }
  });
  return gaps;
}

/** Stack labels in a column without overlap; keeps order by anchor y. */
export function stack<T extends { y: number; h: number }>(items: T[], gap = 6): T[] {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  let bottom = -Infinity;
  for (const it of sorted) {
    if (it.y < bottom + gap) it.y = bottom + gap;
    bottom = it.y + it.h;
  }
  return sorted;
}

/** Non-uniform stagger: gaps shrink along the sequence (ease-out on the delays). */
export function easedDelay(i: number, n: number, span: number) {
  if (n <= 1) return 0;
  const t = Math.min(i, n - 1) / (n - 1);
  return Math.round(span * (1 - (1 - t) * (1 - t)));
}
