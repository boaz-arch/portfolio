"use client";

import { useSyncExternalStore } from "react";

/**
 * "Pause globe" (WCAG 2.2.2): the idle globe turn on Home runs longer than
 * 5 seconds, so it has a visible pause control. Kept for the tab session.
 */
const KEY = "globe-paused";
const listeners = new Set<() => void>();

function read() {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
let paused: boolean | null = null;

export function setGlobePaused(next: boolean) {
  paused = next;
  try {
    sessionStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* storage unavailable: this page view only */
  }
  for (const fn of listeners) fn();
}

export function useGlobePaused() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => (paused ??= read()),
    () => false,
  );
}
