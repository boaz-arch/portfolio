/** Vertical pixels per degree of latitude for a camera zoom (DESIGN.md: Projection). */
export function pxPerDegree(zoom: number, w: number, h: number) {
  return (zoom * Math.max(w, h)) / 360;
}
