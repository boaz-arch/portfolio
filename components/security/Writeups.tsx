"use client";

import { useState, type ReactNode } from "react";
import { isVisible, type Severity, type Writeup } from "@/content/site";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AlertIcon } from "@/components/icons";

const SEVERITY: Record<Severity, { label: string; className: string }> = {
  critical: { label: "Critical", className: "text-severity" },
  high: { label: "High", className: "text-severity" },
  medium: { label: "Medium", className: "text-text-secondary" },
  low: { label: "Low", className: "text-text-secondary" },
  info: { label: "Informational", className: "text-text-muted" },
};

/**
 * Redaction (DESIGN.md: The vault): bars are aria-hidden overlays on the real
 * text, so screen readers always read everything; the bars are visual only.
 */
function Redacted({ text, words, open }: { text: string; words: string[]; open: boolean }) {
  if (open || !words.length) return <>{text}</>;
  const parts: ReactNode[] = [];
  let rest = text;
  let k = 0;
  while (rest) {
    const hits = words.map((w) => [rest.indexOf(w), w] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
    if (!hits.length) {
      parts.push(rest);
      break;
    }
    const [i, w] = hits[0];
    parts.push(rest.slice(0, i));
    parts.push(
      <span key={k++} className="relative whitespace-nowrap">
        {w}
        <span aria-hidden="true" className="redaction-bar absolute inset-x-0 inset-y-[0.1em] bg-text" />
      </span>,
    );
    rest = rest.slice(i + w.length);
  }
  return <>{parts}</>;
}

function WriteupCard({ w }: { w: Writeup }) {
  const [open, setOpen] = useState(false);
  return (
    <article aria-labelledby={`wu-${w.id}`} className="border-t border-border py-8" data-inspect="Writeup" data-source="components/security/Writeups.tsx">
      <p className="text-small text-text-muted">
        Classification: Public · Write-up · <time dateTime={w.date}>{w.date}</time>
      </p>
      <h3 id={`wu-${w.id}`} className="mt-2 text-title text-text">
        {w.href ? (
          <a href={w.href} className="underline underline-offset-4">
            {w.title}
          </a>
        ) : (
          w.title
        )}
      </h3>
      <StatusBadge item={w} className="mt-3" />
      <dl className={`mt-4 grid gap-x-6 gap-y-2 text-body sm:grid-cols-[auto_1fr] ${open ? "declassified" : ""}`}>
        <dt className="text-text-muted">Target</dt>
        <dd className="text-text">{w.target}</dd>
        <dt className="text-text-muted">Scope</dt>
        <dd className="text-text">{w.scope}</dd>
      </dl>
      <p className="mt-4 max-w-[68ch] text-body text-text-secondary">{w.summary}</p>
      {w.findings.length ? (
        <>
          <h4 className="mt-6 text-label text-text">Findings</h4>
          <ul className={`mt-2 space-y-4 ${open ? "declassified" : ""}`}>
            {w.findings.map((f) => {
              const sev = SEVERITY[f.severity];
              return (
                <li key={f.title}>
                  <p className={`inline-flex items-center gap-[6px] text-small ${sev.className}`}>
                    <AlertIcon size={14} />
                    {sev.label}
                  </p>
                  <p className="text-body text-text">{f.title}</p>
                  <p className="max-w-[68ch] text-body text-text-secondary">
                    <Redacted text={f.text} words={w.redact} open={open} />
                  </p>
                </li>
              );
            })}
          </ul>
          {w.redact.length ? (
            <button
              type="button"
              aria-pressed={open}
              onClick={() => setOpen(!open)}
              className="js-only mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-label text-text hover:bg-surface-1"
            >
              <span aria-hidden="true" className={`inline-block size-2 border border-current ${open ? "bg-current" : ""}`} />
              Declassify
            </button>
          ) : null}
        </>
      ) : null}
    </article>
  );
}

/** Write-ups in content order; planned ones are hidden (BRIEF.md: Project status). */
export function Writeups({ items }: { items: Writeup[] }) {
  const shown = items.filter(isVisible);
  return (
    <div>
      {shown.map((w) => (
        <WriteupCard key={w.id} w={w} />
      ))}
    </div>
  );
}
