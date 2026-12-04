"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { formatCoords, getCamera, getTarget, subscribe } from "@/lib/geo/camera";

/**
 * The live coordinates line under the name: place · lat · lon, counting
 * as the map moves. Plain text, deliberately not a live region: a value
 * that counts every frame must never be read out.
 * Text is written straight to the DOM on each frame (no React re-render).
 */
export function CoordsLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  const r = site.mapRest;

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const c = getCamera();
      const text = `${getTarget().label} · ${formatCoords(c.lat, c.lon)}`;
      if (el.textContent !== text) el.textContent = text;
    };
    update();
    return subscribe(update);
  }, []);

  return (
    <p
      ref={ref}
      data-inspect="CoordsLine"
      data-source="components/home/CoordsLine.tsx"
      className="font-mono text-[0.875rem] leading-[1.35] font-medium tracking-[0.01em] text-text-secondary tabular-nums"
    >
      {`${r.name}, ${r.region} · ${formatCoords(r.lat, r.lon)}`}
    </p>
  );
}
