"use client";

import { useProgress } from "@/lib/challenge/progress";
import { STAGES } from "@/lib/challenge/stages";
import { ChallengeControls } from "@/components/security/ChallengeControls";

/**
 * Target brief (DESIGN.md: The vault → Target brief): a declassified-document
 * panel and "Start engagement", which opens the terminal in challenge mode.
 */
export function TargetBrief() {
  const p = useProgress();
  const label = !p.started ? "Start engagement" : p.stage > 6 ? "Open the terminal" : "Resume engagement";
  return (
    <section
      aria-labelledby="brief-title"
      className="rounded-md border border-border-strong bg-surface-1 p-6"
      data-inspect="TargetBrief"
      data-source="components/security/TargetBrief.tsx"
    >
      <p className="text-small text-text-muted">Classification: Public · Simulated engagement</p>
      <h2 id="brief-title" className="mt-3 text-title text-text">
        Target brief
      </h2>
      <dl className="mt-4 grid gap-x-6 gap-y-3 text-body sm:grid-cols-[auto_1fr]">
        <dt className="text-text-muted">Objective</dt>
        <dd className="text-text">Retrieve the file cv.pdf from this site.</dd>
        <dt className="text-text-muted">Authorization</dt>
        <dd className="text-text">Authorized engagement.</dd>
        <dt className="text-text-muted">Environment</dt>
        <dd className="text-text">Simulated, client-side. Nothing real is attacked.</dd>
        <dt className="text-text-muted">Stages</dt>
        <dd className="text-text">{STAGES.map((s) => s.name).join(" → ")}</dd>
      </dl>
      <div className="js-only mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        id="start-engagement"
        type="button"
        className="inline-flex min-h-11 items-center rounded-sm border border-border-strong px-4 text-label text-text hover:bg-surface-2"
        onClick={(e) => window.dispatchEvent(new CustomEvent("terminal:open", { detail: { trigger: e.currentTarget, mode: "challenge" } }))}
      >
        {label}
      </button>
      {p.started ? <ChallengeControls /> : null}
      </div>
    </section>
  );
}
