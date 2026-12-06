"use client";

import { useId, useState } from "react";
import type { AboutCommit } from "@/content/site";
import { ChevronIcon } from "@/components/icons";
import { PlaceholderFrame } from "@/components/ui/Placeholder";
import { TransitionLink } from "@/components/nav/TransitionLink";

/**
 * "git log of me" (DESIGN.md: The workbench). A real <ol> of commits, newest
 * first; each heading holds a button that expands the story and the skills it
 * added as diff lines. The branch rail on the left is decoration (aria-hidden);
 * merges say so in their message, so the forks are never drawn-only.
 */
export function GitLog({ commits, then, now }: { commits: AboutCommit[]; then: string[]; now: string[] }) {
  const [diff, setDiff] = useState(false);
  const diffId = useId();
  const lanes = sideLanes(commits);
  return (
    <div data-inspect="GitLog" data-source="components/about/GitLog.tsx">
      <h2 className="text-headline text-text">History</h2>
      <p className="mt-2 text-small text-text-muted">Milestones as commits, newest first. Open one for the story and the skills it added.</p>
      <button
        type="button"
        aria-pressed={diff}
        aria-controls={diffId}
        onClick={() => setDiff(!diff)}
        className="js-only mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong bg-surface-1 px-4 text-label text-text hover:bg-surface-2"
      >
        <span aria-hidden="true" className={`inline-block size-2 border border-current ${diff ? "bg-current" : ""}`} />
        Diff: then ↔ now
      </button>
      <div id={diffId} hidden={!diff}>
        {diff ? <SkillsDiff then={then} now={now} /> : null}
      </div>

      <ol className="mt-6 border-t border-border" aria-label="Commits, newest first">
        {commits.map((c, i) => (
          <Commit key={c.hash} commit={c} older={commits[i + 1]} lane={lanes[i]} />
        ))}
      </ol>
    </div>
  );
}

/**
 * Where the side lane runs, walking from the oldest commit up: a side commit opens it (with a fork below), main-line
 * commits pass beside it (through), and the next merge closes it (mergeOut). So a branch can span main-line commits.
 */
function sideLanes(commits: AboutCommit[]) {
  const out = commits.map(() => ({ through: false, mergeOut: false }));
  let open = false;
  for (let i = commits.length - 1; i >= 0; i--) {
    const c = commits[i];
    if (c.lane === 1) open = true;
    else if (open && c.merge) {
      out[i].mergeOut = true;
      open = false;
    } else if (open) out[i].through = true;
  }
  return out;
}

function Commit({ commit: c, older, lane }: { commit: AboutCommit; older?: AboutCommit; lane: { through: boolean; mergeOut: boolean } }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const side = c.lane === 1;
  // Side lane: from this commit's node down to the next; it turns back into the main line at the fork.
  const sideDown = side && older?.lane === 1;
  const fork = side && older?.lane !== 1;
  return (
    <li className="relative border-b border-border md:pl-10">
      <Rail side={side} sideDown={sideDown} fork={fork} mergeOut={lane.mergeOut} through={lane.through} />
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className="group flex min-h-11 w-full flex-wrap items-baseline gap-x-3 gap-y-1 py-4 text-left"
        >
          <span className="font-mono text-mono-annotation text-text-muted tabular-nums">{c.hash}</span>
          <time dateTime={c.date} className="text-small text-text-muted tabular-nums">
            {c.date}
          </time>
          {c.merge ? <span className="w-full text-small text-text-muted">{c.merge}</span> : null}
          <span className="flex w-full items-start justify-between gap-4">
            <span className="text-title text-text group-hover:underline group-hover:underline-offset-4">{c.message}</span>
            <ChevronIcon size={16} className={`mt-1.5 shrink-0 text-text-secondary transition-transform duration-(--dur-base) ease-out ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        className={`expand-panel grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6">
            <p className="max-w-[60ch] text-body text-text-secondary">{c.story}</p>
            {c.photo ? (
              <div className="mt-4 max-w-xs">
                {c.photo === "placeholder" ? (
                  <PlaceholderFrame label={`Placeholder photo: ${c.alt ?? ""}`} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.photo} alt={c.alt ?? ""} className="aspect-[16/10] w-full rounded-md border border-border object-cover" />
                )}
              </div>
            ) : null}
            {c.link ? (
              <p className="mt-3">
                <a href={c.link.href} target="_blank" rel="noopener noreferrer" className="text-body text-text underline underline-offset-4">
                  {c.link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
            {c.project ? (
              <p className="mt-3">
                <TransitionLink href={`/work/${c.project.slug}`} className="text-body text-text underline underline-offset-4">
                  Case study: {c.project.title}
                </TransitionLink>
              </p>
            ) : null}
            {c.added.length ? (
              <ul className="mt-4 space-y-1 font-mono text-mono-code text-text" aria-label="Skills added">
                {c.added.map((a) => (
                  <li key={a}>
                    <span aria-hidden="true" className="text-accent">
                      +{" "}
                    </span>
                    <span className="sr-only">added </span>
                    {a}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}

/** The branch rail (md and up): main line, the side lane, square commit nodes, and the diagonals at forks and merges. */
function Rail({ side, sideDown, fork, mergeOut, through }: { side: boolean; sideDown: boolean; fork: boolean; mergeOut: boolean; through: boolean }) {
  const NODE_Y = 22; // centre of the first heading line
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-8 md:block">
      <span className="absolute inset-y-0 left-[7px] w-[1.5px] bg-border-strong" />
      {side ? <span className="absolute left-[23px] w-[1.5px] bg-border-strong" style={{ top: 0, bottom: sideDown ? 0 : 24 }} /> : null}
      {through ? <span className="absolute inset-y-0 left-[23px] w-[1.5px] bg-border-strong" /> : null}
      {fork || mergeOut ? (
        <svg className="absolute bottom-0 left-0" width="32" height="24" viewBox="0 0 32 24">
          <line x1={fork ? 23.75 : 7.75} y1="0" x2={fork ? 7.75 : 23.75} y2="24" stroke="var(--c-border-strong)" strokeWidth="1.5" />
        </svg>
      ) : null}
      <span
        className="absolute size-2 border border-border-strong bg-surface-3"
        style={{ left: side ? 20 : 4, top: NODE_Y - 4 }}
      />
    </div>
  );
}

function SkillsDiff({ then, now }: { then: string[]; now: string[] }) {
  const added = now.filter((s) => !then.includes(s));
  const removed = then.filter((s) => !now.includes(s));
  return (
    <section aria-label="Skills then and now" className="mt-6 rounded-md border border-border-strong bg-surface-1 p-6" data-inspect="SkillsDiff" data-source="components/about/GitLog.tsx">
      <p className="text-small text-text-secondary tabular-nums">
        {added.length} added, {removed.length} removed
      </p>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <DiffColumn title="Then" items={then} mark={(s) => (now.includes(s) ? null : "removed")} />
        <DiffColumn title="Now" items={now} mark={(s) => (then.includes(s) ? null : "added")} />
      </div>
    </section>
  );
}

function DiffColumn({ title, items, mark }: { title: string; items: string[]; mark: (s: string) => "added" | "removed" | null }) {
  return (
    <div>
      <h3 className="text-label text-text">{title}</h3>
      <ul className="mt-2 space-y-1 font-mono text-mono-code">
        {items.map((s) => {
          const m = mark(s);
          return (
            <li key={s} className={m ? "text-text" : "text-text-secondary"}>
              <span aria-hidden="true" className={m ? "text-accent" : ""}>
                {m === "added" ? "+ " : m === "removed" ? "− " : "  "}
              </span>
              {m ? <span className="sr-only">{m} </span> : null}
              {s}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
