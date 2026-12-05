"use client";

import { prefetchCity } from "@/lib/geo/city";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { site, type Location } from "@/content/site";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { flyTo, formatCoords, setIdleHold } from "@/lib/geo/camera";
import { clearSpot, previewTarget, restTarget } from "@/lib/geo/targets";
import { themeFor } from "@/lib/routes";

const HOVER_DEBOUNCE = 60;
const DRIFT_BACK = 150;

/**
 * The section menu on Home (BRIEF.md: Home). It IS the main nav on Home:
 * <nav aria-label="Sections"> with a list of real links. Hover or focus
 * on an item flies the map to that section's place, turns the globe and
 * shows a description card (linked with aria-describedby). Leaving the
 * menu drifts the map back to the resting point.
 *
 * Below md with JavaScript, each item is a button (aria-expanded) that
 * previews; its card holds a real "Enter <section>" link, so a tap is
 * never ambiguous. Without JavaScript the items are plain links.
 */
export function HomeMenu() {
  const [active, setActive] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const baseId = useId();

  useEffect(() => {
    const mq = matchMedia("(max-width: 767.98px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      clearTimeout(timer.current);
      setIdleHold(false);
    };
  }, []);

  function preview(loc: Location, delay = 0) {
    clearTimeout(timer.current);
    setIdleHold(true);
    void prefetchCity(loc.route);
    // The flight starts in the layout effect below, once the card is laid out.
    const go = () => {
      setActive(loc.id);
      setDismissed(false);
    };
    if (delay) timer.current = window.setTimeout(go, delay);
    else go();
  }

  // Fly to the previewed place, with the point clear of its description card.
  useLayoutEffect(() => {
    if (!active) return;
    const loc = site.locations.find((l) => l.id === active);
    if (!loc) return;
    const card = document.getElementById(`${baseId}-${loc.id}`)?.getBoundingClientRect();
    if (!card || card.width <= 1) return void flyTo(previewTarget(loc));
    // What the point must not hide behind: menu text (bracket to bracket), the name block, the tools row, the globe.
    const rect = (el: Element | null) => (el ? [el.getBoundingClientRect()] : []);
    const menuText = [...document.querySelectorAll(".menu-item")].map((item) => {
      const l = item.querySelector(".menu-bracket-l")?.getBoundingClientRect();
      const r = item.querySelector(".menu-bracket-r")?.getBoundingClientRect();
      const b = item.getBoundingClientRect();
      return l && r ? { left: l.left, top: b.top, right: r.right, bottom: b.bottom } : b;
    });
    const obstacles = [
      ...menuText,
      ...rect(document.querySelector('[data-inspect="HomeName"]')),
      ...rect(document.querySelector(".home-tools")),
      ...rect(document.querySelector(".geo-globe")),
    ].filter((r) => r.right - r.left > 1);
    flyTo(previewTarget(loc, clearSpot(card, obstacles)));
  }, [active, baseId]);

  function driftBack() {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      // Never fly back after a navigation has left Home or while one is travelling.
      if (location.pathname !== "/" || document.documentElement.dataset.travel) return;
      setActive(null);
      setIdleHold(false);
      flyTo(restTarget());
    }, DRIFT_BACK);
  }

  const items = site.locations;

  return (
    <nav aria-label="Sections" data-inspect="HomeMenu" data-source="components/home/HomeMenu.tsx">
      <ul
        className="flex flex-col gap-1"
        onKeyDown={(e) => {
          if (e.key === "Escape") setDismissed(true);
        }}
      >
        {items.map((loc) => {
          const cardId = `${baseId}-${loc.id}`;
          const theme = themeFor(loc.route);
          const showCard = mobile ? open === loc.id : active === loc.id && !dismissed;
          const label = (
            <>
              <span aria-hidden="true" className="menu-bracket menu-bracket-l">
                [
              </span>
              <span className="menu-word">{loc.section}</span>
              <span aria-hidden="true" className="menu-bracket menu-bracket-r">
                ]
              </span>
            </>
          );
          const itemClass = [
            "menu-item group inline-flex min-h-12 items-center gap-[0.35em]",
            "text-[clamp(1.3125rem,0.9rem+1.2vw,1.875rem)] leading-none font-semibold tracking-[0.04em] uppercase",
            "transition-colors duration-(--dur-fast) ease-out hover:text-text-muted focus-visible:text-text-muted",
            active === loc.id || open === loc.id ? "text-text-muted" : "text-text",
          ].join(" ");

          return (
            <li
              key={loc.id}
              data-section={theme}
              className="relative"
              onPointerEnter={mobile ? undefined : () => preview(loc, HOVER_DEBOUNCE)}
              onPointerLeave={mobile ? undefined : driftBack}
            >
              {mobile ? (
                <button
                  type="button"
                  aria-expanded={open === loc.id}
                  aria-controls={cardId}
                  className={itemClass + " w-full"}
                  onClick={() => {
                    const next = open === loc.id ? null : loc.id;
                    setOpen(next);
                    if (next) preview(loc);
                    else driftBack();
                  }}
                >
                  {label}
                </button>
              ) : (
                <TransitionLink
                  href={loc.route}
                  aria-describedby={cardId}
                  className={itemClass}
                  onFocus={() => preview(loc)}
                  onBlur={driftBack}
                >
                  {label}
                </TransitionLink>
              )}

              <div
                id={cardId}
                className={
                  showCard
                    ? mobile
                      ? "menu-card mt-2 mb-3 rounded-md border border-border-strong bg-surface-1 p-4"
                      : "menu-card absolute top-1/2 left-[calc(100%+24px)] z-10 w-[min(320px,40vw)] -translate-y-1/2 rounded-md border border-border-strong bg-surface-1 p-4"
                    : mobile
                      ? "hidden"
                      : "sr-only"
                }
              >
                <p className="font-mono text-mono-annotation text-text-muted tabular-nums">
                  {loc.name} · {formatCoords(loc.lat, loc.lon)}
                </p>
                <p className="mt-2 text-small text-text-secondary">{loc.description}</p>
                {mobile ? (
                  <TransitionLink
                    href={loc.route}
                    className="mt-4 flex min-h-11 w-full items-center justify-center rounded-sm bg-text px-4 text-label text-bg"
                  >
                    Enter {loc.section}
                  </TransitionLink>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
