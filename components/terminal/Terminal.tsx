"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { CrossIcon } from "@/components/icons";
import { useInspect } from "@/components/providers/InspectProvider";
import { applyTheme } from "@/components/theme/ThemeToggle";
import { ShortcutToggle } from "@/components/layout/FooterTools";
import { COMMANDS, complete, parse, suggest, type Ctx } from "@/lib/terminal/commands";
import { shortcutEnabled } from "@/lib/terminal/shortcut";
import { go } from "@/lib/nav/travel";
import { clean } from "@/lib/routes";

/**
 * The site terminal (DESIGN.md: Components → Terminal). One per site, in the
 * root layout. Opens on the "Open terminal" buttons (a `terminal:open`
 * event) and on the backquote key when the shortcut is on. Commands that
 * navigate close it, travel, and reopen it on the new page.
 */

type Entry = { id: number; cmd: string | null; out: ReactNode };

const HISTORY_KEY = "terminal-history";
const GREETED_KEY = "terminal-greeted";
const PROMPT = "boaz@portfolio:~$";

/** One-shot: the page a terminal command navigated to. Consumed on arrival; never stored. */
let reopenAt: string | null = null;

function loadHistory(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function isTyping(el: Element | null) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el as HTMLElement).isContentEditable;
}

export function Terminal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const skipFocusReturn = useRef(false);
  const nextId = useRef(0);
  const histPos = useRef<number | null>(null);
  const draft = useRef("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const titleId = useId();
  const inputId = useId();
  const router = useRouter();
  const pathname = usePathname();
  const inspect = useInspect();

  const print = useCallback((cmd: string | null, out: ReactNode) => {
    setEntries((e) => [...e, { id: nextId.current++, cmd, out }]);
  }, []);

  const open = useCallback(
    (from: HTMLElement | null) => {
      const d = dialog.current;
      if (!d || d.open) return;
      trigger.current = from;
      try {
        if (!sessionStorage.getItem(GREETED_KEY)) {
          sessionStorage.setItem(GREETED_KEY, "1");
          print(null, <p className="text-text-secondary">Type &apos;help&apos; to see commands, or &apos;ctf&apos; to try breaking in.</p>);
        }
      } catch {
        /* storage unavailable: greet every time */
      }
      setHistory(loadHistory());
      d.showModal();
      input.current?.focus();
    },
    [print],
  );

  const close = useCallback(() => dialog.current?.close(), []);

  // Openers: the buttons dispatch terminal:open; the backquote key (by physical key).
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<{ trigger?: HTMLElement }>).detail?.trigger ?? null);
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Backquote" || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      if (dialog.current?.open || isTyping(document.activeElement) || !shortcutEnabled()) return;
      e.preventDefault();
      open(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    };
    window.addEventListener("terminal:open", onOpen);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("terminal:open", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Arrival after a terminal-started navigation: reopen and say where we are.
  useEffect(() => {
    if (!reopenAt || clean(reopenAt) !== clean(pathname)) return;
    reopenAt = null;
    trigger.current = null;
    print(null, <p className="text-text-secondary">Now at {pathname}</p>);
    // Let the page commit (and the travel fade finish) before taking focus.
    const t = setTimeout(() => {
      const d = dialog.current;
      if (d && !d.open) d.showModal();
      input.current?.focus();
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, print]);

  // Keep the newest output in view.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  function onClosed() {
    if (skipFocusReturn.current) {
      skipFocusReturn.current = false;
      return;
    }
    const t = trigger.current;
    if (t && t.isConnected) t.focus();
    else document.querySelector<HTMLElement>("main h1")?.focus?.();
  }

  const navigate = (href: string) => {
    reopenAt = href;
    skipFocusReturn.current = true;
    close();
    void go(router, href);
  };

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className="underline underline-offset-2 hover:text-text-secondary"
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href);
      }}
    >
      {label}
    </Link>
  );

  const external = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-text-secondary">
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );

  const ctx: Ctx = {
    pathname,
    navigate,
    close,
    theme: applyTheme,
    inspect: (a) => {
      const { layers, toggle, allOff } = inspect;
      if (a === "off") {
        allOff();
        return "Inspect off";
      }
      if (a === "on") {
        if (!layers.ui) toggle("ui");
        return "UI layer on";
      }
      toggle(a);
      return `${a === "ui" ? "UI" : a[0].toUpperCase() + a.slice(1)} layer ${layers[a] ? "off" : "on"}`;
    },
    copy: async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
    history,
    clear: () => setEntries([]),
    link,
    external,
  };

  async function run(raw: string) {
    const line = raw.trim();
    histPos.current = null;
    if (!line) {
      print("", null);
      return;
    }
    const next = [...history.filter((h) => h !== line), line].slice(-50);
    setHistory(next);
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    const [name, ...args] = parse(line);
    const cmd = COMMANDS[name.toLowerCase()];
    if (!cmd) {
      const s = suggest(name.toLowerCase());
      print(
        line,
        <p>
          command not found: {name}. {s ? <>Did you mean &apos;{s}&apos;? </> : null}Try &apos;help&apos;.
        </p>,
      );
      return;
    }
    if (name.toLowerCase() === "clear") {
      setEntries([]);
      return;
    }
    const out = await cmd.run(args, { ...ctx, history: next });
    if (name.toLowerCase() !== "exit") print(line, out);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      if (histPos.current === null) {
        if (e.key === "ArrowDown") return;
        draft.current = value;
        histPos.current = history.length;
      }
      const pos = Math.max(0, Math.min(history.length, histPos.current + (e.key === "ArrowUp" ? -1 : 1)));
      histPos.current = pos === history.length ? null : pos;
      setValue(pos === history.length ? draft.current : history[pos]);
    } else if (e.key === "Tab" && value.trim()) {
      const options = complete(value.replace(/^\s+/, ""));
      if (!options.length) return;
      e.preventDefault();
      if (options.length === 1) setValue(options[0] + " ");
      else {
        // Complete the shared prefix, and list the choices.
        let prefix = options[0];
        for (const o of options) while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
        if (prefix.length > value.length) setValue(prefix);
        else print(value, <p className="text-text-secondary">{options.map((o) => o.split(" ").pop()).join("  ")}</p>);
      }
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClosed}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="terminal-dialog rounded-md border border-border-strong bg-surface-1 p-0 text-text shadow-overlay"
    >
      <div className="flex max-h-[70svh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border py-1 pr-1 pl-4">
          <div className="flex min-w-0 items-baseline gap-3">
            <h2 id={titleId} className="text-label">
              Site terminal
            </h2>
            <span className="truncate text-small text-text-muted">Site</span>
          </div>
          <div className="flex items-center">
            <ShortcutToggle className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-small text-text-secondary hover:bg-surface-2 hover:text-text" />
            <button
              type="button"
              onClick={close}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-text-secondary hover:bg-surface-2 hover:text-text"
            >
              <CrossIcon size={16} />
              <span className="sr-only">Close</span>
            </button>
          </div>
        </div>

        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="min-h-24 flex-1 space-y-3 overflow-y-auto px-4 pt-3 font-mono text-mono-terminal"
        >
          {entries.map((en) => (
            <div key={en.id}>
              {en.cmd !== null ? (
                <p>
                  <span className="text-accent" aria-hidden="true">
                    {PROMPT}{" "}
                  </span>
                  <span className="sr-only">Command: </span>
                  {en.cmd}
                </p>
              ) : null}
              {en.out}
            </div>
          ))}
        </div>

        <form
          className="flex items-center gap-2 px-4 pt-2 pb-3 font-mono text-mono-terminal"
          onSubmit={(e) => {
            e.preventDefault();
            const v = value;
            setValue("");
            void run(v);
          }}
        >
          <span className="shrink-0 text-accent" aria-hidden="true">
            {PROMPT}
          </span>
          <label htmlFor={inputId} className="sr-only">
            Terminal command
          </label>
          <input
            ref={input}
            id={inputId}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-text outline-none"
          />
        </form>
      </div>
    </dialog>
  );
}
