"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getPins, pinAt, setHotPin, subscribePins } from "@/lib/geo/pins";
import { isLgWidth, viewport } from "@/lib/geo/layout";
import { go } from "@/lib/nav/travel";

/** The pin under the pointer on the map, for the rows' hover state (`data-pin-hot`). */
export function useHotPin() {
  return useSyncExternalStore(
    subscribePins,
    () => getPins().hot,
    () => null,
  );
}

// Anything the visitor can read or use wins over the map underneath.
const NOT_MAP = "a,button,input,select,textarea,summary,label,header,aside,dialog,[role=dialog],.page-panel";
const DWELL_MS = 150;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const rowFor = (id: string) => document.querySelector<HTMLElement>(`[data-pin="${CSS.escape(id)}"]`);

/**
 * Pin → list on /work and /hobbies (DESIGN.md: Work city map → Pin → list; Off duty → Pins). The geo layer
 * stays pointer-events: none and aria-hidden; this hit-tests the pointer
 * against the drawn pins. Hover: highlight the pin, mark its row, and at lg
 * bring the row into view after a short dwell. Click or tap: a project pin
 * opens its case study, an experience pin opens that experience; a page can
 * pass its own `open` (Hobbies expands the achievement).
 * Pointer shortcuts only: the list is the keyboard and screen-reader route.
 */
export function usePinPointer(open?: (id: string) => void) {
  const router = useRouter();

  useEffect(() => {
    let hot: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const html = document.documentElement;

    const hit = (e: PointerEvent | MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.(NOT_MAP)) return null;
      return pinAt(e.clientX, e.clientY);
    };

    const set = (id: string | null) => {
      if (id === hot) return;
      hot = id;
      clearTimeout(timer);
      setHotPin(id);
      html.style.cursor = id ? "pointer" : "";
      // At lg the map is fixed, so scrolling the list keeps the pointer on the pin; below lg the strip would scroll away.
      if (id && isLgWidth(viewport().w))
        timer = setTimeout(() => rowFor(id)?.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }), DWELL_MS);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      set(hit(e));
    };
    const onLeave = () => set(null);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = hit(e);
      if (!id) return;
      e.preventDefault();
      set(null);
      if (open) {
        open(id);
        return;
      }
      if (id.startsWith("p:")) {
        void go(router, `/work/${id.slice(2)}`);
        return;
      }
      const row = rowFor(id);
      const details = row?.querySelector("details");
      if (!row || !details) return;
      details.open = true;
      row.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
      details.querySelector("summary")?.focus({ preventScroll: true });
    };

    document.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("click", onClick);
      html.style.cursor = "";
      if (hot) setHotPin(null);
    };
  }, [router, open]);
}
