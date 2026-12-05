"use client";

import { useSyncExternalStore } from "react";
import { STAGES } from "@/lib/challenge/stages";

/**
 * Challenge progress (DESIGN.md: Mission tracker). sessionStorage only, no
 * tracking. stage is the current stage 1–6; 7 means done. Reaching a later
 * stage marks the earlier ones done (the player found a shortcut).
 */
export type Progress = {
  started: boolean;
  stage: number;
  /** Hints revealed per stage (0–3). */
  hints: Record<number, number>;
  timerOn: boolean;
  startedAt: number | null;
  endedAt: number | null;
  skipped: boolean;
  /** Last update, for the tracker's polite live region. */
  message: string;
};

const KEY = "ctf-progress";
const EMPTY: Progress = { started: false, stage: 1, hints: {}, timerOn: false, startedAt: null, endedAt: null, skipped: false, message: "" };
const listeners = new Set<() => void>();
let cache: Progress | null = null;

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = sessionStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Progress) {
  cache = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: progress lasts this page view */
  }
  for (const fn of listeners) fn();
}

export const getProgress = read;

export function useProgress() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => EMPTY,
  );
}

const nameOf = (n: number) => STAGES[n - 1]?.name ?? "";

/** Start (or resume) the engagement. */
export function start() {
  const p = read();
  if (p.started) return;
  write({ ...p, started: true, startedAt: p.timerOn ? Date.now() : p.startedAt, message: `Engagement started. Stage 1: ${nameOf(1)}.` });
}

/** Move the current stage forward to n (never back). n = 7 completes the challenge. */
export function reach(n: number) {
  const p = read();
  const base = p.started ? p : { ...p, started: true };
  if (n <= base.stage) {
    if (base !== p) write(base);
    return;
  }
  const done = base.stage;
  const message =
    n >= 7
      ? "All stages done. Access granted."
      : n === done + 1
        ? `Stage ${done} done. Stage ${n} unlocked: ${nameOf(n)}.`
        : `Stages ${done} to ${n - 1} done. Stage ${n} unlocked: ${nameOf(n)}.`;
  write({ ...base, stage: Math.min(n, 7), endedAt: n >= 7 ? Date.now() : base.endedAt, message });
}

/** Reveal the next hint for the current stage; returns it, or null when all three are shown. */
export function revealHint(): string | null {
  const p = read();
  if (p.stage > 6) return null;
  const shown = p.hints[p.stage] ?? 0;
  if (shown >= 3) return null;
  const hint = STAGES[p.stage - 1].hints[shown];
  write({ ...p, started: true, hints: { ...p.hints, [p.stage]: shown + 1 }, message: `Hint ${shown + 1} of 3 shown.` });
  return hint;
}

export function hintsUsed(p: Progress) {
  return Object.values(p.hints).reduce((a, b) => a + b, 0);
}

/** The opt-in timer. Turning it on starts counting from now (if not already running). */
export function setTimer(on: boolean) {
  const p = read();
  write({ ...p, timerOn: on, startedAt: on ? (p.startedAt ?? Date.now()) : p.startedAt, message: on ? "Timer on" : "Timer off" });
}

/** `skip`: go straight to the CV. */
export function skip() {
  const p = read();
  write({ ...p, started: true, stage: 7, skipped: true, endedAt: Date.now(), message: "Challenge skipped. The CV is yours." });
}

export function reset() {
  write({ ...EMPTY });
}

/** Restart: stage 1 again, hints cleared, the timer from 0 if it was on. */
export function restartProgress() {
  const p = read();
  write({ ...EMPTY, started: true, timerOn: p.timerOn, startedAt: p.timerOn ? Date.now() : null, message: `Engagement restarted. Stage 1: ${nameOf(1)}.` });
}

/** End: progress cleared (the tracker hides); the message is still announced. */
export function endProgress() {
  write({ ...EMPTY, message: "Engagement ended. Progress cleared." });
}

export function formatElapsed(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
