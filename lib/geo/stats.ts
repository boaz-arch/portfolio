/**
 * Live facts about the geo layer, for the Inspect Code and System layers
 * (DESIGN.md: Home → On Home the layers explain Home). Values are measured,
 * never typed: draw times from the canvases, transfer size from
 * PerformanceResourceTiming.
 */
const frames: number[] = [];
let dataUrl: string | null = null;

export function recordFrame(ms: number) {
  frames.push(ms);
  if (frames.length > 120) frames.shift();
}

export function setGeoData(url: string) {
  dataUrl = url;
}

export function geoStats() {
  const sorted = [...frames].sort((a, b) => a - b);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  const entry = dataUrl
    ? (performance.getEntriesByName(new URL(dataUrl, location.href).href)[0] as PerformanceResourceTiming | undefined)
    : undefined;
  return {
    projections: { map: "geoEquirectangular", globe: "geoOrthographic" },
    dataUrl,
    transferBytes: entry?.transferSize || null,
    decodedBytes: entry?.decodedBodySize || null,
    frameBudgetMs: 16.7,
    medianDrawMs: median,
  };
}
