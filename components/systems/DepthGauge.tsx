"use client";

import { ViewTransition } from "react";
import { TransitionLink } from "@/components/nav/TransitionLink";
import type { SystemsLevel } from "@/content/site";

/**
 * The depth gauge (DESIGN.md: The network → Level page layout). Works like
 * breadcrumbs: nav "Stack depth", aria-current on the current level. Sticky
 * column at lg; a compact bar under the header below lg. Coming-soon levels
 * say so in words beside their (hollow) tick.
 */
export function DepthGauge({ levels, depth }: { levels: SystemsLevel[]; depth: number }) {
  const current = levels.find((l) => l.depth === depth);
  // Only the lg gauge names its current tick (a name may exist once per page).
  const tick = (l: SystemsLevel, here: boolean, named = false) => {
    const box = (
      <span
        aria-hidden="true"
        className={`inline-block size-[10px] shrink-0 border ${here ? "border-accent bg-accent" : l.levelStatus === "live" ? "border-text-secondary bg-text-secondary" : "border-text-muted"}`}
      />
    );
    return here && named ? (
      <ViewTransition name="depth-tick" default="none">
        {box}
      </ViewTransition>
    ) : (
      box
    );
  };

  return (
    <>
      {/* lg and up: vertical gauge */}
      <nav aria-label="Stack depth" className="sticky top-[calc(var(--header-h)+24px)] hidden lg:block" data-inspect="DepthGauge" data-source="components/systems/DepthGauge.tsx">
        <TransitionLink
          href="/systems"
          aria-current={depth === 0 ? "page" : undefined}
          className={`inline-flex min-h-11 items-center text-small underline-offset-2 hover:underline ${depth === 0 ? "text-text" : "text-text-secondary"}`}
        >
          Overview
        </TransitionLink>
        <ol className="relative mt-2 border-l border-border-strong">
          {levels.map((l) => {
            const here = l.depth === depth;
            return (
              <li key={l.id} className="-ml-[5.5px]">
                <TransitionLink
                  href={`/systems/${l.id}`}
                  aria-current={here ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 text-small hover:underline ${here ? "text-text" : "text-text-secondary"}`}
                >
                  {tick(l, here, true)}
                  <span>
                    <span className="tabular-nums">{l.depth}</span> {l.name}
                    {l.levelStatus === "coming-soon" ? <span className="block text-[0.75rem] text-text-muted">Coming soon</span> : null}
                  </span>
                </TransitionLink>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Below lg: compact bar under the header */}
      <nav
        aria-label="Stack depth"
        className="sticky top-(--header-h) z-20 -mx-(--margin) flex min-h-12 items-center justify-between gap-3 border-b border-border bg-bg/95 px-(--margin) lg:hidden"
      >
        <p className="text-small text-text">
          {current ? (
            <>
              Level {current.depth} of 6 · {current.name}
              {current.levelStatus === "coming-soon" ? <span className="text-text-muted"> · Coming soon</span> : null}
            </>
          ) : (
            "Overview"
          )}
        </p>
        <ol className="flex">
          {levels.map((l) => {
            const here = l.depth === depth;
            return (
              <li key={l.id}>
                <TransitionLink
                  href={`/systems/${l.id}`}
                  aria-current={here ? "page" : undefined}
                  className="flex size-[28px] items-center justify-center"
                >
                  {tick(l, here)}
                  <span className="sr-only">
                    Level {l.depth}: {l.name}
                    {l.levelStatus === "coming-soon" ? ", coming soon" : ""}
                  </span>
                </TransitionLink>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
