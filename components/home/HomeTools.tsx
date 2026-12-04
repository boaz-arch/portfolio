"use client";

import { InspectControl } from "@/components/inspect/InspectControl";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { AccessibilityIcon } from "@/components/icons";
import { FooterTools } from "@/components/layout/FooterTools";
import { setGlobePaused, useGlobePaused } from "@/lib/geo/globe-pause";

/**
 * Home's tools, bottom left (DESIGN.md: Home → Tools). Small and quiet.
 * Not a footer: Home has none. All need JavaScript, so all are hidden without it.
 */
export function HomeTools() {
  const paused = useGlobePaused();
  return (
    <div
      role="group"
      aria-label="Site tools"
      data-inspect="HomeTools"
      data-source="components/home/HomeTools.tsx"
      className="js-only flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      <InspectControl variant="compact" />
      <ThemeToggle />
      <TransitionLink
        href="/accessibility"
        className="inline-flex size-11 items-center justify-center rounded-sm text-text-secondary transition-colors duration-(--dur-fast) ease-out hover:bg-surface-1 hover:text-text"
      >
        <AccessibilityIcon size={20} />
        <span className="sr-only">Accessibility statement</span>
      </TransitionLink>
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setGlobePaused(!paused)}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-small text-text-secondary transition-colors duration-(--dur-fast) ease-out hover:bg-surface-1 hover:text-text"
      >
        <span aria-hidden="true" className={`inline-block size-2 border border-current ${paused ? "bg-current" : ""}`} />
        Pause globe
      </button>
      <FooterTools />
    </div>
  );
}
