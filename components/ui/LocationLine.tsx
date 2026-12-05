import { site } from "@/content/site";
import { formatCoords } from "@/lib/geo/camera";

/**
 * The section's place, under its h1 (DESIGN.md: Section location line):
 * "ABOUT · Jerusalem, Israel · 31.78° N · 35.22° E". Mono (coordinates are
 * data); the section word in capitals by CSS, in the text color (no accent).
 */
export function LocationLine({ id }: { id: string }) {
  const loc = site.locations.find((l) => l.id === id);
  if (!loc) return null;
  return (
    <p
      data-inspect="LocationLine"
      data-source="components/ui/LocationLine.tsx"
      className="mt-3 font-mono text-[0.875rem] leading-[1.35] font-medium tracking-[0.01em] text-text-muted tabular-nums"
    >
      <span className="tracking-[0.08em] text-text uppercase">{loc.section}</span> · {loc.name}, {loc.region} ·{" "}
      {formatCoords(loc.lat, loc.lon)}
    </p>
  );
}
