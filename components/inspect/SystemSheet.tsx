"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { readGrid } from "@/components/inspect/measure";
import { SystemInfo } from "@/components/inspect/SystemInfo";
import { useIsLg } from "@/components/inspect/Legend";

/**
 * System layer from lg up: a non-modal sheet docked over the margin
 * columns (9–12), so it never covers the reading column. Below lg the same
 * content lives in the Inspect legend.
 */
export function SystemSheet() {
  const lg = useIsLg();
  const home = usePathname() === "/"; // Home has no header
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!lg) return;
    const place = () => {
      const g = readGrid();
      if (g) setLeft(Math.round(g.marginX - window.scrollX - g.gutter / 2));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [lg]);

  if (!lg || left === null) return null;

  return (
    <aside
      aria-labelledby="system-sheet-title"
      className="system-sheet fixed right-0 z-30 overflow-y-auto border-l border-border-strong bg-surface-3 shadow-overlay"
      style={{ left, top: home ? 0 : "var(--header-h)", bottom: "var(--legend-h, 0px)" }}
      tabIndex={0}
    >
      <div className="p-6">
        <h2 id="system-sheet-title" className="flex items-center gap-2 text-title text-text">
          How this site is served
        </h2>
        <div className="mt-6">
          <SystemInfo headingLevel={3} animate />
        </div>
      </div>
    </aside>
  );
}
