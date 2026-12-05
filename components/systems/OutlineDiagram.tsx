"use client";

import { ViewTransition } from "react";
import { OUTLINES } from "@/lib/systems/outlines";
import type { SystemsLevel } from "@/content/site";

/** Zoom between levels: the way-down shape grows into the next level's frame (DESIGN.md: Zoom transition). */
const FRAME = { "zoom-in": "level-frame", "zoom-out": "level-frame", default: "none" } as const;

/**
 * The outline diagram of a coming-soon level: shapes only, no names, no
 * buttons. The way-down shape is dashed in the accent and carries the
 * next level's frame name, so going deeper still zooms out of it.
 */
export function OutlineDiagram({ level, next }: { level: SystemsLevel; next: SystemsLevel | null }) {
  const o = OUTLINES[level.id];
  const mid = (i: number) => [o.boxes[i][0] + o.boxes[i][2] / 2, o.boxes[i][1] + o.boxes[i][3] / 2];
  const pct = (b: [number, number, number, number]) => ({
    left: `${(b[0] / 600) * 100}%`,
    top: `${(b[1] / 240) * 100}%`,
    width: `${(b[2] / 600) * 100}%`,
    height: `${(b[3] / 240) * 100}%`,
  });

  return (
    <ViewTransition name={`level-frame-${level.id}`} share={FRAME} default="none">
      <div className="relative" data-inspect="OutlineDiagram" data-source="components/systems/OutlineDiagram.tsx">
        {/* md and up: the level's shapes */}
        <svg viewBox="0 0 600 240" role="img" aria-labelledby={`outline-${level.id}`} className="hidden w-full md:block">
          <title id={`outline-${level.id}`}>{`Outline of the ${level.name} diagram, not yet documented`}</title>
          {o.links.map(([a, b], i) => {
            const [x1, y1] = mid(a);
            const [x2, y2] = mid(b);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-border-strong" strokeWidth={1} />;
          })}
          {o.boxes.map((b, i) => (
            <rect
              key={i}
              x={b[0]}
              y={b[1]}
              width={b[2]}
              height={b[3]}
              rx={3}
              className={i === o.wayDown ? "fill-bg stroke-accent" : "fill-bg stroke-border-strong"}
              strokeDasharray={i === o.wayDown ? "5 4" : undefined}
              strokeWidth={i === o.wayDown ? 1.5 : 1}
            />
          ))}
        </svg>
        {/* Below md: a vertical stack of bars */}
        <div role="img" aria-label={`Outline of the ${level.name} diagram, not yet documented`} className="space-y-2 md:hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-[36px] rounded-xs border bg-bg ${i === 4 && next ? "border-dashed border-accent" : "border-border-strong"}`}
            />
          ))}
        </div>
        {/* The way-down shape's box, named for the zoom into the next level (decoration). */}
        {next && o.wayDown !== null ? (
          <ViewTransition name={`level-frame-${next.id}`} share={FRAME} default="none">
            <div aria-hidden="true" className="pointer-events-none absolute hidden md:block" style={pct(o.boxes[o.wayDown])} />
          </ViewTransition>
        ) : null}
      </div>
    </ViewTransition>
  );
}
