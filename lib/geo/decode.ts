/**
 * Decodes the compact line layers in /geo/world.json (scripts/build-geo.mjs →
 * encode()): each line is a flat list of integers, the first point in units
 * of 1/scale degrees and each later point as the step from the one before.
 */
export type Encoded = { s: number; l: number[][] };

export function decode(layer: Encoded | undefined): number[][][] {
  if (!layer) return [];
  const { s, l } = layer;
  return l.map((flat) => {
    const line: number[][] = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < flat.length; i += 2) {
      x += flat[i];
      y += flat[i + 1];
      line.push([x / s, y / s]);
    }
    return line;
  });
}
