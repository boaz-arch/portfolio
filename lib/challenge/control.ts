"use client";

import { endProgress, restartProgress } from "@/lib/challenge/progress";
import { getMachine } from "@/lib/challenge/sim";

/**
 * Restart and End challenge (DESIGN.md: The vault → Mission tracker →
 * Challenge controls). Both reset the machine; the terminal hears about it
 * through a `challenge:change` event and updates its mode and output.
 */
export type ChallengeChange = "restart" | "end";

function announce(kind: ChallengeChange) {
  window.dispatchEvent(new CustomEvent<ChallengeChange>("challenge:change", { detail: kind }));
}

export function restartChallenge() {
  getMachine().reset();
  restartProgress();
  announce("restart");
}

export function endChallenge() {
  getMachine().reset();
  endProgress();
  announce("end");
}
