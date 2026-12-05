"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ClockIcon } from "@/components/icons";
import type { SystemsLevel, TraceStop } from "@/content/site";

const STEP_MS = 3500;

/**
 * Trace a request (DESIGN.md: Trace a request): this site's live path, stop
 * by stop. A stop shows its line only when its level is live; otherwise its
 * level name and "Coming soon". Auto-advances every 3.5s with Pause, Previous
 * and Next (WCAG 2.2.2); pauses on hover and focus. Reduced motion: no
 * auto-advance and no packet movement.
 */
export function TraceRequest({ stops, levels }: { stops: TraceStop[]; levels: SystemsLevel[] }) {
  const [on, setOn] = useState(false);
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
      <button type="button" aria-pressed={on} aria-controls={panelId} onClick={() => setOn(!on)} className={control + " mt-4"}>
        <span aria-hidden="true" className={`inline-block size-2 border border-current ${on ? "bg-current" : ""}`} />
        Trace a request
      </button>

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
          Live path: this site
        </p>

        <div className="relative mt-4 pl-8">
          {/* The packet: a 6px square that steps down the stops (decoration). */}
          <span
            aria-hidden="true"
            className="absolute left-[9px] top-0 size-[6px] bg-accent motion-safe:transition-transform motion-safe:duration-[240ms] motion-safe:ease-out"
            style={{ transform: `translateY(${step * 72 + 20}px)` }}
          />
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[11px] w-px bg-border-strong" />
          <ol>
            {stops.map((s, i) => {
              const l = levelOf(s.level);
              const live = l.levelStatus === "live";
              const here = i === step;
              return (
                <li key={s.title} aria-current={here ? "step" : undefined} className="flex h-[72px] flex-col justify-center">
                  <p className={`text-label ${here ? "text-text" : "text-text-secondary"}`}>
                    <span className="tabular-nums">{i + 1}</span> · {s.title}{" "}
                    <span className="text-small text-text-muted">({l.name})</span>
                    {here ? <span className="sr-only"> (current step)</span> : null}
                  </p>
                  {live ? (
                    <p className="text-small text-text-secondary">{s.text}</p>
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
        <p className="mt-6 max-w-[60ch] text-small text-text-muted">
          This site runs on Vercel, so the homelab levels (Network, Host, Containers, OS) aren&apos;t on its path.
        </p>
      </div>
    </section>
  );
}
