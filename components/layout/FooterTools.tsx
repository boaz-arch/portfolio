"use client";

import { TerminalIcon } from "@/components/icons";
import { setShortcutEnabled, useShortcutEnabled } from "@/lib/terminal/shortcut";

export { SHORTCUT_KEY, shortcutEnabled } from "@/lib/terminal/shortcut";

/** "Open terminal" and the shortcut toggle, used in Home's tools. Both need JavaScript. */
export function FooterTools() {
  return (
    <div className="js-only flex flex-wrap items-center gap-x-4 gap-y-1">
      <button
        type="button"
        onClick={(e) => window.dispatchEvent(new CustomEvent("terminal:open", { detail: { trigger: e.currentTarget } }))}
        className={toolButton}
      >
        <TerminalIcon size={14} />
        Open terminal
        <kbd className="ml-1 inline-flex min-w-5 items-center justify-center rounded-xs border border-border-strong bg-surface-2 px-1 font-sans text-small text-text-secondary">
          `
        </kbd>
      </button>
      <ShortcutToggle />
    </div>
  );
}

export const toolButton =
  "inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-small text-text-secondary transition-colors duration-(--dur-fast) ease-out hover:bg-surface-1 hover:text-text";

/** The shortcut toggle: name "Keyboard shortcut for terminal", visible "Shortcut: on/off". */
export function ShortcutToggle({ className = toolButton }: { className?: string }) {
  const on = useShortcutEnabled();
  return (
    <button type="button" aria-pressed={on} onClick={() => setShortcutEnabled(!on)} className={className}>
      <span aria-hidden="true" className={`inline-block size-2 border border-current ${on ? "bg-current" : ""}`} />
      <span className="sr-only">Keyboard shortcut for terminal</span>
      <span aria-hidden="true">Shortcut: {on ? "on" : "off"}</span>
    </button>
  );
}
