"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { go } from "@/lib/nav/travel";

/**
 * Stack keys (DESIGN.md: Keyboard shortcuts): ArrowDown / PageDown go deeper,
 * ArrowUp / PageUp go up, but only while focus is inside the stack UI (this
 * wrapper) and never in a form field. Everywhere else the keys scroll as usual.
 */
export function StackKeys({ up, down, children }: { up: string | null; down: string | null; children: ReactNode }) {
  const router = useRouter();
  return (
    <div
      data-stack-ui
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (t.closest("input, textarea, select, [contenteditable=true]")) return;
        const href = e.key === "ArrowDown" || e.key === "PageDown" ? down : e.key === "ArrowUp" || e.key === "PageUp" ? up : null;
        if (!href) return;
        e.preventDefault();
        void go(router, href);
      }}
    >
      {children}
    </div>
  );
}
