import "server-only";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { PAGE_SOURCES, type PageSource, type PageSourceFile, type PageSourceGroup, type PageSourceId } from "@/lib/page-source-ids";

/**
 * A page's complete source for the Inspect Code layer (DESIGN.md: Code layer
 * → Page source): the import graph from the route's page.tsx and
 * app/layout.tsx, through `@/` and relative imports, inside app/,
 * components/, lib/ and content/, plus every stylesheet they import. Read
 * from the real files when the route handler is prerendered; nothing is retyped.
 * Never config, environment files or scripts (they are outside the roots).
 */

const ROOTS = ["app/", "components/", "lib/", "content/"];
const EXTS = ["", ".tsx", ".ts", ".css", "/index.tsx", "/index.ts"];
// The CV challenge's engine holds the answers: listed, never shown.
const WITHHELD = [/^lib\/challenge\//, /^app\/ops-[^/]+\//, /^components\/security\/OpsConsole\.tsx$/];
const IMPORT = /(?:^|[\s;])(?:import|export)\s+(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

const cwd = () => process.cwd();
const rel = (abs: string) => relative(cwd(), abs).replace(/\\/g, "/");

function resolve(spec: string, from: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(cwd(), spec.slice(2));
  else if (spec.startsWith(".")) base = join(dirname(from), spec);
  else return null; // packages
  for (const ext of EXTS) {
    const p = base + ext;
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

function group(path: string, entry: string): PageSourceGroup {
  if (path === entry) return "Page";
  if (path.startsWith("components/")) return "Components";
  if (path.startsWith("lib/")) return "Libraries";
  if (path.startsWith("content/")) return "Data";
  return "Layout and styles";
}

const ORDER: PageSourceGroup[] = ["Page", "Components", "Libraries", "Data", "Layout and styles"];

export function pageSource(id: PageSourceId): PageSource {
  const entry = PAGE_SOURCES[id];
  const queue = [join(cwd(), entry), join(cwd(), "app/layout.tsx")];
  const seen = new Set<string>();
  const files: PageSourceFile[] = [];
  const withheld = new Set<string>();
  while (queue.length) {
    const abs = queue.shift()!;
    const path = rel(abs);
    if (seen.has(path)) continue;
    seen.add(path);
    if (!ROOTS.some((r) => path.startsWith(r))) continue;
    if (WITHHELD.some((w) => w.test(path))) {
      withheld.add(path);
      continue;
    }
    const code = readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
    files.push({ path, group: group(path, entry), lines: code.replace(/\n$/, "").split("\n").length, code });
    if (path.endsWith(".css")) continue;
    for (const m of code.matchAll(IMPORT)) {
      const next = resolve(m[1] ?? m[2], abs);
      if (next) queue.push(next);
    }
  }
  files.sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group) || a.path.localeCompare(b.path));
  return { id, files, withheld: [...withheld].sort() };
}
