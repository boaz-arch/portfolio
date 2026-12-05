"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { site } from "@/content/site";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { fieldErrors, HONEYPOT, LIMITS, STEPS, TOPIC_LABELS, TOPICS, type Field } from "@/lib/contact/schema";

/**
 * The handshake (DESIGN.md: The handshake → contact form). One real form
 * posting to /api/contact. With JavaScript it runs as three steps (each
 * checked before moving on, nothing lost going back) and sends as JSON;
 * without it, the three fieldsets are one plain form and the server
 * redirects to /contact/sent or /contact/error.
 */

type Values = Record<Field | typeof HONEYPOT, string>;
type Result = null | "sent" | "not_configured" | "rate_limited" | "failed";

const EMPTY: Values = { name: "", email: "", topic: "", message: "", [HONEYPOT]: "" };
const COUNT_FROM = LIMITS.messageMax - 500;

export function HandshakeForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [enhanced, setEnhanced] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const ids = { name: useId(), email: useId(), topic: useId(), message: useId(), honeypot: useId(), count: useId() };

  // With JavaScript the form checks itself (messages that say how to fix it), so the browser's bubbles are off.
  useEffect(() => setEnhanced(true), []);
  useEffect(() => {
    if (result === "sent") doneRef.current?.focus();
  }, [result]);

  const set = (f: keyof Values, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    if (errors[f as Field]) setErrors((e) => ({ ...e, [f]: undefined }));
  };

  function focusField(f: Field) {
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>(f === "topic" ? `input[name="topic"]` : `[name="${f}"]`);
      el?.focus();
    });
  }

  function check(fields: Field[]) {
    const e = fieldErrors(values, fields);
    setErrors(e);
    const first = fields.find((f) => e[f]);
    if (first) focusField(first);
    return !first;
  }

  function next() {
    if (!check(STEPS[step].fields)) return;
    const n = step + 1;
    setStep(n);
    focusField(STEPS[n].fields[0]);
  }

  function back() {
    const n = step - 1;
    setStep(n);
    focusField(STEPS[n].fields[0]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const all = fieldErrors(values);
    const firstStep = STEPS.findIndex((s) => s.fields.some((f) => all[f]));
    if (firstStep >= 0) {
      setErrors(all);
      setStep(firstStep);
      focusField(STEPS[firstStep].fields.find((f) => all[f])!);
      return;
    }
    setSending(true);
    setResult(null);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: { field: Field; message: string }[] };
      if (body.ok) setResult("sent");
      else if (body.error === "invalid" && body.fields?.length) {
        const fe = Object.fromEntries(body.fields.map((f) => [f.field, f.message])) as Partial<Record<Field, string>>;
        setErrors(fe);
        const s = STEPS.findIndex((st) => st.fields.some((f) => fe[f]));
        setStep(Math.max(0, s));
        focusField(body.fields[0].field);
      } else setResult(body.error === "not_configured" || body.error === "rate_limited" ? body.error : "failed");
    } catch {
      setResult("failed");
    } finally {
      setSending(false);
    }
  }

  if (result === "sent") return <Established headingRef={doneRef} />;

  const email = site.contact.email;
  const mail = (
    <a href={`mailto:${email}`} className="underline underline-offset-4">
      {email}
    </a>
  );

  return (
    <section aria-labelledby="handshake-title" data-inspect="HandshakeForm" data-source="components/contact/HandshakeForm.tsx">
      <h2 id="handshake-title" className="text-title text-text">
        Send a message
      </h2>

      <ol aria-label="Form steps" className="js-only mt-4 grid gap-2 sm:grid-cols-3">
        {STEPS.map((s, i) => {
          const current = i === step;
          const done = i < step;
          return (
            <li key={s.id} aria-current={current ? "step" : undefined} className={`border-t-2 pt-2 ${current ? "border-accent" : done ? "border-text-secondary" : "border-border"}`}>
              <p className="flex items-center gap-2 text-label text-text">
                {done ? (
                  <CheckIcon size={14} />
                ) : (
                  <span aria-hidden="true" className={`inline-block size-2 border border-current ${current ? "bg-accent text-accent" : ""}`} />
                )}
                <span className="tabular-nums">{i + 1}</span> {s.title}
                {done ? <span className="sr-only"> (completed)</span> : null}
              </p>
              <p className="mt-0.5 font-mono text-mono-annotation text-text-muted">{s.protocol}</p>
            </li>
          );
        })}
      </ol>

      <form ref={formRef} method="post" action="/api/contact" noValidate={enhanced} onSubmit={submit} className="mt-6">
        <fieldset className="handshake-step" data-current={step === 0 ? "" : undefined}>
          <legend className="text-subtitle text-text">
            <span className="nojs-only">1. </span>Who are you
          </legend>
          <TextField id={ids.name} name="name" label="Name" autoComplete="name" maxLength={LIMITS.name} value={values.name} onChange={(v) => set("name", v)} error={errors.name} />
          <TextField id={ids.email} name="email" label="Email" type="email" autoComplete="email" maxLength={LIMITS.email} value={values.email} onChange={(v) => set("email", v)} error={errors.email} />
        </fieldset>

        <fieldset className="handshake-step mt-8" data-current={step === 1 ? "" : undefined} aria-describedby={errors.topic ? `${ids.topic}-err` : undefined}>
          <legend className="text-subtitle text-text">
            <span className="nojs-only">2. </span>What&apos;s this about
          </legend>
          <div className="mt-3 grid gap-2">
            {TOPICS.map((t) => {
              const checked = values.topic === t;
              return (
                <label
                  key={t}
                  className={`relative flex min-h-14 cursor-pointer items-center gap-3 rounded-sm px-4 text-body text-text has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-solid ${checked ? "border-2 border-accent bg-surface-2" : "border border-border-strong bg-surface-1 hover:bg-surface-2"}`}
                >
                  <input type="radio" name="topic" value={t} required checked={checked} onChange={() => set("topic", t)} aria-invalid={errors.topic ? true : undefined} className="sr-only" />
                  <span aria-hidden="true" className={`inline-block size-3 border border-current ${checked ? "bg-accent text-accent" : ""}`} />
                  {TOPIC_LABELS[t]}
                  {checked ? <span className="sr-only"> (selected)</span> : null}
                </label>
              );
            })}
          </div>
          <FieldError id={`${ids.topic}-err`} message={errors.topic} />
        </fieldset>

        <fieldset className="handshake-step mt-8" data-current={step === 2 ? "" : undefined}>
          <legend className="text-subtitle text-text">
            <span className="nojs-only">3. </span>Your message
          </legend>
          <div className="mt-3">
            <label htmlFor={ids.message} className="block text-label text-text">
              Message
            </label>
            <textarea
              id={ids.message}
              name="message"
              required
              minLength={LIMITS.messageMin}
              maxLength={LIMITS.messageMax}
              rows={7}
              value={values.message}
              onChange={(e) => set("message", e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={[errors.message ? `${ids.message}-err` : "", ids.count].filter(Boolean).join(" ")}
              className={inputClass(!!errors.message) + " min-h-40 py-3"}
            />
            <p id={ids.count} className="js-only mt-1 text-small text-text-muted tabular-nums">
              {values.message.length} of {LIMITS.messageMax} characters
            </p>
            <p aria-live="polite" className="sr-only">
              {values.message.length >= COUNT_FROM ? `${LIMITS.messageMax - values.message.length} characters left` : ""}
            </p>
            <FieldError id={`${ids.message}-err`} message={errors.message} />
          </div>
        </fieldset>

        {/* Honeypot: never shown to people; a filled one is answered as sent and discarded. */}
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label htmlFor={ids.honeypot}>Leave this field empty</label>
          <input id={ids.honeypot} name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" value={values[HONEYPOT]} onChange={(e) => set(HONEYPOT, e.target.value)} />
        </div>

        {result ? (
          <p role="alert" className="mt-6 flex gap-2 rounded-sm border border-border-strong bg-surface-1 p-4 text-body text-text">
            <AlertIcon size={18} className="mt-0.5 shrink-0" />
            <span>
              {result === "not_configured" ? (
                <>The contact form isn&apos;t connected yet. Email me at {mail}.</>
              ) : result === "rate_limited" ? (
                <>Too many messages from this connection. Try again in 10 minutes, or email me at {mail}.</>
              ) : (
                <>The message couldn&apos;t be sent. Try again, or email me at {mail}.</>
              )}
            </span>
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 ? (
            <button type="button" onClick={back} className="js-only inline-flex min-h-11 items-center rounded-sm border border-border-strong px-5 text-label text-text hover:bg-surface-1">
              Back
            </button>
          ) : null}
          {step < 2 ? (
            <button type="button" onClick={next} className="js-only inline-flex min-h-11 items-center rounded-sm bg-text px-5 text-label text-bg hover:opacity-90">
              Next: {STEPS[step + 1].protocol}
            </button>
          ) : null}
          <button
            type="submit"
            disabled={sending}
            className={`${step < 2 ? "nojs-only " : ""}inline-flex min-h-11 items-center rounded-sm bg-text px-5 text-label text-bg hover:opacity-90 disabled:opacity-60`}
          >
            {sending ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
    </section>
  );
}

const inputClass = (invalid: boolean) =>
  `mt-1 block w-full rounded-sm border bg-surface-1 px-3 text-base text-text ${invalid ? "border-border-strong outline-2 outline-border-strong" : "border-border-strong"}`;

function TextField(props: {
  id: string;
  name: Field;
  label: string;
  type?: string;
  autoComplete: string;
  maxLength: number;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const err = `${props.id}-err`;
  return (
    <div className="mt-3">
      <label htmlFor={props.id} className="block text-label text-text">
        {props.label}
      </label>
      <input
        id={props.id}
        name={props.name}
        type={props.type ?? "text"}
        required
        autoComplete={props.autoComplete}
        maxLength={props.maxLength}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={props.error ? err : undefined}
        className={inputClass(!!props.error) + " min-h-11"}
      />
      <FieldError id={err} message={props.error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }): ReactNode {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 flex items-start gap-1.5 text-small text-text">
      <AlertIcon size={14} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

/** Success: the handshake completes (three arrows drawn in order), then the message. Static under reduced motion. */
function Established({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const arrows = [
    { y: 26, from: 40, to: 200, label: "Hello" },
    { y: 58, from: 200, to: 40, label: "Agreed" },
    { y: 90, from: 40, to: 200, label: "Key exchanged" },
  ];
  return (
    <section role="status" aria-labelledby="established-title" className="rounded-md border border-border-strong bg-surface-1 p-6" data-inspect="HandshakeDone" data-source="components/contact/HandshakeForm.tsx">
      <svg viewBox="0 0 240 110" className="handshake-diagram w-full max-w-xs text-text" aria-hidden="true">
        <text x="20" y="12" className="fill-current font-mono text-[9px]">
          Client
        </text>
        <text x="200" y="12" className="fill-current font-mono text-[9px]">
          Server
        </text>
        <line x1="40" y1="16" x2="40" y2="104" stroke="var(--c-border-strong)" />
        <line x1="200" y1="16" x2="200" y2="104" stroke="var(--c-border-strong)" />
        {arrows.map((a, i) => {
          const dir = Math.sign(a.to - a.from);
          return (
            <g key={a.label} className="handshake-arrow" style={{ animationDelay: `${i * 150}ms` }}>
              <line x1={a.from} y1={a.y} x2={a.to - dir * 2} y2={a.y} stroke="currentColor" strokeWidth="1.5" pathLength={1} />
              <path d={`M${a.to - dir * 7} ${a.y - 4} L${a.to} ${a.y} L${a.to - dir * 7} ${a.y + 4}`} fill="none" stroke="currentColor" strokeWidth="1.5" />
              <text x="120" y={a.y - 4} textAnchor="middle" className="fill-current font-mono text-[8px]">
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>
      <h2 id="established-title" ref={headingRef} tabIndex={-1} className="mt-4 text-title text-text">
        Connection established
      </h2>
      <p className="mt-2 text-body text-text-secondary">Message received. I&apos;ll reply within 48 hours.</p>
    </section>
  );
}
