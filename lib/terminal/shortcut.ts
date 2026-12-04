"use client";

import { useSyncExternalStore } from "react";

/**
 * The terminal's backquote shortcut, on by default (WCAG 2.1.4: a
 * single-key shortcut can be turned off). Saved in localStorage (the
 * accepted exception). One store, so every toggle shows the same state.
 */
export const SHORTCUT_KEY = "terminal-shortcut";
const listeners = new Set<() => void>();

export function shortcutEnabled() {
  try {
    return localStorage.getItem(SHORTCUT_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setShortcutEnabled(on: boolean) {
  try {
    localStorage.setItem(SHORTCUT_KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable */
  }
  for (const fn of listeners) fn();
}

export function useShortcutEnabled() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    shortcutEnabled,
    () => true,
  );
}
