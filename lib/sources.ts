import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Build-time source excerpts for the Inspect Code layer. For every component
 * marked with data-inspect="Name" (or inspect="Name"), find that line in the
 * real source file and take a short excerpt around it. Nothing is retyped:
 * if the code changes, the next build shows the new code.
 */
export type SourceExcerpt = { name: string; path: string; start: number; total: number; code: string };

const ROOTS = ["app", "components"];
const MAX_LINES = 12;

function walk(dir: string, out: string[] = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".tsx")) out.push(p);
  }
  return out;
}

export function readSourceExcerpts(): Record<string, SourceExcerpt> {
  const cwd = process.cwd();
  const result: Record<string, SourceExcerpt> = {};
  const files = ROOTS.flatMap((r) => walk(join(cwd, r)));
  const marker = /(?:data-inspect|inspect)="([A-Za-z]+)"/;

  for (const file of files) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = line.match(marker);
      if (!m || result[m[1]]) return;
      // Start at the opening tag or component call that carries the marker.
      let start = i;
      for (let k = i; k >= Math.max(0, i - 6); k--) {
        if (/^\s*</.test(lines[k])) {
          start = k;
          break;
        }
      }
      const slice = lines.slice(start, start + MAX_LINES);
      const indent = Math.min(...slice.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length));
      result[m[1]] = {
        name: m[1],
        path: relative(cwd, file).replace(/\\/g, "/"),
        start: start + 1,
        total: lines.length,
        code: slice.map((l) => l.slice(indent)).join("\n"),
      };
    });
  }
  return result;
}
