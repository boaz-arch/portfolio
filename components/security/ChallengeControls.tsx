"use client";

import { useEffect, useRef, useState } from "react";
import { endChallenge, restartChallenge } from "@/lib/challenge/control";

const ASK = {
  restart: { question: "Restart from stage 1? Hints and timer start over.", confirm: "Restart" },
  end: { question: "End the engagement? Your progress is cleared.", confirm: "End challenge" },
} as const;

const tertiary =
  "inline-flex min-h-11 items-center rounded-sm px-2 text-small text-text-secondary underline-offset-4 hover:text-text hover:underline";

/** Where focus goes after End: "Start engagement" on /security, else the page h1. */
function focusAfterEnd() {
  requestAnimationFrame(() => {
    const start = document.getElementById("start-engagement");
    if (start) return start.focus();
    const h1 = document.querySelector<HTMLElement>("main h1");
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      return h1.focus();
    }
    document.getElementById("main")?.focus();
  });
}

/**
 * Challenge controls (DESIGN.md: Mission tracker → Challenge controls):
 * Restart and End challenge, each confirmed inline in place of the buttons.
 */
export function ChallengeControls({ className = "" }: { className?: string }) {
  const [asking, setAsking] = useState<keyof typeof ASK | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<keyof typeof ASK | null>(null);

  useEffect(() => {
    if (asking) confirmRef.current?.focus();
    else if (returnTo.current) {
      (returnTo.current === "restart" ? restartRef : endRef).current?.focus();
      returnTo.current = null;
    }
  }, [asking]);

  const cancel = () => {
    returnTo.current = asking;
    setAsking(null);
  };

  if (asking) {
    const a = ASK[asking];
    return (
      <div
        role="group"
        aria-label={a.question}
        className={className}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            cancel();
          }
        }}
      >
        <p className="text-small text-text">{a.question}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <button
            ref={confirmRef}
            type="button"
            className="inline-flex min-h-11 items-center rounded-sm border border-border-strong px-3 text-label text-text hover:bg-surface-2"
            onClick={() => {
              if (asking === "restart") {
                restartChallenge();
                returnTo.current = "restart";
              } else {
                endChallenge();
                focusAfterEnd();
              }
              setAsking(null);
            }}
          >
            {a.confirm}
          </button>
          <button type="button" className={tertiary} onClick={cancel}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`}>
      <button ref={restartRef} type="button" className={tertiary} onClick={() => setAsking("restart")}>
        Restart
      </button>
      <button ref={endRef} type="button" className={tertiary} onClick={() => setAsking("end")}>
        End challenge
      </button>
    </div>
  );
}
