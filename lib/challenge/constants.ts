/**
 * Challenge constants (BRIEF.md: Break in to get my CV). Game strings, not
 * secrets: everything here ships in the client bundle by design. Kept free
 * of path aliases so next.config.ts can import it for the X-Ops-Hint header.
 */
export const OPS_PATH = "/ops-7f3a";
/** What X-Ops-Hint decodes to. */
export const OPS_HINT_PLAIN = "user=boaz; passphrase=the ops codename in notes.txt";
/** base64 of OPS_HINT_PLAIN, sent as the X-Ops-Hint response header on OPS_PATH only. */
export const OPS_HINT = "dXNlcj1ib2F6OyBwYXNzcGhyYXNlPXRoZSBvcHMgY29kZW5hbWUgaW4gbm90ZXMudHh0";
/** The game passphrase (found in notes.txt on the target). */
export const PASSPHRASE = "lantern-42";
/** The HTML comment hidden in /security (stage 1). */
export const RECON_COMMENT = " TODO(ops): the old ops console moved. It isn't linked anywhere, but the crawlers are told to stay out of it. See /robots.txt ";
