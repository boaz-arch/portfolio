"use client";

import { site } from "@/content/site";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { CheckIcon } from "@/components/icons";
import { formatElapsed, hintsUsed, reset, useProgress } from "@/lib/challenge/progress";
import { STAGES } from "@/lib/challenge/stages";

/** Shown on /security once the challenge is done (DESIGN.md: Terminal sequence and completion). */
export function CompletionCard() {
  const p = useProgress();
  if (!p.started || p.stage <= 6) return null;
  const time = p.timerOn && p.startedAt && p.endedAt ? formatElapsed(p.endedAt - p.startedAt) : null;
  return (
    <section aria-labelledby="done-title" className="mt-8 rounded-md border border-accent bg-surface-1 p-6">
      <h2 id="done-title" className="flex items-center gap-2 text-title text-text">
        <CheckIcon size={18} className="text-accent" />
        {p.skipped ? "Challenge skipped" : "Access granted"}
      </h2>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-body tabular-nums">
        {time ? (
          <div>
            <dt className="text-small text-text-muted">Time to root</dt>
            <dd className="text-text">{time}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-small text-text-muted">Hints used</dt>
          <dd className="text-text">{hintsUsed(p)}</dd>
        </div>
      </dl>
      <h3 className="mt-6 text-subtitle text-text">What you just did</h3>
      <ol className="mt-2 space-y-2 text-body">
        {STAGES.map((s) => (
          <li key={s.n}>
            <span className="text-text">{s.technique}</span> <span className="text-text-secondary">How I defend: {s.defense}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <TransitionLink href="/contact" className="inline-flex min-h-11 items-center rounded-sm bg-text px-5 text-label text-bg hover:opacity-90">
          Contact me
        </TransitionLink>
        <a href={site.cv.href} download className="inline-flex min-h-11 items-center text-label text-text underline">
          Download CV (PDF)
        </a>
        <button type="button" onClick={reset} className="inline-flex min-h-11 items-center text-label text-text-secondary underline">
          Play again
        </button>
      </div>
    </section>
  );
}
