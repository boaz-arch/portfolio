import { z } from "zod";

/**
 * The contact form's rules (DESIGN.md: The handshake → /api/contact). One
 * schema, used by the form's step checks and by the server, so the limits
 * and the messages always match. Messages say how to fix the problem and
 * never repeat what was typed.
 */

export const TOPICS = ["job", "freelance", "collaboration", "hi"] as const;
export type Topic = (typeof TOPICS)[number];
export const TOPIC_LABELS: Record<Topic, string> = {
  job: "Job opportunity",
  freelance: "Freelance project",
  collaboration: "Collaboration",
  hi: "Just saying hi",
};

export const LIMITS = { name: 100, email: 254, messageMin: 20, messageMax: 5000 } as const;

/** The honeypot's field name: people never see it; a filled one is answered as sent and discarded. */
export const HONEYPOT = "website";

const name = z
  .string({ error: "Enter your name." })
  .trim()
  .min(1, { error: "Enter your name." })
  .max(LIMITS.name, { error: `Shorten your name to ${LIMITS.name} characters or fewer.` });

const email = z
  .string({ error: "Enter an email address like name@example.com." })
  .trim()
  .max(LIMITS.email, { error: `Use an email address of ${LIMITS.email} characters or fewer.` })
  .pipe(z.email({ error: "Enter an email address like name@example.com." }));

const topic = z.enum(TOPICS, { error: "Choose what this is about." });

const message = z
  .string({ error: `Write your message (at least ${LIMITS.messageMin} characters).` })
  .trim()
  .min(LIMITS.messageMin, { error: `Write at least ${LIMITS.messageMin} characters, so I know how to help.` })
  .max(LIMITS.messageMax, { error: `Shorten your message to ${LIMITS.messageMax} characters or fewer.` });

export const contactSchema = z.object({ name, email, topic, message });
export type ContactInput = z.infer<typeof contactSchema>;
export type Field = keyof ContactInput;

/** The form's three steps and the fields each checks (Next validates the current step only). */
export const STEPS: { id: string; protocol: string; title: string; fields: Field[] }[] = [
  { id: "hello", protocol: "ClientHello", title: "Who are you", fields: ["name", "email"] },
  { id: "negotiate", protocol: "Negotiate", title: "What's this about", fields: ["topic"] },
  { id: "key", protocol: "Key exchange", title: "Your message", fields: ["message"] },
];

/** Field → message for the fields given (all when omitted); empty when valid. */
export function fieldErrors(values: Record<string, unknown>, only?: Field[]): Partial<Record<Field, string>> {
  const r = contactSchema.safeParse(values);
  const out: Partial<Record<Field, string>> = {};
  if (r.success) return out;
  for (const issue of r.error.issues) {
    const f = issue.path[0] as Field;
    if ((!only || only.includes(f)) && !out[f]) out[f] = issue.message;
  }
  return out;
}
