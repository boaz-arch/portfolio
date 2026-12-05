"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { CheckIcon, CopyIcon } from "@/components/icons";

/**
 * The key card (DESIGN.md: The handshake → Key card): the email as plain,
 * selectable text, the PGP fingerprint and the profiles, each with a copy
 * button that announces "Copied" in one polite live region.
 */
export function KeyCard() {
  const c = site.contact;
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => {
      setCopied(null);
      setSaid("");
    }, 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy(id: string, text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setSaid(`${what} copied`);
    } catch {
      setSaid("Copy failed. Select the text instead.");
    }
  }

  const rows: {
    id: string;
    label: string;
    value: React.ReactNode;
    text: string;
    what: string;
    hidden?: boolean;
  }[] = [
    {
      id: "email",
      label: "Email",
      value: (
        <a href={`mailto:${c.email}`} className="break-all text-text underline underline-offset-4">
          {c.email}
        </a>
      ),
      text: c.email,
      what: "Email address",
    },
    {
      id: "pgp",
      label: "PGP fingerprint",
      value: (
        <>
          <span className="tabular-nums break-words">{c.pgp.fingerprint}</span>
          {c.pgp.href ? (
            <a href={c.pgp.href} className="ml-2 text-small text-text-secondary underline underline-offset-4">
              Public key
            </a>
          ) : null}
        </>
      ),
      text: c.pgp.fingerprint.replace(/\s+/g, ""),
      what: "PGP fingerprint",
      hidden: !c.pgp.fingerprint, // no key yet: no row
    },
    ...c.links.map((l) => ({
      id: l.label,
      label: l.label.replace(/ profile$/, ""),
      value: (
        <a href={l.href} className="break-all text-text underline underline-offset-4">
          {l.href.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      ),
      text: l.href,
      what: `${l.label.replace(/ profile$/, "")} URL`,
    })),
  ];

  return (
    <section
      aria-labelledby="key-card-title"
      className="rounded-md border border-border-strong bg-surface-1 p-6"
      data-inspect="KeyCard"
      data-source="components/contact/KeyCard.tsx"
    >
      <h2 id="key-card-title" className="text-title text-text">
        Key card
      </h2>
      <dl className="mt-4 divide-y divide-border border-y border-border">
        {rows.filter((r) => !r.hidden).map((r) => (
          <div key={r.id} className="py-3">
            <dt className="text-small text-text-muted">{r.label}</dt>
            <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-body text-text">
              <span className="min-w-0 flex-1">{r.value}</span>
              <button
                type="button"
                onClick={() => copy(r.id, r.text, r.what)}
                className="js-only inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm border border-border-strong px-3 text-label text-text-secondary transition-colors duration-(--dur-fast) ease-out hover:bg-surface-2 hover:text-text"
              >
                {copied === r.id ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                <span aria-hidden="true">{copied === r.id ? "Copied" : "Copy"}</span>
                <span className="sr-only">Copy {r.what}</span>
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </section>
  );
}
