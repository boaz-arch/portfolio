"use client";

import { useEffect, useId, useState } from "react";
import { reach } from "@/lib/challenge/progress";

/**
 * The fake sign-in card on /ops-7f3a. No action, nothing submitted: the
 * button explains, in a polite message, that operators use SSH. Reaching
 * this page completes stages 1 and 2.
 */
export function OpsConsole() {
  const [msg, setMsg] = useState("");
  const id = useId();
  useEffect(() => reach(3), []);
  const field = "mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-bg px-3 text-body text-text";
  return (
    <form
      className="mt-8 rounded-md border border-border-strong bg-surface-1 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        setMsg("This console is offline. Operators connect over SSH.");
      }}
    >
      <label htmlFor={`${id}-u`} className="text-label text-text">
        Username
      </label>
      <input id={`${id}-u`} autoComplete="off" className={field} />
      <label htmlFor={`${id}-p`} className="mt-4 block text-label text-text">
        Passphrase
      </label>
      <input id={`${id}-p`} type="password" autoComplete="off" className={field} />
      <button type="submit" className="mt-6 inline-flex min-h-11 items-center rounded-sm bg-text px-5 text-label text-bg">
        Sign in
      </button>
      <p aria-live="polite" className="mt-4 text-small text-text-secondary">
        {msg}
      </p>
    </form>
  );
}
