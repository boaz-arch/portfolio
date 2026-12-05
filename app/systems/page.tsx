import type { Metadata } from "next";
import { site } from "@/content/site";
import { LocationLine } from "@/components/ui/LocationLine";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { DepthGauge } from "@/components/systems/DepthGauge";
import { StackKeys } from "@/components/systems/StackKeys";
import { CheckIcon, ClockIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Systems",
  description: "Descend the stack: from the internet down to the operating system, one level at a time.",
};

/** /systems: the overview, depth 0 (BRIEF.md: Descend the stack). */
export default function SystemsPage() {
  const levels = site.systemsLevels;
  return (
    <div data-section="systems" className="pt-24 lg:pt-32" data-inspect="SystemsPage" data-source="app/systems/page.tsx">
      <StackKeys up={null} down="/systems/internet">
        <div className="wrap">
          <div className="col-full lg:col-span-2">
            <DepthGauge levels={levels} depth={0} />
          </div>
          <div className="col-full lg:col-span-6">
            <h1 className="text-page-title text-text">Systems</h1>
            <LocationLine id="systems" />
            <p className="mt-4 text-lead text-text-secondary">
              Descend the stack: from the internet, where a request starts, down to the operating system at the bottom. Each
              level is its own page.
            </p>

            <TransitionLink
              href="/systems/internet"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-sm bg-text px-5 text-label text-bg transition-opacity duration-(--dur-fast) ease-out hover:opacity-90"
            >
              <span aria-hidden="true">↓</span> Enter the stack
            </TransitionLink>

            <h2 className="mt-16 text-headline text-text">The levels</h2>
            <ol className="mt-6 border-t border-border">
              {levels.map((l) => (
                <li key={l.id} className="border-b border-border py-4">
                  <TransitionLink href={`/systems/${l.id}`} className="text-title text-text underline-offset-4 hover:underline">
                    <span className="tabular-nums text-text-muted">{l.depth}</span> {l.name}
                  </TransitionLink>
                  <p className="mt-1 text-body text-text-secondary">{l.description[0].toUpperCase() + l.description.slice(1)}.</p>
                  <p className="mt-2 inline-flex items-center gap-[6px] text-small text-text-muted">
                    {l.levelStatus === "live" ? (
                      <>
                        <CheckIcon size={14} className="text-signal-up" /> Live
                      </>
                    ) : (
                      <>
                        <ClockIcon size={14} /> Coming soon
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </StackKeys>
    </div>
  );
}
