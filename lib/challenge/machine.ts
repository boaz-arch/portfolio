import type { ReactNode } from "react";

/**
 * The challenge engine interface (DESIGN.md: The vault → Challenge engine).
 * The terminal's challenge mode and the mission tracker only talk to a
 * Machine, so the Linux OS simulator project can replace the simulated
 * machine (lib/challenge/sim.tsx) by changing one import, without touching
 * the challenge UI.
 *
 * Rules for every implementation: output is React text nodes only (no eval,
 * new Function or innerHTML), no network, state in memory.
 */
export type Entry = { name: string; kind: "file" | "dir"; mode: string; owner: string };
export type Err = { error: string };
export type SudoRule = { runAs: string; noPassword: boolean; command: string };
/** Advances the mission tracker: the player has reached stage `reach` (7 = done). */
export type StageEvent = { reach: number };

export type Io = {
  print(node: ReactNode): void;
  /** Ask for a secret with a labeled password input (e.g. "SSH passphrase"). */
  askSecret(label: string): Promise<string>;
};

/** code 127 = not a challenge command: the terminal then tries the site commands. */
export type Result = { code: number; event?: StageEvent };

export interface Machine {
  user(): string;
  host(): string;
  cwd(): string;
  prompt(): string;
  list(path?: string): Entry[] | Err;
  read(path: string): string | Err;
  stat(path: string): Entry | Err;
  chdir(path: string): void | Err;
  sudoRules(): SudoRule[];
  /** Names the terminal can Tab-complete in the current directory. */
  completions(): string[];
  exec(argv: string[], io: Io): Promise<Result>;
  /** Back to the start: first user, first host, home directory (Restart and End challenge). */
  reset(): void;
}

export const isErr = (x: unknown): x is Err => typeof x === "object" && x !== null && "error" in x;
