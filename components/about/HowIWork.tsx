"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "How I work" (DESIGN.md: The workbench): the five steps as a real ordered
 * sequence. It fills step by step as it scrolls into view or as focus moves
 * into it: each reached step gets a filled square and the accent rule. It
 * changes state, never position. Without JavaScript every step shows filled.
 */
export function HowIWork({ steps }: { steps: { step: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const items = Array.from(ref.current?.children ?? []) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = items.indexOf(e.target as HTMLElement);
          setReached((r) => Math.max(r, i));
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.5 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <ol
      ref={ref}
      onFocus={(e) => {
        const li = (e.target as HTMLElement).closest("li");
        const i = li ? Array.from(ref.current?.children ?? []).indexOf(li) : -1;
        if (i >= 0) setReached((r) => Math.max(r, i));
      }}
      className="how-i-work grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-x-6 gap-y-8"
      data-inspect="HowIWork"
      data-source="components/about/HowIWork.tsx"
    >
      {steps.map((s, i) => {
        const on = i <= reached;
        return (
          <li key={s.step} data-reached={on ? "" : undefined} className="how-step">
            <p className="flex items-center gap-2 text-label text-text">
              <span aria-hidden="true" className="how-step-square inline-block size-2 border border-current" />
              <span className="tabular-nums text-text-muted">{i + 1}</span> {s.step}
            </p>
            <span aria-hidden="true" className="how-step-rule mt-3 block h-[2px] bg-border" />
            <p className="mt-3 text-small text-text-secondary">{s.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
