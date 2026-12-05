"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckIcon, ChevronIcon, LockIcon } from "@/components/icons";
import { formatElapsed, hintsUsed, revealHint, setTimer, useProgress } from "@/lib/challenge/progress";
import { STAGES } from "@/lib/challenge/stages";
import { ChallengeControls } from "@/components/security/ChallengeControls";

/**
 * Mission tracker (DESIGN.md: The vault → Mission tracker). Fixed, collapsible,
 * bottom left, on every page once the engagement starts. Stage states are
 * icon + word. Updates go to a polite live region. The timer is opt-in.
 */
export function MissionTracker() {
  const p = useProgress();
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const listId = useId();

  // Tick once a second only while the timer runs (never announced).
  useEffect(() => {
    if (!p.timerOn || p.endedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [p.timerOn, p.endedAt]);

  // One live region that never unmounts, so "Engagement started" and "Engagement ended" are heard.
  return (
    <>
      <p aria-live="polite" className="sr-only" data-challenge-live>
        {p.message}
      </p>
      {p.started ? <TrackerPanel p={p} home={home} open={open} setOpen={setOpen} now={now} listId={listId} /> : null}
    </>
  );
}

function TrackerPanel({
  p,
  home,
  open,
  setOpen,
  now,
  listId,
}: {
  p: ReturnType<typeof useProgress>;
  home: boolean;
  open: boolean;
  setOpen: (o: boolean) => void;
  now: number;
  listId: string;
}) {
  const done = p.stage > 6;
  const current = STAGES[Math.min(p.stage, 6) - 1];
  const shown = p.hints[p.stage] ?? 0;
  const elapsed = p.timerOn && p.startedAt ? formatElapsed((p.endedAt ?? now) - p.startedAt) : null;
  const hintLabel = shown === 0 ? "Show hint 1 of 3" : shown === 1 ? "Show hint 2 of 3" : "Show answer";

  return (
    <aside
      aria-label="Mission tracker"
      className={`mission-tracker fixed left-4 z-40 w-[min(320px,calc(100vw-32px))] rounded-md border border-border-strong bg-surface-3 shadow-overlay ${home ? "mission-tracker-home" : ""}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-small text-text"
      >
        <span>
          Mission · {done ? (p.skipped ? "Skipped" : "Complete") : `Stage ${p.stage} of 6: ${current.name}`}
          {elapsed ? <span className="text-text-muted tabular-nums"> · {elapsed}</span> : null}
        </span>
        <ChevronIcon size={16} className={`transition-transform duration-(--dur-base) ${open ? "" : "rotate-180"}`} />
      </button>

      <div id={listId} hidden={!open} className="max-h-[50svh] overflow-y-auto border-t border-border px-4 py-3">
        <ol className="space-y-3">
          {STAGES.map((s) => {
            const state = s.n < p.stage ? "Done" : s.n === p.stage ? "Current" : "Locked";
            return (
              <li key={s.n}>
                <p className="flex items-center gap-2 text-small">
                  {state === "Done" ? (
                    <CheckIcon size={14} className="text-text-secondary" />
                  ) : state === "Current" ? (
                    <span aria-hidden="true" className="inline-block size-2 bg-accent" />
                  ) : (
                    <LockIcon size={14} className="text-text-muted" />
                  )}
                  <span className={state === "Locked" ? "text-text-muted" : "text-text"}>
                    {s.n}. {s.name}
                  </span>
                  <span className="text-text-muted">· {state}</span>
                </p>
                {state === "Current" ? (
                  <div className="mt-1 pl-6">
                    <p className="text-small text-text-secondary">{s.objective}</p>
                    {s.hints.slice(0, shown).map((h, i) => (
                      <p key={i} className="mt-1 text-small text-text">
                        {i === 2 ? "Answer" : `Hint ${i + 1}`}: {h}
                      </p>
                    ))}
                    {shown < 3 ? (
                      <button type="button" onClick={() => revealHint()} className="mt-2 inline-flex min-h-11 items-center text-small text-text underline">
                        {hintLabel}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-small text-text-secondary">
          <span>Hints used: {hintsUsed(p)}</span>
          <button type="button" aria-pressed={p.timerOn} onClick={() => setTimer(!p.timerOn)} className="inline-flex min-h-11 items-center gap-2">
            <span aria-hidden="true" className={`inline-block size-2 border border-current ${p.timerOn ? "bg-current" : ""}`} />
            Show timer
          </button>
        </div>
        <ChallengeControls className="mt-1 border-t border-border pt-2" />
      </div>
    </aside>
  );
}
