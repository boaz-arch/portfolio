import type { AttackCoverage as Coverage, CoverageState } from "@/content/site";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { CheckIcon, HalfCircleIcon, HollowCircleIcon } from "@/components/icons";

const STATE: Record<CoverageState, { label: string; icon: React.ReactNode; className: string }> = {
  detected: { label: "Detected", icon: <CheckIcon size={14} />, className: "text-accent" },
  partial: { label: "Partial", icon: <HalfCircleIcon size={14} />, className: "text-text-secondary" },
  "not-yet": { label: "Not yet", icon: <HollowCircleIcon size={14} />, className: "text-text-muted" },
};

/**
 * Detection coverage (DESIGN.md: Detection coverage). Coming soon until
 * coverageStatus is "live"; then a real table (tactics as columns, one
 * technique per cell) that scrolls inside its own region.
 */
export function AttackCoverage({ data }: { data: Coverage }) {
  if (data.coverageStatus === "coming-soon") return <ComingSoon data={data.comingSoon} plannedLabel="Planned for this block" headingLevel={3} />;

  const all = data.tactics.flatMap((t) => t.techniques);
  const detected = all.filter((t) => t.state === "detected").length;
  const partial = all.filter((t) => t.state === "partial").length;
  const rows = Math.max(...data.tactics.map((t) => t.techniques.length));
  const captionId = "coverage-caption";

  return (
    <div data-inspect="AttackCoverage" data-source="components/security/AttackCoverage.tsx">
      <p className="text-body text-text tabular-nums">
        {detected} of {all.length} techniques detected · {partial} partial
      </p>
      <div role="region" aria-labelledby={captionId} tabIndex={0} className="relative mt-4 overflow-x-auto rounded-sm border border-border">
        <table className="w-full border-collapse text-left">
          <caption id={captionId} className="px-4 py-3 text-left text-small text-text-muted">
            Detection coverage by ATT&amp;CK tactic{data.placeholder ? " [PLACEHOLDER]" : ""}
          </caption>
          <thead>
            <tr>
              {data.tactics.map((t) => (
                <th key={t.id} scope="col" className="min-w-[160px] border-t border-border px-4 py-2 align-bottom text-small font-semibold text-text">
                  {t.name} <span className="block font-mono text-mono-annotation text-text-muted">{t.id}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r}>
                {data.tactics.map((t) => {
                  const tech = t.techniques[r];
                  if (!tech) return <td key={t.id} className="border-t border-border" />;
                  const s = STATE[tech.state];
                  return (
                    <td key={t.id} className="min-w-[160px] border-t border-border px-4 py-3 align-top">
                      <p className="text-small text-text">
                        {tech.rule ? (
                          <a href={tech.rule} target="_blank" rel="noopener noreferrer" className="underline">
                            {tech.name}
                            <span className="sr-only">: {tech.builtIn ? "built-in rule, documented" : "detection rule"} on GitHub (opens in a new tab)</span>
                          </a>
                        ) : (
                          tech.name
                        )}
                      </p>
                      <p className="font-mono text-mono-annotation text-text-muted tabular-nums">{tech.id}</p>
                      {tech.level || tech.builtIn ? (
                        <p className="font-mono text-mono-annotation text-text-muted tabular-nums">{tech.level ? `level ${tech.level}` : `built-in ${tech.builtIn}`}</p>
                      ) : null}
                      <p className={`mt-1 inline-flex items-center gap-[6px] text-small ${s.className}`}>
                        {s.icon}
                        {s.label}
                      </p>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
