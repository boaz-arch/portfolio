import { TransitionLink } from "@/components/nav/TransitionLink";
import type { SystemsLevel } from "@/content/site";

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-label text-text transition-colors duration-(--dur-fast) ease-out hover:bg-surface-1";

/** "Go up" / "Go deeper" at the end of each level; the OS level ends with "Back to surface" (DESIGN.md: Bottom controls). */
export function LevelControls({ prev, next }: { prev: SystemsLevel | null; next: SystemsLevel | null }) {
  return (
    <div className="mt-16 flex flex-wrap items-center gap-3 border-t border-border pt-8">
      <TransitionLink href={prev ? `/systems/${prev.id}` : "/systems"} className={button}>
        <span aria-hidden="true">↑</span> Go up: {prev ? prev.name : "Overview"}
      </TransitionLink>
      {next ? (
        <TransitionLink href={`/systems/${next.id}`} className={button}>
          <span aria-hidden="true">↓</span> Go deeper: {next.name}
        </TransitionLink>
      ) : (
        <>
          <TransitionLink href="/systems" className={button}>
            <span aria-hidden="true">↑</span> Back to surface
          </TransitionLink>
          <TransitionLink href="/security" className="inline-flex min-h-11 items-center text-label text-text underline underline-offset-2">
            See how I attack and defend this stack
          </TransitionLink>
        </>
      )}
      <p className="w-full text-small text-text-muted">With focus in the stack: ↓ deeper, ↑ up.</p>
    </div>
  );
}
