import { flyTo } from "@/lib/geo/camera";
import { travelTarget } from "@/lib/geo/targets";
import { prefetchCity } from "@/lib/geo/city";
import { clean, locationFor, transitionTypes } from "@/lib/routes";

/**
 * Travel between places (DESIGN.md: Motion → Map travel).
 *
 * Section → section, when the place changes:
 *   1. the page fades out and the map comes up to full strength (200ms),
 *   2. the map zooms out, flies to the new place and zooms back in (900ms),
 *   3. then the new page is navigated to; it fades in while the map
 *      settles into the section framing (the geo layer does that part).
 * Home → section zooms in: the Home UI fades while the map zooms in on the
 * place; then the page. Section → Home: the page fades, the map flies back
 * to the resting view; then Home.
 *
 * Same place (Work ↔ a case study) or reduced motion: no sequence.
 * A new travel cancels a running one.
 */

export type Kind = "travel" | "zoom-in" | "home" | null;

const FADE_MS = 200;
/** Longest the dive waits at the end for the destination city's file. */
const CITY_WAIT_MS = 800;
let token = 0;

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Which sequence (if any) a navigation from → to gets. */
export function travelKind(from: string, to: string): Kind {
  const a = clean(from);
  const b = clean(to);
  if (a === b || reduced()) return null;
  if (a === "/") return "zoom-in";
  if (b === "/") return "home";
  const pa = locationFor(a);
  const pb = locationFor(b);
  // Different section (even at the same coordinates): zoom out, fly, zoom in.
  return (pa?.id ?? "rest") === (pb?.id ?? "rest") ? null : "travel";
}

/**
 * Run steps 1–2 for a navigation. Resolves true when it is time to navigate,
 * false if a newer travel took over (then the caller must not navigate).
 */
export async function travelBefore(from: string, to: string): Promise<boolean> {
  const kind = travelKind(from, to);
  if (!kind) return true;
  const mine = ++token;
  const html = document.documentElement;
  html.dataset.travel = kind;

  // The destination city loads during the flight (usually already prefetched on hover/focus).
  const city = prefetchCity(to);
  const flight = flyTo(travelTarget(to, kind), {
    duration: kind === "travel" ? 900 : 700,
    fit: kind === "travel",
  });
  await Promise.all([flight, wait(FADE_MS)]);
  if (mine !== token) return false;
  await Promise.race([city, wait(CITY_WAIT_MS)]);
  return mine === token;
}

/** The view-transition types for the navigation that follows a travel. */
export function typesAfterTravel(from: string, to: string) {
  return travelKind(from, to) ? ["travel-in"] : transitionTypes(from, to);
}

/** Called once the new page has committed: let it fade in. */
export function travelArrived() {
  delete document.documentElement.dataset.travel;
}

type Router = {
  push: (href: string, opts?: { scroll?: boolean; transitionTypes?: string[] }) => void;
  prefetch?: (href: string) => void;
};

/** Navigate with the travel sequence when the place changes. */
export async function go(router: Router, href: string) {
  const from = location.pathname;
  const to = clean(href);
  // Fetch the page during the flight, so it is ready when the map lands.
  router.prefetch?.(href);
  if (!(await travelBefore(from, to))) return;
  router.push(href, { transitionTypes: typesAfterTravel(from, to) });
}
