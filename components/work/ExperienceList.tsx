"use client";

import { useId } from "react";
import type { Experience } from "@/content/site";
import { panToward } from "@/lib/geo/pins";
import { pinHandlers } from "@/components/work/WorkList";
import { useHotPin } from "@/components/work/usePinPointer";

/**
 * Work experience on /work (BRIEF.md: Work as a city map → Experiences): native
 * disclosures that expand in place. Each is mirrored by a square pin on the city
 * map; hover or focus highlights it, opening one pans the map to it.
 */
export function ExperienceList({ experiences }: { experiences: Experience[] }) {
  const id = useId();
  const hot = useHotPin();
  if (!experiences.length) return null;
  return (
    <section aria-labelledby={id} className="col-full mt-16" data-inspect="ExperienceList" data-source="components/work/ExperienceList.tsx">
      <h2 id={id} className="text-headline text-text">
        Experience
      </h2>
      <ul className="mt-6 border-t border-border">
        {experiences.map((e) => (
          <li
            key={e.id}
            className="border-b border-border"
            data-pin={`e:${e.id}`}
            data-pin-hot={hot === `e:${e.id}` ? "" : undefined}
            {...pinHandlers(`e:${e.id}`)}
          >
            <details onToggle={(ev) => (ev.currentTarget as HTMLDetailsElement).open && panToward(`e:${e.id}`)}>
              <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4 [&::-webkit-details-marker]:hidden">
                <h3 className="text-title text-text in-data-[pin-hot]:underline in-data-[pin-hot]:underline-offset-4">{e.role}</h3>
                <span className="text-small text-text-secondary">
                  {e.organisation} · <span className="tabular-nums">{e.period}</span>
                  {e.cityLocation ? <span className="text-text-muted"> · {e.cityLocation.name}</span> : null}
                </span>
              </summary>
              <div className="pb-6">
                <p className="max-w-[68ch] text-body text-text-secondary">{e.summary}</p>
                <ul className="mt-3 list-disc space-y-1 pl-6 text-body text-text">
                  {e.whatIDid.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
                <p className="mt-3 text-small text-text-muted">Tools: {e.tools.join(", ")}</p>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
