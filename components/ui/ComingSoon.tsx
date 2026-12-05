import { useId } from "react";
import { ClockIcon } from "@/components/icons";
import type { ComingSoon as ComingSoonData } from "@/content/site";

/**
 * Coming soon panel (DESIGN.md: Coming soon panel). Normal content, read in
 * order (not a live region). The word carries the meaning; the clock icon is
 * decoration. Planned work is named as plain text from the level or block.
 */
export function ComingSoon({
  data,
  plannedLabel = "Planned for this level",
  headingLevel = 2,
}: {
  data: ComingSoonData;
  plannedLabel?: string;
  headingLevel?: 2 | 3;
}) {
  const id = useId();
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <section
      aria-labelledby={id}
      className="rounded-md border border-dashed border-border-strong bg-surface-1 p-6"
      data-inspect="ComingSoon"
      data-source="components/ui/ComingSoon.tsx"
    >
      <H id={id} className="flex items-center gap-2 text-subtitle text-text">
        <ClockIcon size={18} className="text-accent" />
        Coming soon
      </H>
      <p className="mt-3 max-w-[60ch] text-body text-text-secondary">{data.documents}</p>
      {data.planned.length ? (
        <>
          <p className="mt-6 text-label text-text">{plannedLabel}</p>
          <ul className="mt-2 space-y-2">
            {data.planned.map((p) => (
              <li key={p.name + p.text} className="text-body">
                <span className="font-semibold text-text">{p.name}</span>
                <span className="text-text-secondary">: {p.text}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
