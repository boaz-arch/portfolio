"use client";

import { ViewTransition, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { BriefcaseIcon, ChevronIcon } from "@/components/icons";
import { TransitionLink } from "@/components/nav/TransitionLink";
import type { LevelNode, SystemsLevel } from "@/content/site";

/** Zoom between levels: the way-down node grows into the next level's frame (DESIGN.md: Zoom transition). */
const FRAME = { "zoom-in": "level-frame", "zoom-out": "level-frame", default: "none" } as const;

/** Does the segment (x1,y1)→(x2,y2) pass through rect r (sampled; nodes are large next to the gaps)? */
function crosses(r: DOMRect, x1: number, y1: number, x2: number, y2: number) {
  for (let t = 0.05; t < 1; t += 0.05) {
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (x > r.left + 2 && x < r.right - 2 && y > r.top + 2 && y < r.bottom - 2) return true;
  }
  return false;
}

const NO_LINKS: NonNullable<NonNullable<SystemsLevel["live"]>["links"]> = [];

/** Related work on a node, resolved on the server (title and optional link). */
export type NodeWork = { title: string; href?: string };

type Seg = { key: string; x1: number; y1: number; x2: number; y2: number; label?: string; from: string; to: string };

/**
 * A live level's diagram (DESIGN.md: Diagram). Real buttons in a grid are
 * the nodes; an SVG behind them draws only the stated links, measured after
 * layout. Selecting a node fills the details panel and moves focus to its
 * heading; Escape returns focus to the node. The way-down node is a link to
 * the next level. A text version lists every node and connection.
 */
export function LevelDiagram({
  level,
  next,
  related,
}: {
  level: SystemsLevel;
  next: SystemsLevel | null;
  /** Node id → the work that touches it. */
  related: Record<string, NodeWork[]>;
}) {
  const live = level.live!;
  const nodes = live.nodes;
  const links = live.links ?? NO_LINKS;
  const [selected, setSelected] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [segs, setSegs] = useState<Seg[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const byId = (id: string) => nodes.find((n) => n.id === id)!;

  const measure = useCallback(() => {
    const f = frame.current;
    if (!f) return;
    const fr = f.getBoundingClientRect();
    const out: Seg[] = [];
    for (const l of links) {
      const a = buttons.current.get(l.from)?.getBoundingClientRect();
      const b = buttons.current.get(l.to)?.getBoundingClientRect();
      if (!a || !b) continue;
      const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
      // Skip a link that would run under another node at this width (the panel and text version still list it).
      const through = [...buttons.current.entries()].some(([id, el]) => id !== l.from && id !== l.to && crosses(el.getBoundingClientRect(), x1, y1, x2, y2));
      if (through) continue;
      out.push({
        key: `${l.from}-${l.to}`,
        from: l.from,
        to: l.to,
        label: l.label,
        x1: a.left + a.width / 2 - fr.left,
        y1: a.top + a.height / 2 - fr.top,
        x2: b.left + b.width / 2 - fr.left,
        y2: b.top + b.height / 2 - fr.top,
      });
    }
    setSegs(out);
  }, [links]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (frame.current) ro.observe(frame.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    if (selected) panelHeading.current?.focus();
  }, [selected]);

  const active = hot ?? selected;
  const sel = selected ? byId(selected) : null;
  const connections = (id: string) =>
    links
      .filter((l) => l.from === id || l.to === id)
      .map((l) => `${byId(l.from === id ? l.to : l.from).label}${l.label ? `: ${l.label}` : ""}`);

  const nodeText = (n: LevelNode) => [n.label, n.role].filter(Boolean).join(", ");

  return (
    <div className="grid gap-8 lg:grid-cols-10" data-inspect="LevelDiagram" data-source="components/systems/LevelDiagram.tsx">
      <div className="lg:col-span-6">
        <ViewTransition name={`level-frame-${level.id}`} share={FRAME} default="none">
          <div ref={frame} className="relative rounded-md border border-border-strong p-4">
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
              {segs.map((s) => {
                const on = active === s.from || active === s.to;
                return (
                  <g key={s.key}>
                    <line
                      x1={s.x1}
                      y1={s.y1}
                      x2={s.x2}
                      y2={s.y2}
                      className={on ? "stroke-accent" : active ? "stroke-border" : "stroke-text-secondary"}
                      strokeWidth={on ? 2 : 1.5}
                    />
                  </g>
                );
              })}
            </svg>
            <ul className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {nodes.map((n) => {
                const work = related[n.id] ?? [];
                const isSel = selected === n.id;
                return (
                  <li key={n.id}>
                    <button
                      ref={(el) => {
                        if (el) buttons.current.set(n.id, el);
                        else buttons.current.delete(n.id);
                      }}
                      type="button"
                      aria-pressed={isSel}
                      aria-controls={panelId}
                      onClick={() => setSelected(isSel ? null : n.id)}
                      onPointerEnter={() => setHot(n.id)}
                      onPointerLeave={() => setHot(null)}
                      onFocus={() => setHot(n.id)}
                      onBlur={() => setHot(null)}
                      className={`flex min-h-11 w-full flex-col items-start gap-1 rounded-xs bg-surface-1 px-3 py-2 text-left transition-colors duration-(--dur-fast) ease-out hover:bg-surface-2 ${
                        isSel ? "border-2 border-accent" : "border border-border-strong"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-label text-text">
                        {isSel ? <span aria-hidden="true" className="inline-block size-2 bg-accent" /> : null}
                        {n.label}
                      </span>
                      {n.role ? <span className="text-small text-text-secondary">{n.role}</span> : null}
                      {work.length ? (
                        <span className="flex items-center gap-[6px] text-small text-text-muted">
                          <BriefcaseIcon size={14} /> Has related work
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
              {next ? (
                <li className="md:col-span-2 lg:col-span-3">
                  <ViewTransition name={`level-frame-${next.id}`} share={FRAME} default="none">
                    <TransitionLink
                      href={`/systems/${next.id}`}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xs border border-dashed border-accent bg-bg px-3 py-2 text-label text-text hover:bg-surface-1"
                    >
                      <ChevronIcon size={16} className="text-accent" />
                      Go deeper: {next.name}
                    </TransitionLink>
                  </ViewTransition>
                </li>
              ) : null}
            </ul>
          </div>
        </ViewTransition>

        {links.length ? (
          <ul aria-label="Connections" className="mt-3 space-y-1 text-small text-text-secondary">
            {links.map((l) => (
              <li key={`${l.from}-${l.to}`}>
                {byId(l.from).label} <span aria-hidden="true">→</span>
                <span className="sr-only">to</span> {byId(l.to).label}
                {l.label ? `: ${l.label}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
        <details className="mt-4">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-label text-text underline">
            Text version of the {level.name} diagram
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-small text-text-secondary">
            {nodes.map((n) => (
              <li key={n.id}>
                {nodeText(n)}
                {related[n.id]?.length ? `. Related work: ${related[n.id].map((w) => w.title).join(", ")}` : ""}
              </li>
            ))}
            {links.map((l) => (
              <li key={`${l.from}-${l.to}`}>
                {byId(l.from).label} to {byId(l.to).label}
                {l.label ? `: ${l.label}` : ""}
              </li>
            ))}
            {next ? <li>Way down: {next.name}</li> : null}
          </ul>
        </details>
      </div>

      <section
        id={panelId}
        role="region"
        aria-labelledby={`${panelId}-h`}
        className="self-start rounded-md border border-border bg-surface-1 p-6 lg:sticky lg:top-[calc(var(--header-h,64px)+24px)] lg:col-span-4"
        onKeyDown={(e) => {
          if (e.key === "Escape" && selected) {
            e.stopPropagation();
            buttons.current.get(selected)?.focus();
          }
        }}
      >
        <h2 id={`${panelId}-h`} ref={panelHeading} tabIndex={-1} className="text-title text-text focus:outline-none">
          {sel ? sel.label : "Node details"}
        </h2>
        {sel ? (
          <div className="mt-3 space-y-4 text-body">
            {sel.role ? <p className="text-text-secondary">{sel.role}</p> : null}
            {connections(sel.id).length ? (
              <div>
                <p className="text-small text-text-muted">Connects to</p>
                <ul className="mt-1 space-y-1 text-text">
                  {connections(sel.id).map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {related[sel.id]?.length ? (
              <div>
                <p className="flex items-center gap-[6px] text-small text-text-muted">
                  <BriefcaseIcon size={14} /> Related work
                </p>
                <ul className="mt-1 space-y-1">
                  {related[sel.id].map((w) => (
                    <li key={w.title}>
                      {w.href ? (
                        <TransitionLink href={w.href} className="text-text underline underline-offset-4">
                          {w.title}
                        </TransitionLink>
                      ) : (
                        <span className="text-text">{w.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="text-small text-text-muted">Escape returns to the diagram.</p>
          </div>
        ) : (
          <p className="mt-3 text-small text-text-secondary">Select a node in the diagram to see its details here.</p>
        )}
      </section>
    </div>
  );
}
