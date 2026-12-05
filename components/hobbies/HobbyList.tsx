"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Achievement, Hobby } from "@/content/site";
import { ChevronIcon } from "@/components/icons";
import { PlaceholderFrame } from "@/components/ui/Placeholder";
import { flyTo, formatCoords } from "@/lib/geo/camera";
import { setHobbyFocus, type HobbyFocus } from "@/lib/geo/hobbies";
import { selectPin, setDimmed } from "@/lib/geo/pins";
import { targetForPath } from "@/lib/geo/targets";
import { useHotPin, usePinPointer } from "@/components/work/usePinPointer";

/**
 * Hobbies, "Off duty" (DESIGN.md: Off duty). A filter (one hobby or all),
 * a section per hobby, and its achievements newest first, each expanding in
 * place. Located achievements are pins on the map: selecting one (or its pin)
 * flies the map there; choosing a hobby fits the map to its places; "All"
 * returns to Eilat. The list is the keyboard and screen-reader route.
 */
export function HobbyList({ hobbies }: { hobbies: Hobby[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const hot = useHotPin();
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const go = useCallback((f: HobbyFocus) => {
    setHobbyFocus(f);
    void flyTo(targetForPath("/hobbies"), { duration: 900, fit: true });
  }, []);

  const select = useCallback(
    (a: Achievement) => {
      if (!a.location) return;
      selectPin(`a:${a.id}`);
      go({ kind: "achievement", id: a.id });
    },
    [go],
  );

  function choose(id: string) {
    setFilter(id);
    selectPin(null);
    const others = hobbies
      .filter((h) => id !== "all" && h.id !== id)
      .flatMap((h) => h.achievements.map((a) => `a:${a.id}`));
    setDimmed(others);
    go(id === "all" ? { kind: "all" } : { kind: "hobby", id });
  }

  function toggle(a: Achievement) {
    const next = new Set(open);
    if (next.has(a.id)) next.delete(a.id);
    else {
      next.add(a.id);
      select(a);
    }
    setOpen(next);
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
        const btn = document.querySelector<HTMLButtonElement>(
          `[data-pin="${pinId}"] h3 button`,
        );
        btn?.scrollIntoView({
          block: "center",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
        btn?.focus({ preventScroll: true });
      });
    },
    [hobbies, filter, select],
  );
  usePinPointer(openFromPin);

  // Leaving /hobbies: the map's focus and the pin state go back to rest.
  useEffect(
    () => () => {
      clearTimeout(focusTimer.current);
      setHobbyFocus({ kind: "all" });
      selectPin(null);
      setDimmed([]);
    },
    [],
  );

  const shown =
    filter === "all" ? hobbies : hobbies.filter((h) => h.id === filter);
  const count = shown.reduce((n, h) => n + h.achievements.length, 0);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const status =
    filter === "all"
      ? `Showing all ${hobbies.length} ${hobbies.length === 1 ? "hobby" : "hobbies"}, ${plural(count, "achievement")}`
      : `Showing ${plural(count, "achievement")} in ${shown[0].name}`;

  return (
    <div
      data-inspect="HobbyList"
      data-source="components/hobbies/HobbyList.tsx"
    >
      <div
        role="group"
        aria-label="Show hobbies"
        className="js-only flex flex-wrap gap-2"
      >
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
                pressed
                  ? "bg-surface-3 text-text"
                  : "bg-bg text-text-secondary hover:bg-surface-1 hover:text-text",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={`inline-block size-2 border border-current ${pressed ? "bg-current" : ""}`}
              />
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
          onToggle={toggle}
          onFocusButton={(a) => {
            clearTimeout(focusTimer.current);
            if (a.location)
              focusTimer.current = setTimeout(() => select(a), 400);
          }}
          onBlurButton={() => clearTimeout(focusTimer.current)}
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
  onToggle,
  onFocusButton,
  onBlurButton,
}: {
  hobby: Hobby;
  hidden: boolean;
  open: ReadonlySet<string>;
  hot: string | null;
  onToggle: (a: Achievement) => void;
  onFocusButton: (a: Achievement) => void;
  onBlurButton: () => void;
}) {
  const id = useId();
  const items = [...h.achievements].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return (
    <section
      aria-labelledby={id}
      hidden={hidden}
      className="mt-12"
      data-inspect="HobbySection"
      data-source="components/hobbies/HobbyList.tsx"
    >
      <h2 id={id} className="text-headline text-text">
        {h.name}
      </h2>
      {h.since ? (
        <p className="mt-1 text-small text-text-muted">Since {h.since}</p>
      ) : null}
      <p className="mt-2 max-w-[60ch] text-body text-text-secondary">
        {h.description}
      </p>
      <ul className="mt-6 border-t border-border">
        {items.map((a) => (
          <AchievementItem
            key={a.id}
            a={a}
            open={open.has(a.id)}
            hot={hot === `a:${a.id}`}
            onToggle={() => onToggle(a)}
            onFocus={() => onFocusButton(a)}
            onBlur={onBlurButton}
          />
        ))}
      </ul>
    </section>
  );
}

function AchievementItem({
  a,
  open,
  hot,
  onToggle,
  onFocus,
  onBlur,
}: {
  a: Achievement;
  open: boolean;
  hot: boolean;
  onToggle: () => void;
  onFocus: () => void;
  onBlur: () => void;
}) {
  const panelId = useId();
  return (
    <li
      className="border-b border-border py-4"
      data-pin={a.location ? `a:${a.id}` : undefined}
      data-pin-hot={hot ? "" : undefined}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          onFocus={onFocus}
          onBlur={onBlur}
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
        <time dateTime={a.date} className="tabular-nums">
          {a.date}
        </time>
        {a.location ? (
          <>
            {" · "}
            <span className="inline-flex items-center gap-1">
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M6 11s3.5-3.6 3.5-6.2A3.5 3.5 0 0 0 2.5 4.8C2.5 7.4 6 11 6 11z" />
                <circle cx="6" cy="4.8" r="1.2" />
              </svg>
              {a.location.name} ·{" "}
              <span className="tabular-nums">
                {formatCoords(a.location.lat, a.location.lon)}
              </span>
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
        className={`grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-4">
            <p className="max-w-[60ch] text-body text-text-secondary">
              {a.description}
            </p>
            {a.photo ? (
              <div className="mt-4 max-w-xs">
                {a.photo === "placeholder" ? (
                  <PlaceholderFrame
                    label={`Placeholder photo: ${a.alt ?? ""}`}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.photo}
                    alt={a.alt ?? ""}
                    className="aspect-[16/10] w-full rounded-md border border-border object-cover"
                  />
                )}
              </div>
            ) : null}
            {a.link ? (
              <p className="mt-3">
                <a
                  href={a.link.href}
                  className="text-body text-text underline underline-offset-4"
                >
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
