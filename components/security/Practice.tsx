import { site } from "@/content/site";
import { CheckIcon, HalfCircleIcon } from "@/components/icons";

/** Practice platforms (DESIGN.md: Practice). */
export function Practice() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-4" data-inspect="Practice" data-source="components/security/Practice.tsx">
      {site.practice.map((p) => (
        <li key={p.platform} className="rounded-md border border-border p-5">
          <h3 className="text-subtitle text-text">{p.platform}</h3>
          <p className="mt-2 text-body text-text tabular-nums">{p.rank}</p>
          <p className="text-body text-text-secondary tabular-nums">{p.completed}</p>
          <p className="mt-2 text-small text-text-muted">
            as of <time dateTime={p.asOf}>{p.asOf}</time>
          </p>
          <a href={p.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-label text-text underline">
            {p.platform} profile<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Certifications (DESIGN.md: Certifications): status as icon + word. */
export function Certifications() {
  return (
    <ul className="border-t border-border" data-inspect="Certifications" data-source="components/security/Practice.tsx">
      {site.certifications.map((c, i) => (
        <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border py-4">
          <div>
            <h3 className="text-subtitle text-text">{c.name}</h3>
            <p className="text-small text-text-secondary">{c.issuer}</p>
          </div>
          <p className="inline-flex items-center gap-[6px] text-small text-text-secondary">
            {c.status === "earned" ? <CheckIcon size={14} className="text-accent" /> : <HalfCircleIcon size={14} className="text-accent" />}
            {c.status === "earned" ? "Earned" : "In progress"} · <time dateTime={c.date}>{c.date}</time>
          </p>
        </li>
      ))}
    </ul>
  );
}
