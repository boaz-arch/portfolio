"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useInspect } from "@/components/providers/InspectProvider";
import type { SourceExcerpt } from "@/lib/sources";
import { PageSource } from "@/components/inspect/PageSource";
import { CodePanel } from "@/components/ui/CodePanel";
import { ChevronIcon } from "@/components/icons";
import { SystemInfo } from "@/components/inspect/SystemInfo";
import { usePathname } from "next/navigation";
import { labelsInMargin } from "@/lib/geo/layout";

export type LegendEntry = {
  layer: "ui" | "code";
  label: string;
  value: string;
  code?: SourceExcerpt;
  anchorY?: number;
  n?: number;
};

const LG = "(min-width: 1024px)";

/**
 * True from lg up. Read synchronously on the first client render: the
 * legend and System sheet only mount after an Inspect toggle (never during
 * SSR), and starting from false flashed the mobile legend bar on desktop.
 */
export function useIsLg() {
  const [lg, setLg] = useState(() => typeof window !== "undefined" && window.matchMedia(LG).matches);
  useEffect(() => {
    const mq = window.matchMedia(LG);
    const on = () => setLg(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return lg;
}

/**
 * Inspect legend: the readable twin of the film (List Twin Rule).
 * Below lg it is the default label surface, docked at the bottom
 * (48px collapsed, up to 45svh open). From lg it opens via
 * "Show values as list". The page gets bottom padding equal to its
 * height, so nothing is ever hidden behind it.
 */
export function Legend({ entries, sources }: { entries: LegendEntry[]; sources: Record<string, SourceExcerpt> }) {
  const { layers, legendOpen, setLegendOpen } = useInspect();
  // Docked (as below lg) wherever labels cannot use the margin: split city pages, Systems levels.
  const vpLg = useIsLg();
  const lg = vpLg && labelsInMargin(usePathname());
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const listId = useId();
  // Docked at lg (split pages, levels): "Show values as list" opens the docked list.
  const open = lg ? legendOpen : expanded || (vpLg && legendOpen);
  const shown = !lg || legendOpen;
  const design = entries.filter((e) => e.layer === "ui");
  const code = entries.filter((e) => e.layer === "code");
  // The System layer has its own sheet at lg; below lg it lives in the legend.
  const systemHere = layers.system && !vpLg;
  const count = entries.length + (systemHere ? 1 : 0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !shown) {
      document.body.style.paddingBottom = "";
      document.documentElement.style.setProperty("--legend-h", "0px");
      return;
    }
    const apply = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      document.body.style.paddingBottom = `${h}px`;
      document.documentElement.style.setProperty("--legend-h", `${h}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.body.style.paddingBottom = "";
      document.documentElement.style.setProperty("--legend-h", "0px");
    };
  }, [shown, open]);

  if (!shown) return null;

  const close = () => {
    setLegendOpen(false);
    setExpanded(false);
  };
  const toggle = () => (lg ? setLegendOpen(!legendOpen) : open ? close() : setExpanded(true));

  return (
    <aside
      ref={ref}
      id="inspect-legend"
      aria-label="Inspect values"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-surface-3 shadow-overlay"
    >
      <div className="wrap">
        <div className="col-full flex min-h-12 items-center justify-between gap-4">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={toggle}
            className="inline-flex min-h-11 items-center gap-2 text-label text-text"
          >
            <ChevronIcon size={16} className={`transition-transform duration-(--dur-base) ease-out ${open ? "" : "rotate-180"}`} />
            Inspect values · {count} {count === 1 ? "item" : "items"}
          </button>
          {vpLg && open ? (
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 items-center rounded-sm px-3 text-label text-text-secondary hover:bg-surface-2 hover:text-text"
            >
              Close values list
            </button>
          ) : null}
        </div>
      </div>

      <div
        id={listId}
        hidden={!open}
        tabIndex={0}
        role="region"
        aria-label="Inspect values list"
        className="max-h-[45svh] overflow-y-auto border-t border-border"
      >
        <div className="wrap gap-y-8 py-6">
          {design.length ? <EntryList title="UI layer" entries={design} /> : null}
          {code.length ? <EntryList title="Code layer" entries={code} sources={sources} /> : null}
          {layers.code ? <PageSource /> : null}
          {systemHere ? (
            <section aria-labelledby="legend-system" className="col-full lg:col-span-8">
              <h2 id="legend-system" className="text-subtitle text-text">
                System layer: how this site is served
              </h2>
              <div className="mt-4">
                <SystemInfo headingLevel={3} />
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

function EntryList({ title, entries, sources }: { title: string; entries: LegendEntry[]; sources?: Record<string, SourceExcerpt> }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="col-full lg:col-span-8">
      <h2 id={id} className="text-subtitle text-text">
        {title}
      </h2>
      <ol className="mt-3 border-t border-border">
        {entries.map((e) => (
          <li key={`${e.n}-${e.label}`} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-border py-2">
            <span className="font-mono text-mono-annotation tabular-nums text-text-muted">{e.n}</span>
            <div className="min-w-0">
              <p className="font-mono text-mono-annotation text-design">{e.label}</p>
              <p className="font-mono text-mono-annotation break-words text-text-secondary">{e.value}</p>
              {e.code ? (
                <CodePanel
                  className="mt-2"
                  title={`${e.code.path}`}
                  code={e.code.code}
                  startLine={e.code.start}
                  totalLines={e.code.total}
                />
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
