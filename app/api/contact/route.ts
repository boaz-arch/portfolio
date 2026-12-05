import { Resend } from "resend";
import { contactSchema, HONEYPOT, TOPIC_LABELS, type Field } from "@/lib/contact/schema";

/**
 * POST /api/contact (BRIEF.md: Contact → Sending; DESIGN.md: The handshake).
 * The site's only server code. Order: parse → honeypot → rate limit → zod →
 * configuration → send, after a same-origin check. JSON in, JSON out for the enhanced form; a form post
 * (no JavaScript) gets a 303 to /contact/sent or /contact/error. Answers are
 * generic and never echo input; logs record outcome and status only.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// Best effort: per server instance, reset on restart. A shared store (e.g. Upstash) is the upgrade if abuse appears.
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_PER_WINDOW;
}

function sameHost(origin: string, url: string) {
  try {
    return new URL(origin).host === new URL(url).host;
  } catch {
    return false; // "null" and other opaque origins
  }
}

function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "unknown";
}

type Outcome =
  | { ok: true }
  | { error: "invalid"; fields: { field: Field; message: string }[] }
  | { error: "rate_limited" | "not_configured" | "failed" | "bad_request" };

const STATUS: Record<string, number> = { invalid: 422, rate_limited: 429, not_configured: 503, failed: 502, bad_request: 400 };

function answer(req: Request, form: boolean, outcome: Outcome) {
  const status = "ok" in outcome ? 200 : STATUS[outcome.error];
  console.info(`[contact] ${"ok" in outcome ? "sent" : outcome.error} ${status}`);
  if (form) return Response.redirect(new URL("ok" in outcome ? "/contact/sent" : "/contact/error", req.url), 303);
  return Response.json(outcome, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  const form = !type.includes("application/json");
  // Only this site's own form may post here (browsers send Origin on POST).
  const origin = req.headers.get("origin");
  if (origin && !sameHost(origin, req.url)) return answer(req, form, { error: "bad_request" });
  let raw: Record<string, unknown>;
  try {
    raw = form ? Object.fromEntries((await req.formData()).entries()) : await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error();
  } catch {
    return answer(req, form, { error: "bad_request" });
  }

  // A filled honeypot is a bot: answer as if sent, keep nothing.
  if (typeof raw[HONEYPOT] === "string" && raw[HONEYPOT].length > 0) return answer(req, form, { ok: true });

  if (limited(clientIp(req))) return answer(req, form, { error: "rate_limited" });

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const seen = new Set<string>();
    const fields = parsed.error.issues
      .map((i) => ({ field: i.path[0] as Field, message: i.message }))
      .filter((f) => !seen.has(f.field) && seen.add(f.field));
    return answer(req, form, { error: "invalid", fields });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return answer(req, form, { error: "not_configured" });

  const { name, email, topic, message } = parsed.data;
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio contact <onboarding@resend.dev>",
      to,
      replyTo: email,
      subject: `Portfolio: ${TOPIC_LABELS[topic]}`,
      // Plain text only: nothing the visitor typed is ever rendered as HTML.
      text: `${TOPIC_LABELS[topic]}\nFrom: ${name} <${email}>\n\n${message}\n`,
    });
    if (error) return answer(req, form, { error: "failed" });
  } catch {
    return answer(req, form, { error: "failed" });
  }
  return answer(req, form, { ok: true });
}
