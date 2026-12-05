import type { ReactNode } from "react";
import { site, disciplines, visibleProjects, statusText } from "@/content/site";
import { NAV, clean, sectionOf, stackDepth } from "@/lib/routes";
import { projectNumber } from "@/content/site";

/**
 * The site terminal's commands (DESIGN.md: Terminal → Site commands).
 * A pure allowlist: the first word is looked up in COMMANDS; nothing is
 * evaluated. Output is React nodes built from text; every link comes from
 * content/site.ts, never from what the visitor typed.
 */

export type Out = ReactNode;

export type Ctx = {
  pathname: string;
  /** Navigate with the site's transitions (travel when the place changes). The terminal reopens on arrival. */
  navigate: (href: string) => void;
  /** Close the terminal. */
  close: () => void;
  theme: (t: "dark" | "light") => void;
  inspect: (arg: "on" | "off" | "ui" | "code" | "system") => string;
  copy: (text: string) => Promise<boolean>;
  history: string[];
  clear: () => void;
  link: (href: string, label: string) => ReactNode;
  external: (href: string, label: string) => ReactNode;
  /** Enter the CV challenge's terminal mode (lib/challenge). */
  challenge: () => ReactNode;
};

type Command = {
  group: "Info" | "Navigate" | "Site" | "Fun";
  usage: string;
  help: string;
  run: (args: string[], ctx: Ctx) => Out | Promise<Out>;
};

const PAGES: Record<string, string> = {
  "~": "/",
  home: "/",
  work: "/work",
  security: "/security",
  systems: "/systems",
  about: "/about",
  hobbies: "/hobbies",
  contact: "/contact",
  accessibility: "/accessibility",
};

const LEVELS = ["internet", "edge", "network", "host", "containers", "os"];

const profile = (label: string) => site.contact.links.find((l) => l.label.toLowerCase().startsWith(label));

function decodeBase64(s: string) {
  try {
    const bin = atob(s.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

/** "cd .." from a path: case study → /work, Systems level → its parent, a section → Home. */
function parentOf(path: string) {
  const p = clean(path);
  if (p === "/") return "/";
  const depth = stackDepth(p);
  if (depth !== null && depth > 1) return `/systems/${LEVELS[depth - 2]}`;
  if (depth === 1) return "/systems";
  const parts = p.split("/").filter(Boolean);
  return parts.length > 1 ? "/" + parts.slice(0, -1).join("/") : "/";
}

export const COMMANDS: Record<string, Command> = {
  help: {
    group: "Info",
    usage: "help",
    help: "List every command",
    run: () => {
      const groups = ["Info", "Navigate", "Site", "Fun"] as const;
      return (
        <div className="space-y-2">
          {groups.map((g) => (
            <div key={g}>
              <p className="text-text-secondary">{g}</p>
              <ul>
                {Object.entries(COMMANDS)
                  .filter(([, c]) => c.group === g)
                  .map(([name, c]) => (
                    <li key={name} className="grid grid-cols-[14ch_1fr] gap-x-2">
                      <span className="text-text">{c.usage}</span>
                      <span className="text-text-secondary">{c.help}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      );
    },
  },
  whoami: {
    group: "Info",
    usage: "whoami",
    help: "Who I am and what I'm looking for",
    run: () => (
      <div className="space-y-1">
        <p>
          {site.name}. {site.tagline}.
        </p>
        <p className="text-text-secondary">{site.about.lookingFor}</p>
      </div>
    ),
  },
  about: {
    group: "Info",
    usage: "about",
    help: "A short bio",
    run: (_a, ctx) => (
      <div className="space-y-1">
        {site.about.bio.map((b) => (
          <p key={b}>{b}</p>
        ))}
        <p>{ctx.link("/about", "Open About")}</p>
      </div>
    ),
  },
  cv: {
    group: "Info",
    usage: "cv",
    help: "Download my CV (PDF)",
    run: () => (
      <p>
        <a href={site.cv.href} download className="underline">
          Download CV (PDF, {site.cv.size})
        </a>
        {site.cv.placeholder ? <span className="text-text-muted"> placeholder file</span> : null}
      </p>
    ),
  },
  github: {
    group: "Info",
    usage: "github",
    help: "My GitHub profile (opens a new tab)",
    run: (_a, ctx) => {
      const l = profile("github");
      if (!l) return <p>No GitHub profile yet.</p>;
      window.open(l.href, "_blank", "noopener,noreferrer");
      return <p>{ctx.external(l.href, l.label)}</p>;
    },
  },
  linkedin: {
    group: "Info",
    usage: "linkedin",
    help: "My LinkedIn profile (opens a new tab)",
    run: (_a, ctx) => {
      const l = profile("linkedin");
      if (!l) return <p>No LinkedIn profile yet. Email works: {site.contact.email}</p>;
      window.open(l.href, "_blank", "noopener,noreferrer");
      return <p>{ctx.external(l.href, l.label)}</p>;
    },
  },
  contact: {
    group: "Info",
    usage: "contact",
    help: "Email and profiles; contact --copy email",
    run: async (args, ctx) => {
      if (args[0] === "--copy" && args[1] === "email") {
        const ok = await ctx.copy(site.contact.email);
        return <p>{ok ? "Copied." : `Copy failed. The address is ${site.contact.email}`}</p>;
      }
      return (
        <dl className="grid grid-cols-[10ch_1fr] gap-x-2">
          <dt className="text-text-secondary">Email</dt>
          <dd>{site.contact.email}</dd>
          {site.contact.pgp.fingerprint ? (
            <>
              <dt className="text-text-secondary">PGP</dt>
              <dd className="tabular-nums">{site.contact.pgp.fingerprint}</dd>
            </>
          ) : null}
          {site.contact.links.map((l) => (
            <div key={l.href} className="contents">
              <dt className="text-text-secondary">{l.label.replace(" profile", "")}</dt>
              <dd>{ctx.external(l.href, l.href)}</dd>
            </div>
          ))}
        </dl>
      );
    },
  },
  projects: {
    group: "Info",
    usage: "projects",
    help: "Every project, numbered",
    run: (_a, ctx) => (
      <ol>
        {visibleProjects().map((p) => (
          <li key={p.slug} className="grid grid-cols-[4ch_1fr] gap-x-2">
            <span className="text-text-muted tabular-nums">{projectNumber(p.slug)}</span>
            <span>
              {ctx.link(`/work/${p.slug}`, p.title)}
              <span className="text-text-secondary">
                {" "}
                · {p.tags.map((t) => disciplines.find((d) => d.id === t)?.label).join(", ")} · {statusText(p) ?? p.outcome}
              </span>
            </span>
          </li>
        ))}
      </ol>
    ),
  },
  hobbies: {
    group: "Info",
    usage: "hobbies",
    help: "What I do off duty",
    run: (_a, ctx) => <p>Off duty, in Eilat. {ctx.link("/hobbies", "Open Hobbies")}</p>,
  },
  open: {
    group: "Navigate",
    usage: "open <n|slug>",
    help: "Open a project's case study",
    run: (args, ctx) => {
      const q = (args[0] ?? "").toLowerCase();
      const p = visibleProjects().find((x) => x.slug === q || projectNumber(x.slug) === q.padStart(2, "0"));
      if (!p) return <p>No project &quot;{args[0] ?? ""}&quot;. Try &apos;projects&apos; for the list.</p>;
      ctx.navigate(`/work/${p.slug}`);
      return <p>Opening {p.title}…</p>;
    },
  },
  cd: {
    group: "Navigate",
    usage: "cd <page>",
    help: "work, security, systems, about, hobbies, contact, ~, ..",
    run: (args, ctx) => {
      const q = (args[0] ?? "~").toLowerCase().replace(/^\/+|\/+$/g, "");
      const href = q === ".." ? parentOf(ctx.pathname) : PAGES[q || "~"];
      if (!href) return <p>cd: no such page: {args[0]}. Try &apos;ls&apos;.</p>;
      if (clean(href) === clean(ctx.pathname)) return <p>Already at {href}</p>;
      ctx.navigate(href);
      return <p>Going to {href}…</p>;
    },
  },
  ls: {
    group: "Navigate",
    usage: "ls",
    help: "The pages, like a directory",
    run: (_a, ctx) => (
      <ul className="flex flex-wrap gap-x-4">
        {NAV.map((n) => (
          <li key={n.href}>{ctx.link(n.href, `${n.href.slice(1)}/`)}</li>
        ))}
        <li>{ctx.link("/accessibility", "accessibility")}</li>
      </ul>
    ),
  },
  pwd: {
    group: "Navigate",
    usage: "pwd",
    help: "Where you are",
    run: (_a, ctx) => <p>{ctx.pathname}</p>,
  },
  systems: {
    group: "Navigate",
    usage: "systems <level>",
    help: LEVELS.join(", "),
    run: (args, ctx) => {
      const l = (args[0] ?? "").toLowerCase();
      if (!LEVELS.includes(l)) return <p>Levels: {LEVELS.join(", ")}</p>;
      ctx.navigate(`/systems/${l}`);
      return <p>Descending to {l}…</p>;
    },
  },
  theme: {
    group: "Site",
    usage: "theme dark|light",
    help: "Switch the color theme",
    run: (args, ctx) => {
      const t = args[0];
      if (t !== "dark" && t !== "light") return <p>Usage: theme dark|light</p>;
      ctx.theme(t);
      return <p>Theme: {t}</p>;
    },
  },
  inspect: {
    group: "Site",
    usage: "inspect <layer>",
    help: "on, off, ui, code, system",
    run: (args, ctx) => {
      const a = args[0] as "on" | "off" | "ui" | "code" | "system";
      if (!["on", "off", "ui", "code", "system"].includes(a)) return <p>Usage: inspect on|off|ui|code|system</p>;
      return <p>{ctx.inspect(a)}</p>;
    },
  },
  ctf: {
    group: "Site",
    usage: "ctf",
    help: "Break in to get my CV (start or resume)",
    run: (_a, ctx) => ctx.challenge(),
  },
  decode: {
    group: "Site",
    usage: "decode <base64>",
    help: "Decode a base64 string",
    run: (args) => {
      if (!args[0]) return <p>Usage: decode &lt;base64&gt;</p>;
      const text = decodeBase64(args.join(""));
      return <p>{text === null ? "decode: that isn't valid base64." : text}</p>;
    },
  },
  history: {
    group: "Site",
    usage: "history",
    help: "Commands you've typed",
    run: (_a, ctx) =>
      ctx.history.length ? (
        <ol>
          {ctx.history.map((h, i) => (
            <li key={i} className="grid grid-cols-[4ch_1fr]">
              <span className="text-text-muted tabular-nums">{i + 1}</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p>No history yet.</p>
      ),
  },
  clear: {
    group: "Site",
    usage: "clear",
    help: "Clear the screen",
    run: (_a, ctx) => {
      ctx.clear();
      return null;
    },
  },
  exit: {
    group: "Site",
    usage: "exit",
    help: "Close the terminal",
    run: (_a, ctx) => {
      ctx.close();
      return null;
    },
  },
  sudo: {
    group: "Fun",
    usage: "sudo hire boaz",
    help: "You know you want to",
    run: (args, ctx) => {
      if (args.join(" ").toLowerCase() === "hire boaz") {
        ctx.navigate("/contact");
        return <p>Permission granted. Opening a secure channel…</p>;
      }
      return <p>Permission denied. Nice try.</p>;
    },
  },
};

/** Split on whitespace, keeping 'simple quoted' and "double quoted" words together. */
export function parse(input: string) {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function suggest(word: string) {
  let best: string | null = null;
  let bestD = 3;
  for (const name of Object.keys(COMMANDS)) {
    const dd = distance(word, name);
    if (dd < bestD) {
      bestD = dd;
      best = name;
    }
  }
  return best;
}

/** Tab completion candidates for the current input. */
export function complete(input: string): string[] {
  const parts = input.split(/\s+/);
  if (parts.length <= 1) return Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0] ?? ""));
  const [cmd, ...rest] = parts;
  const last = rest[rest.length - 1] ?? "";
  const pool =
    cmd === "cd"
      ? [...Object.keys(PAGES).filter((p) => p !== "home"), ".."]
      : cmd === "open"
        ? visibleProjects().map((p) => p.slug)
        : cmd === "systems"
          ? LEVELS
          : cmd === "theme"
            ? ["dark", "light"]
            : cmd === "inspect"
              ? ["on", "off", "ui", "code", "system"]
              : cmd === "contact"
                ? ["--copy"]
                : [];
  return pool.filter((p) => p.startsWith(last)).map((p) => [cmd, ...rest.slice(0, -1), p].join(" "));
}

export { sectionOf };
