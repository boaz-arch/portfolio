"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { CodePanel } from "@/components/ui/CodePanel";
import { pageSourceId, type PageSource as Source, type PageSourceFile, type PageSourceGroup } from "@/lib/page-source-ids";

const cache = new Map<string, Promise<Source | null>>();

/** Fetch (once per page kind) the page's complete source from /inspect-source/<id>. */
export function loadPageSource(path: string): Promise<Source | null> {
  const id = pageSourceId(path);
  if (!id) return Promise.resolve(null);
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/inspect-source/${id}`)
      .then((r) => (r.ok ? (r.json() as Promise<Source>) : null))
      .catch(() => null)
      .then((s) => {
        if (!s) cache.delete(id);
        return s;
      });
    cache.set(id, p);
  }
  return p;
}

/**
 * The Code layer's page source in the Inspect legend (DESIGN.md: Code layer →
 * Page source): every file the page is built from, grouped, each a disclosure
 * whose code panel is rendered only when opened.
 */
export function PageSource() {
  const path = usePathname();
  const headingId = useId();
  const [source, setSource] = useState<Source | null | "loading">("loading");

  useEffect(() => {
    let live = true;
    setSource("loading");
    void loadPageSource(path).then((s) => live && setSource(s));
    return () => {
      live = false;
    };
  }, [path]);

  const withheldOnly = pageSourceId(path) === null;
  const files = source && source !== "loading" ? source.files : [];
  const lines = files.reduce((n, f) => n + f.lines, 0);
  const groups = files.reduce<Partial<Record<PageSourceGroup, PageSourceFile[]>>>((g, f) => {
    (g[f.group] ??= []).push(f);
    return g;
  }, {});

  return (
    <section aria-labelledby={headingId} className="col-full lg:col-span-8" data-page-source="">
      <h2 id={headingId} className="text-subtitle text-text">
        Page source
      </h2>
      {withheldOnly ? (
        <p className="mt-2 text-small text-text-secondary">Withheld: this page is part of the CV challenge, and its code holds the answers.</p>
      ) : source === "loading" ? (
        <p className="mt-2 text-small text-text-muted">Loading the page source…</p>
      ) : !source ? (
        <p className="mt-2 text-small text-text-secondary">The page source couldn&apos;t be loaded.</p>
      ) : (
        <>
          <p className="mt-2 text-small text-text-secondary">
            Every file this page is built from, read from the real source at build time:{" "}
            <span className="tabular-nums">
              {files.length} files · {lines.toLocaleString("en")} lines
            </span>
            .
          </p>
          {(Object.keys(groups) as PageSourceGroup[]).map((g) => (
            <div key={g} className="mt-4">
              <h3 className="text-label text-text">{g}</h3>
              <ul className="mt-2 border-t border-border">
                {groups[g]!.map((f) => (
                  <SourceFile key={f.path} file={f} />
                ))}
              </ul>
            </div>
          ))}
          {source.withheld.length ? (
            <div className="mt-4">
              <h3 className="text-label text-text">Withheld</h3>
              <p className="mt-1 text-small text-text-secondary">The CV challenge&apos;s engine holds the answers, so its files are listed but not shown:</p>
              <ul className="mt-2 space-y-1">
                {source.withheld.map((p) => (
                  <li key={p} className="font-mono text-mono-annotation text-text-muted">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function SourceFile({ file }: { file: PageSourceFile }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-border">
      <details onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-2 font-mono text-mono-annotation text-text-secondary hover:text-text">
          <span className="min-w-0 break-all text-design">{file.path}</span>
          <span className="shrink-0 tabular-nums text-text-muted">{file.lines} lines</span>
        </summary>
        {open ? <CodePanel className="mb-3" title={file.path} code={file.code} totalLines={file.lines} /> : null}
      </details>
    </li>
  );
}
