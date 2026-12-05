import { clean } from "@/lib/routes";

/**
 * Page source ids (DESIGN.md: Code layer → Page source): one per route file,
 * shared by the static route handler (/inspect-source/<id>) and the legend.
 */
export const PAGE_SOURCES = {
  home: "app/page.tsx",
  work: "app/work/page.tsx",
  case: "app/work/[slug]/page.tsx",
  security: "app/security/page.tsx",
  systems: "app/systems/page.tsx",
  level: "app/systems/[level]/page.tsx",
  accessibility: "app/accessibility/page.tsx",
  "not-found": "app/not-found.tsx",
} as const;

export type PageSourceId = keyof typeof PAGE_SOURCES;

/** The page source id for a path; null where the source is withheld (the challenge's ops page). */
export function pageSourceId(path: string): PageSourceId | null {
  const p = clean(path);
  if (p === "/") return "home";
  if (p === "/work") return "work";
  if (/^\/work\/[^/]+$/.test(p)) return "case";
  if (p === "/security") return "security";
  if (p === "/systems") return "systems";
  if (/^\/systems\/[^/]+$/.test(p)) return "level";
  if (p === "/accessibility") return "accessibility";
  if (p.startsWith("/ops-")) return null;
  return "not-found";
}

export type PageSourceFile = { path: string; group: PageSourceGroup; lines: number; code: string };
export type PageSourceGroup = "Page" | "Components" | "Libraries" | "Data" | "Layout and styles";
export type PageSource = { id: PageSourceId; files: PageSourceFile[]; withheld: string[] };
