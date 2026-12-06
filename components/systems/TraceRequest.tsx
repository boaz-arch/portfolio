"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ClockIcon } from "@/components/icons";
import { TransitionLink } from "@/components/nav/TransitionLink";
import type { SystemsLevel, TraceStop } from "@/content/site";

export type Trace = { id: string; label: string; heading: string; stops: TraceStop[]; note?: string };

const STEP_MS = 3500;

/**
 * Trace a request (DESIGN.md: Trace a request): two traces (a page of this
 * site, a Velhunt location update), chosen with two toggle buttons, stop by
 * stop. A stop at a live level shows "I worked here" when the level has a
 * featured item. A stop shows its line only when its level is live; otherwise its
 * level name and "Coming soon". Auto-advances every 3.5s with Pause, Previous
 * and Next (WCAG 2.2.2); pauses on hover and focus. Reduced motion: no
 * auto-advance and no packet movement.
 */
export function TraceRequest({
  traces,
  levels,
  worked,
}: {
  traces: Trace[];
  levels: SystemsLevel[];
  /** Level id → its featured work, for "I worked here: <title>". */
  worked: Record<string, { title: string; href?: string } | null>;
}) {
  const [which, setWhich] = useState<string | null>(null);
  const on = which !== null;
  const trace = traces.find((t) => t.id === which) ?? traces[0];
  const stops = trace.stops;
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [packetY, setPacketY] = useState(20);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  const panelId = useId();
  const box = useRef<HTMLDivElement>(null);
  const n = stops.length;

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!on || !playing || held || reduced) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % n), STEP_MS);
    return () => clearTimeout(t);
  }, [on, playing, held, reduced, step, n]);

  useLayoutEffect(() => {
    const li = items.current[step];
    if (li) setPacketY(li.offsetTop + 10);
  }, [step, which]);

  const choose = (id: string) => {
    setStep(0);
    setWhich(which === id ? null : id);
  };

  const levelOf = (id: string) => levels.find((l) => l.id === id)!;
  const describe = (i: number) => {
    const s = stops[i];
    const l = levelOf(s.level);
    return l.levelStatus === "live" ? `${s.title}: ${s.text}` : `${s.title} (${l.name}): coming soon`;
  };
  const control =
    "inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-3 text-label text-text hover:bg-surface-1";

  return (
    <section aria-labelledby={`${panelId}-h`} className="mt-12" data-inspect="TraceRequest" data-source="components/systems/TraceRequest.tsx">
      <h2 id={`${panelId}-h`} className="text-headline text-text">
        Trace a request
      </h2>
      <div role="group" aria-label="Which request" className="mt-4 flex flex-wrap gap-2">
        {traces.map((t) => (
          <button key={t.id} type="button" aria-pressed={which === t.id} aria-controls={panelId} onClick={() => choose(t.id)} className={control}>
            <span aria-hidden="true" className={`inline-block size-2 border border-current ${which === t.id ? "bg-current" : ""}`} />
            {t.label}
          </button>
        ))}
      </div>

      <div
        id={panelId}
        hidden={!on}
        ref={box}
        className="mt-6"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => {
          if (!box.current?.contains(e.relatedTarget as Node)) setHeld(false);
        }}
      >
        <p className="flex items-center gap-2 text-label text-text">
          <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
          {trace.heading}
        </p>

        <div className="relative mt-4 pl-8">
          {/* The packet: a 6px square that steps down the stops (decoration). */}
          <span
            aria-hidden="true"
            className="absolute left-[9px] top-0 size-[6px] bg-accent motion-safe:transition-transform motion-safe:duration-[240ms] motion-safe:ease-out"
            style={{ transform: `translateY(${packetY}px)` }}
          />
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[11px] w-px bg-border-strong" />
          <ol className="space-y-4">
            {stops.map((s, i) => {
              const l = levelOf(s.level);
              const live = l.levelStatus === "live";
              const here = i === step;
              // "I worked here" once per level in a row of stops, not on every stop.
              const w = live && stops[i - 1]?.level !== s.level ? worked[s.level] : null;
              return (
                <li
                  key={trace.id + s.title}
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  aria-current={here ? "step" : undefined}
                  className="flex min-h-[56px] flex-col justify-center"
                >
                  <p className={`text-label ${here ? "text-text" : "text-text-secondary"}`}>
                    <span className="tabular-nums">{i + 1}</span> · {s.title}{" "}
                    <span className="text-small text-text-muted">({l.name})</span>
                    {here ? <span className="sr-only"> (current step)</span> : null}
                  </p>
                  {live ? (
                    <>
                      <p className="text-small text-text-secondary">{s.text}</p>
                      {w ? (
                        <p className="text-small text-text-muted">
                          I worked here:{" "}
                          {w.href ? (
                            <TransitionLink href={w.href} className="text-text underline underline-offset-2">
                              {w.title}
                            </TransitionLink>
                          ) : (
                            w.title
                          )}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="flex items-center gap-[6px] text-small text-text-muted">
                      <ClockIcon size={14} /> Coming soon
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {reduced ? null : (
            <button type="button" onClick={() => setPlaying(!playing)} className={control}>
              {playing ? "Pause" : "Play"}
            </button>
          )}
          <button type="button" onClick={() => setStep((s) => (s - 1 + n) % n)} className={control}>
            Previous step
          </button>
          <button type="button" onClick={() => setStep((s) => (s + 1) % n)} className={control}>
            Next step
          </button>
        </div>
        <p aria-live="polite" className="sr-only">
          {on ? `Step ${step + 1} of ${n}: ${describe(step)}` : ""}
        </p>
        {trace.note ? <p className="mt-6 max-w-[60ch] text-small text-text-muted">{trace.note}</p> : null}
      </div>
    </section>
  );
}
