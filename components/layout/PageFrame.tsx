"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { layoutKind } from "@/lib/geo/layout";

/**
 * The page frame for section city maps (DESIGN.md: Section city maps → Layout
 * kinds). Decided from the path, so server rendering matches the camera and
 * nothing shifts on load:
 * - split: at lg the content sits in a solid left panel (columns 1–6), the
 *   city fills the rest; below lg a strip at the top shows the city.
 * - full: content full width, the city faint behind; the strip below lg.
 * - home / world: unchanged.
 * Every page with a city ends with the OSM attribution line (no footer).
 */
export function PageFrame({ children }: { children: ReactNode }) {
  const kind = layoutKind(usePathname());
  const city = kind === "split" || kind === "full";
  return (
    <div className={`page-frame page-${kind}`} data-strip={city ? "" : undefined}>
      {city ? <div aria-hidden="true" className="map-strip lg:hidden" /> : null}
      <div className="page-panel">
        {children}
        {city ? (
          <div className="wrap">
            <p className="col-full pt-12 text-small text-text-muted" data-inspect="MapAttribution" data-source="components/layout/PageFrame.tsx">
              Map data{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
                © OpenStreetMap contributors<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
