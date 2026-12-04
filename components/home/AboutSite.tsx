"use client";

import { useId, useRef } from "react";
import { site } from "@/content/site";
import { CrossIcon } from "@/components/icons";
import { CvLink } from "@/components/ui/CvLink";
import { TransitionLink } from "@/components/nav/TransitionLink";

/** What the "?" dialog holds: How this site works, CV, profiles, Accessibility statement. */
function AboutContent({ headingId, focusable }: { headingId: string; focusable?: boolean }) {
  return (
    <>
      <h2 id={headingId} tabIndex={focusable ? -1 : undefined} className="text-title text-text">
        {site.home.howItWorksTitle}
      </h2>
      <div className="mt-3 max-w-[52ch] space-y-3 text-body text-text">
        {site.home.howItWorks.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <ul className="mt-6 flex flex-col text-body">
        <li>
          <CvLink />
        </li>
        {site.contact.links.slice(0, 2).map((l) => (
          <li key={l.href}>
            <a href={l.href} rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
              {l.label}
            </a>
          </li>
        ))}
        <li>
          <TransitionLink href="/accessibility" className="inline-flex min-h-11 items-center underline">
            Accessibility statement
          </TransitionLink>
        </li>
      </ul>
    </>
  );
}

/**
 * The "?" button and its dialog (DESIGN.md: Home → The "?" dialog).
 * Native <dialog> with showModal(): focus goes to its heading on open and
 * back to "?" on close; Escape and a backdrop click close it.
 */
export function AboutButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  function openDialog() {
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    d.querySelector<HTMLElement>("h2")?.focus();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        onClick={openDialog}
        className="js-only relative inline-flex size-8 items-center justify-center rounded-sm border border-border-strong text-label text-text transition-colors duration-(--dur-fast) ease-out before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-1"
      >
        <span aria-hidden="true">?</span>
        <span className="sr-only">About this site</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        onClose={() => button.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="about-dialog rounded-md border border-border-strong bg-surface-3 p-6 text-text shadow-overlay"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <AboutContent headingId={headingId} focusable />
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-text-secondary hover:bg-surface-2 hover:text-text"
          >
            <CrossIcon size={16} />
            <span className="sr-only">Close</span>
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Without JavaScript the dialog content is a normal section after the menu. */
export function AboutFallback() {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="nojs-only">
      <AboutContent headingId={headingId} />
    </section>
  );
}
