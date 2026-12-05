"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { FlowDiagram } from "@/components/ui/FlowDiagram";
import { OPS_PATH } from "@/lib/challenge/constants";
import { getProgress, reach } from "@/lib/challenge/progress";
import { CheckIcon, CrossIcon, ShieldIcon } from "@/components/icons";

type HeaderState = { status: "loading" } | { status: "error" } | { status: "ok"; headers: Record<string, string | null>; extra: Record<string, string | null> };

/**
 * System layer content. Header values are read live from this page's own
 * response (a HEAD request to the current URL), never typed by hand.
 * Facts the browser cannot see say so instead of guessing.
 */
export function SystemInfo({ headingLevel = 3, animate = false }: { headingLevel?: 2 | 3; animate?: boolean }) {
  const [state, setState] = useState<HeaderState>({ status: "loading" });
  const [protocol, setProtocol] = useState<string | null>(null);
  const [local, setLocal] = useState(false);
  const H = `h${headingLevel}` as "h2" | "h3";

  useEffect(() => {
    setLocal(["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    setProtocol(nav?.nextHopProtocol || null);
    const ctrl = new AbortController();
    fetch(location.href, { method: "HEAD", cache: "no-store", signal: ctrl.signal })
      .then((res) => {
        const headers: Record<string, string | null> = {};
        for (const h of site.hosting.checkedHeaders) headers[h] = res.headers.get(h);
        const extra: Record<string, string | null> = {
          server: res.headers.get("server"),
          cache:
            res.headers.get("x-vercel-cache") ??
            res.headers.get("cf-cache-status") ??
            res.headers.get("x-cache") ??
            res.headers.get("x-nextjs-cache"),
          age: res.headers.get("age"),
          opsHint: res.headers.get("x-ops-hint"),
        };
        // Security challenge, stage 3: reading the ops page's headers here completes it.
        if (extra.opsHint && location.pathname === OPS_PATH) {
          const p = getProgress();
          if (p.started && p.stage === 3) reach(4);
        }
        setState({ status: "ok", headers, extra });
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setState({ status: "error" });
      });
    return () => ctrl.abort();
  }, []);

  const csp = state.status === "ok" ? state.headers["Content-Security-Policy"] : null;
  const unsafeInline = csp ? /script-src[^;]*'unsafe-inline'/.test(csp) : false;
  const notExposed = "Not exposed to the browser";

  return (
    <div className="space-y-8">
      {local ? (
        <p className="text-small text-text-secondary">
          Local preview. These are the real headers this server sends (set in next.config.ts). Browsers ignore HSTS over
          plain HTTP, and the CDN step applies only once the site is deployed.
        </p>
      ) : null}

      <FlowDiagram diagram={site.hosting.requestFlow} animate={animate} />

      <div>
        <H className="text-subtitle text-text">Response headers</H>
        {state.status === "loading" ? <p className="mt-2 text-small text-text-muted">Reading this page&apos;s headers…</p> : null}
        {state.status === "error" ? (
          <p className="mt-2 text-small text-text-secondary">The headers could not be read. Reload the page to try again.</p>
        ) : null}
        {state.status === "ok" ? (
          <dl className="mt-3 border-t border-border">
            {site.hosting.checkedHeaders.map((name) => {
              const v = state.headers[name];
              return (
                <div key={name} className="border-b border-border py-2">
                  <dt className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-mono text-mono-annotation text-text">
                      <ShieldIcon size={14} className="text-security" />
                      {name}
                    </span>
                    {v ? (
                      <span className="inline-flex items-center gap-1 text-small text-text-secondary">
                        <CheckIcon size={14} /> Present
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-small text-security">
                        <CrossIcon size={14} /> Missing
                      </span>
                    )}
                  </dt>
                  <dd className="mt-1 font-mono text-mono-annotation break-all text-text-secondary">{v ?? "Not sent"}</dd>
                </div>
              );
            })}
          </dl>
        ) : null}
        {state.status === "ok" && state.extra.opsHint ? (
          <div className="mt-4 border-b border-border pb-2">
            <p className="font-mono text-mono-annotation text-text">X-Ops-Hint</p>
            <p className="mt-1 font-mono text-mono-annotation break-all text-text-secondary">{state.extra.opsHint}</p>
            <p className="mt-1 text-small text-text-muted">A custom header on this page only. It looks encoded.</p>
          </div>
        ) : null}
        {unsafeInline ? (
          <div className="mt-4 rounded-sm border border-security bg-security-tint p-4">
            <p className="flex items-center gap-2 text-label text-security">
              <ShieldIcon size={14} />
              Security note
            </p>
            <p className="mt-1 text-small text-text">
              script-src allows &apos;unsafe-inline&apos;. Pages are prerendered as static files, so per-request nonces
              are not available, and Next.js and the no-flash theme script use inline scripts. A nonce-based policy would
              need every page rendered on request.
            </p>
          </div>
        ) : null}
      </div>

      <div>
        <H className="text-subtitle text-text">Connection</H>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-small">
          <dt className="text-text-muted">Protocol</dt>
          <dd className="font-mono text-mono-annotation text-text">{protocol ?? notExposed}</dd>
          <dt className="text-text-muted">Transport</dt>
          <dd className="text-text">{typeof location !== "undefined" && location.protocol === "https:" ? "HTTPS (TLS)" : "HTTP (local preview, no TLS)"}</dd>
          <dt className="text-text-muted">TLS version</dt>
          <dd className="text-text">{notExposed}</dd>
          <dt className="text-text-muted">CDN cache</dt>
          <dd className="text-text">{state.status === "ok" && state.extra.cache ? state.extra.cache : notExposed}</dd>
          <dt className="text-text-muted">Server</dt>
          <dd className="text-text">{state.status === "ok" && state.extra.server ? state.extra.server : notExposed}</dd>
        </dl>
      </div>
    </div>
  );
}
