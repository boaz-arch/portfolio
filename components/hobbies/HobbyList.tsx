"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Achievement, Hobby, Route } from "@/content/site";
import { ChevronIcon } from "@/components/icons";
import { PlaceholderFrame } from "@/components/ui/Placeholder";
import { flyTo, formatCoords } from "@/lib/geo/camera";
import { placeOf, setHobbyFocus, type HobbyFocus } from "@/lib/geo/hobbies";
import { selectPin, setDimmed } from "@/lib/geo/pins";
import { targetForPath } from "@/lib/geo/targets";
import { loadTrail, prefetchTrail, reveal, setTrail } from "@/lib/geo/trails";
import { useHotPin, usePinPointer } from "@/components/work/usePinPointer";

/**
 * Hobbies, "Off duty" (DESIGN.md: Off duty). A filter (one hobby or all), a
 * section per hobby, and its achievements newest first, each expanding in
 * place. Located achievements are pins on the map. Selecting a hike (opening
 * it, or clicking its pin) fits its whole trail and traces it (Trail map);
 * another hike flies straight there; closing it returns to Eilat. Choosing a
 * hobby fits the map to its places; "All" returns to Eilat. The list is the
 * keyboard and screen-reader route; focus never moves to the map.
 */

/** What the map shows: nothing extra, a hike's trail, or the planned line. */
type Shown = { id: string; planned: boolean } | null;

export function HobbyList({ hobbies }: { hobbies: Hobby[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState<Shown>(null);
  const [km, setKm] = useState<Record<string, number>>({});
  const hot = useHotPin();
  const token = useRef(0);

  const go = useCallback((f: HobbyFocus) => {
    setHobbyFocus(f);
    return flyTo(targetForPath("/hobbies"), { duration: 900, fit: true });
  }, []);

  /** Back to Eilat (or the chosen hobby's places): no trail. */
  const clearTrail = useCallback(
    (f: HobbyFocus = { kind: "all" }) => {
      token.current++;
      setTrail(null);
      setShown(null);
      void go(f);
    },
    [go],
  );

  /** Fit a route, then trace it (or fade the planned line in). A newer selection cancels this one. */
  const showRoute = useCallback(
    (route: Route, planned: boolean, label: string) => {
      const t = ++token.current;
      setShown({ id: route.id, planned });
      loadTrail(route.id)
        .then((data) => {
          if (t !== token.current) return;
          setKm((k) => ({ ...k, [route.id]: data.km }));
          setTrail(data, planned);
          return go({ kind: "route", id: route.id, bbox: data.bbox, label }).then((arrived) => {
            if (arrived && t === token.current) reveal(route.id);
          });
        })
        .catch(() => {
          // No trail file: the card still has every fact as text; the map stays where it is.
        });
    },
    [go],
  );

  const select = useCallback(
    (a: Achievement) => {
      const place = placeOf(a);
      if (!place) return;
      selectPin(`a:${a.id}`);
      if (a.route) showRoute(a.route, false, `${a.route.start.name} to ${a.route.end.name}`);
      else {
        token.current++;
        setTrail(null);
        setShown(null);
        void go({ kind: "achievement", id: a.id });
      }
    },
    [go, showRoute],
  );

  function choose(id: string) {
    setFilter(id);
    selectPin(null);
    const others = hobbies.filter((h) => id !== "all" && h.id !== id).flatMap((h) => h.achievements.map((a) => `a:${a.id}`));
    setDimmed(others);
    clearTrail(id === "all" ? { kind: "all" } : { kind: "hobby", id });
  }

  function toggle(a: Achievement) {
    const next = new Set(open);
    if (next.has(a.id)) {
      next.delete(a.id);
      // Closing the hike on the map returns the map to Eilat.
      if (shown && !shown.planned && shown.id === a.route?.id) {
        selectPin(null);
        clearTrail();
      }
    } else {
      next.add(a.id);
      select(a);
    }
    setOpen(next);
  }

  function togglePlanned(h: Hobby) {
    const r = h.next?.route;
    if (!r) return;
    selectPin(null);
    if (shown?.planned) clearTrail();
    else showRoute(r, true, `Planned: ${r.start.name} to ${r.end.name}`);
  }

  // Pin click: expand its achievement, bring it into view, focus its button.
  const openFromPin = useCallback(
    (pinId: string) => {
      const id = pinId.slice(2);
      const a = hobbies.flatMap((h) => h.achievements).find((x) => x.id === id);
      if (!a) return;
      const h = hobbies.find((x) => x.achievements.includes(a))!;
      if (filter !== "all" && filter !== h.id) {
        setFilter("all");
        setDimmed([]);
      }
      setOpen((o) => new Set(o).add(id));
      select(a);
      requestAnimationFrame(() => {
        const btn = document.querySelector<HTMLButtonElement>(`[data-pin="${pinId}"] h3 button`);
        btn?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        btn?.focus({ preventScroll: true });
      });
    },
    [hobbies, filter, select],
  );
  usePinPointer(openFromPin);

  // Leaving /hobbies: the map's focus, the trail and the pin state go back to rest.
  useEffect(
    () => () => {
      token.current++;
      setTrail(null);
      setHobbyFocus({ kind: "all" });
      selectPin(null);
      setDimmed([]);
    },
    [],
  );

  const shownHobbies = filter === "all" ? hobbies : hobbies.filter((h) => h.id === filter);
  const count = shownHobbies.reduce((n, h) => n + h.achievements.length, 0);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const status =
    filter === "all"
      ? `Showing all ${hobbies.length} ${hobbies.length === 1 ? "hobby" : "hobbies"}, ${plural(count, "achievement")}`
      : count
        ? `Showing ${plural(count, "achievement")} in ${shownHobbies[0].name}`
        : `Showing ${shownHobbies[0].name}, no achievements listed`;

  return (
    <div data-inspect="HobbyList" data-source="components/hobbies/HobbyList.tsx">
      <div role="group" aria-label="Show hobbies" className="js-only flex flex-wrap gap-2">
        {[{ id: "all", name: "All" }, ...hobbies].map((h) => {
          const pressed = filter === h.id;
          return (
            <button
              key={h.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(h.id)}
              className={[
                "inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-label transition-colors duration-(--dur-fast) ease-out",
                pressed ? "bg-surface-3 text-text" : "bg-bg text-text-secondary hover:bg-surface-1 hover:text-text",
              ].join(" ")}
            >
              <span aria-hidden="true" className={`inline-block size-2 border border-current ${pressed ? "bg-current" : ""}`} />
              {h.name}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="js-only mt-4 text-small text-text-muted">
        {status}.
      </p>

      {hobbies.map((h) => (
        <HobbySection
          key={h.id}
          hobby={h}
          hidden={filter !== "all" && filter !== h.id}
          open={open}
          hot={hot}
          km={km}
          plannedShown={!!shown?.planned && shown.id === h.next?.route?.id}
          onToggle={toggle}
          onTogglePlanned={() => togglePlanned(h)}
        />
      ))}
    </div>
  );
}

function HobbySection({
  hobby: h,
  hidden,
  open,
  hot,
  km,
  plannedShown,
  onToggle,
  onTogglePlanned,
}: {
  hobby: Hobby;
  hidden: boolean;
  open: ReadonlySet<string>;
  hot: string | null;
  km: Record<string, number>;
  plannedShown: boolean;
  onToggle: (a: Achievement) => void;
  onTogglePlanned: () => void;
}) {
  const id = useId();
  // Newest first; equal dates keep content order (the sort is stable).
  const items = [...h.achievements].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section aria-labelledby={id} hidden={hidden} className="mt-12" data-inspect="HobbySection" data-source="components/hobbies/HobbyList.tsx">
      <h2 id={id} className="text-headline text-text">
        {h.name}
      </h2>
      {h.since ? <p className="mt-1 text-small text-text-muted">Since {h.since}</p> : null}
      <p className="mt-2 max-w-[60ch] text-body text-text-secondary">{h.description}</p>
      {h.specialties?.length ? (
        <p className="mt-2 text-body text-text-secondary">
          <span className="text-text-muted">Specialties:</span> {h.specialties.join(", ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}
        </p>
      ) : null}
      {h.next ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-l-2 border-border-strong pl-4">
          <p className="max-w-[52ch] text-body text-text">
            <span className="text-label text-text">Next up: </span>
            {h.next.text}
          </p>
          {h.next.route ? (
            <button
              type="button"
              aria-pressed={plannedShown}
              onClick={onTogglePlanned}
              onPointerEnter={() => prefetchTrail(h.next!.route!.id)}
              onFocus={() => prefetchTrail(h.next!.route!.id)}
              className={[
                "js-only inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-label transition-colors duration-(--dur-fast) ease-out",
                plannedShown ? "bg-surface-3 text-text" : "bg-bg text-text-secondary hover:bg-surface-1 hover:text-text",
              ].join(" ")}
            >
              <span aria-hidden="true" className={`inline-block size-2 border border-current ${plannedShown ? "bg-current" : ""}`} />
              Show planned route on map
            </button>
          ) : null}
        </div>
      ) : null}
      {items.length ? (
        <ul className="mt-6 border-t border-border">
          {items.map((a) => (
            <AchievementItem key={a.id} a={a} open={open.has(a.id)} hot={hot === `a:${a.id}`} km={a.route ? km[a.route.id] : undefined} onToggle={() => onToggle(a)} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function AchievementItem({ a, open, hot, km, onToggle }: { a: Achievement; open: boolean; hot: boolean; km?: number; onToggle: () => void }) {
  const panelId = useId();
  const place = placeOf(a);
  const prefetch = () => {
    if (a.route) prefetchTrail(a.route.id);
  };
  return (
    <li className="border-b border-border py-4" data-pin={place ? `a:${a.id}` : undefined} data-pin-hot={hot ? "" : undefined}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          onFocus={prefetch}
          onPointerEnter={prefetch}
          className="group flex min-h-11 w-full items-start justify-between gap-4 text-left"
        >
          <span className="text-title text-text group-hover:underline group-hover:underline-offset-4 in-data-[pin-hot]:underline in-data-[pin-hot]:underline-offset-4">
            {a.title}
          </span>
          <ChevronIcon
            size={16}
            className={`mt-1.5 shrink-0 text-text-secondary transition-transform duration-(--dur-base) ease-out ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      <p className="mt-1 text-small text-text-muted">
        {a.period ? (
          <span className="tabular-nums">{a.period}</span>
        ) : (
          <time dateTime={a.date} className="tabular-nums">
            {a.date}
          </time>
        )}
        {place ? (
          <>
            {" · "}
            <span className="inline-flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                <path d="M6 11s3.5-3.6 3.5-6.2A3.5 3.5 0 0 0 2.5 4.8C2.5 7.4 6 11 6 11z" />
                <circle cx="6" cy="4.8" r="1.2" />
              </svg>
              {a.route ? `${a.route.start.name} → ${a.route.end.name}` : place.name} ·{" "}
              <span className="tabular-nums">{formatCoords(place.lat, place.lon)}</span>
            </span>
          </>
        ) : null}
      </p>
      {a.stats?.length ? (
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
          {a.stats.map((s) => (
            <div key={s.label}>
              <dt className="text-small text-text-muted">{s.label}</dt>
              <dd className="text-label text-text tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div
        id={panelId}
        className={`expand-panel grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-4">
            {a.description ? <p className="max-w-[60ch] text-body text-text-secondary">{a.description}</p> : null}
            {a.route ? (
              <p className="text-small text-text-secondary">
                From {a.route.start.name} to {a.route.end.name}
                {km && !a.stats?.some((s) => s.label === "Distance") ? <span className="tabular-nums">, about {km} km on the trail</span> : null}.
              </p>
            ) : null}
            {a.completions?.length ? (
              <>
                <h4 className="mt-4 text-label text-text">Completions</h4>
                <ol className="mt-2 space-y-1 text-body text-text-secondary">
                  {a.completions.map((c, i) => (
                    <li key={i} className="flex flex-wrap items-center gap-x-2">
                      <span className={`tabular-nums ${c.fastest ? "font-semibold text-text" : ""}`}>{c.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{c.with}</span>
                      {c.fastest ? (
                        <span className="rounded-sm border border-border-strong px-1.5 text-small text-text">Fastest</span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            {a.photo ? (
              <div className="mt-4 max-w-xs">
                {a.photo === "placeholder" ? (
                  <PlaceholderFrame label={`Placeholder photo: ${a.alt ?? ""}`} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.photo} alt={a.alt ?? ""} className="aspect-[16/10] w-full rounded-md border border-border object-cover" />
                )}
              </div>
            ) : null}
            {a.link ? (
              <p className="mt-3">
                <a href={a.link.href} className="text-body text-text underline underline-offset-4">
                  {a.link.label}
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}
