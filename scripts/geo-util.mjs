// Shared by scripts/build-geo.mjs and scripts/bake-city.mjs.

/** Douglas-Peucker on a [x, y] polyline; closed rings are split at their farthest point first. */
export function simplify(line, tol) {
  if (line.length < 3) return line;
  // A closed ring has equal ends, so split it at its farthest point and simplify each half.
  const [fx, fy] = line[0];
  const [lx, ly] = line[line.length - 1];
  if (fx === lx && fy === ly) {
    let far = 1;
    let best = -1;
    for (let i = 1; i < line.length - 1; i++) {
      const d = (line[i][0] - fx) ** 2 + (line[i][1] - fy) ** 2;
      if (d > best) {
        best = d;
        far = i;
      }
    }
    if (far <= 0 || far >= line.length - 1) return line;
    return [...simplify(line.slice(0, far + 1), tol).slice(0, -1), ...simplify(line.slice(far), tol)];
  }
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = line[a];
    const [bx, by] = line[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-12;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * line[i][0] - dx * line[i][1] + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

/**
 * Delta-encoded integers (decoded by lib/geo/decode.ts): each line is a flat
 * list, the first point in units of 1/scale and each later point as the step
 * from the one before.
 */
export function encode(lines, scale) {
  return {
    s: scale,
    l: lines.map((line) => {
      const out = [];
      let px = 0;
      let py = 0;
      for (const [x, y] of line) {
        const ix = Math.round(x * scale);
        const iy = Math.round(y * scale);
        out.push(ix - px, iy - py);
        px = ix;
        py = iy;
      }
      return out;
    }),
  };
}
