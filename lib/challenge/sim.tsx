import { CheckIcon } from "@/components/icons";
import { site } from "@/content/site";
import { OPS_HINT_PLAIN, PASSPHRASE } from "@/lib/challenge/constants";
import { STAGES } from "@/lib/challenge/stages";
import { getProgress, hintsUsed, revealHint, skip } from "@/lib/challenge/progress";
import { isErr, type Entry, type Err, type Io, type Machine, type Result, type SudoRule } from "@/lib/challenge/machine";

/**
 * The simulated machine behind the CV challenge: a tiny in-memory
 * filesystem on two hosts, two users and one sudo rule. Implements the
 * Machine interface (lib/challenge/machine.ts); nothing here is real.
 */

type File = { content: string; owner: string; mode: string };
type Host = Record<string, File | "dir">;

const FS: Record<"target" | "ops", Host> = {
  target: {
    "/": "dir",
    "/home": "dir",
    "/home/guest": "dir",
    "/home/guest/readme.txt": { owner: "guest", mode: "rw-r--r--", content: "Welcome, guest. This box is a jump host for the ops team." },
    "/home/guest/notes.txt": {
      owner: "guest",
      mode: "rw-r--r--",
      content: "Ops notes\n- Ops box: ops (SSH only; the web console is offline)\n- Codename this quarter: lantern-42\n- Reminder: don't reuse the codename as a password. (We did.)",
    },
  },
  ops: {
    "/": "dir",
    "/home": "dir",
    "/home/boaz": "dir",
    "/home/boaz/todo.txt": { owner: "boaz", mode: "rw-r--r--", content: "- tighten the sudo rule for cat (too broad?)\n- rotate the ops codename" },
    "/var": "dir",
    "/var/log": "dir",
    "/var/log/ops.log": { owner: "root", mode: "rw-r--r--", content: "[ops] backup ok\n[ops] backup ok\n[ops] cv.pdf moved to /root" },
    "/root": "dir",
    "/root/cv.pdf": { owner: "root", mode: "rw-------", content: "%PDF" },
  },
};

const SUDO_RULE: SudoRule = { runAs: "root", noPassword: true, command: "/usr/bin/cat /var/log/*" };

/** Resolve a path against cwd, collapsing . and .. (this is what lets the wildcard rule be walked out of). */
function resolve(cwd: string, home: string, path: string) {
  const raw = path.startsWith("/") ? path : path === "~" || path.startsWith("~/") ? home + path.slice(1) : `${cwd}/${path}`;
  const out: string[] = [];
  for (const part of raw.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

const P = ({ children }: { children: React.ReactNode }) => <p className="whitespace-pre-wrap">{children}</p>;

export class SimMachine implements Machine {
  private hostName: "target" | "ops" = "target";
  private userName = "guest";
  private dir = "/home/guest";

  reset() {
    this.hostName = "target";
    this.userName = "guest";
    this.dir = "/home/guest";
  }
  user() {
    return this.userName;
  }
  host() {
    return this.hostName;
  }
  cwd() {
    return this.dir;
  }
  private home() {
    return this.userName === "guest" ? "/home/guest" : "/home/boaz";
  }
  prompt() {
    const d = this.dir === this.home() ? "~" : this.dir.startsWith(this.home() + "/") ? "~" + this.dir.slice(this.home().length) : this.dir;
    return `${this.userName}@${this.hostName}:${d}$`;
  }
  private fs() {
    return FS[this.hostName];
  }
  private canRead(f: File, asRoot = false) {
    return asRoot || f.owner === this.userName || f.mode[6] === "r";
  }

  stat(path: string): Entry | Err {
    const abs = resolve(this.dir, this.home(), path);
    const node = this.fs()[abs];
    if (!node) return { error: `${path}: No such file or directory` };
    const name = abs.split("/").pop() || "/";
    return node === "dir" ? { name, kind: "dir", mode: "rwxr-xr-x", owner: "root" } : { name, kind: "file", mode: node.mode, owner: node.owner };
  }

  list(path = "."): Entry[] | Err {
    const abs = resolve(this.dir, this.home(), path);
    if (this.fs()[abs] !== "dir") return { error: `ls: cannot access '${path}': No such file or directory` };
    if (abs === "/root" && this.userName !== "root") return { error: "ls: cannot open directory '/root': Permission denied" };
    const prefix = abs === "/" ? "/" : abs + "/";
    return Object.keys(this.fs())
      .filter((k) => k.startsWith(prefix) && k !== abs && !k.slice(prefix.length).includes("/"))
      .map((k) => this.stat(k) as Entry);
  }

  read(path: string, asRoot = false): string | Err {
    const abs = resolve(this.dir, this.home(), path);
    const node = this.fs()[abs];
    if (!node) return { error: `cat: ${path}: No such file or directory` };
    if (node === "dir") return { error: `cat: ${path}: Is a directory` };
    if (!this.canRead(node, asRoot)) return { error: `cat: ${path}: Permission denied` };
    return node.content;
  }

  chdir(path: string): void | Err {
    const abs = resolve(this.dir, this.home(), path || "~");
    if (this.fs()[abs] !== "dir") return { error: `cd: ${path}: No such file or directory` };
    if (abs === "/root" && this.userName !== "root") return { error: "cd: /root: Permission denied" };
    this.dir = abs;
  }

  sudoRules() {
    return this.userName === "boaz" ? [SUDO_RULE] : [];
  }

  completions() {
    const l = this.list();
    return isErr(l) ? [] : l.map((e) => e.name);
  }

  async exec(argv: string[], io: Io): Promise<Result> {
    const [cmd, ...args] = argv;
    switch (cmd) {
      case "help":
        io.print(
          <div>
            <p className="text-text-secondary">Challenge</p>
            <ul>
              {[
                ["ls [dir]", "List files"],
                ["cat <file>", "Read a file"],
                ["cd <dir>, pwd", "Move around"],
                ["whoami", "Who you are on this box"],
                ["decode <base64>", "Decode a base64 string"],
                ["ssh <user>@<host>", "Connect to another box"],
                ["sudo -l, sudo <cmd>", "What you may run as root, and running it"],
                ["hint", "Next hint for the current stage"],
                ["progress", "Where you are"],
                ["skip", "Skip the challenge and get the CV"],
                ["exit", "Leave the challenge (progress is kept)"],
              ].map(([u, h]) => (
                <li key={u} className="grid grid-cols-[22ch_1fr] gap-x-2">
                  <span>{u}</span>
                  <span className="text-text-secondary">{h}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-text-secondary">Site commands (cv, cd work, theme …) work here too.</p>
          </div>,
        );
        return { code: 0 };
      case "ls": {
        const l = this.list(args[0]);
        if (isErr(l)) io.print(<P>{l.error}</P>);
        else io.print(<P>{l.map((e) => (e.kind === "dir" ? e.name + "/" : e.name)).join("  ") || "(empty)"}</P>);
        return { code: isErr(l) ? 1 : 0 };
      }
      case "cat": {
        if (!args[0]) {
          io.print(<P>Usage: cat &lt;file&gt;</P>);
          return { code: 1 };
        }
        const r = this.read(args[0]);
        if (isErr(r)) {
          const hint = r.error.includes("Permission denied") && this.userName === "boaz" ? " Maybe check what you are allowed to run: sudo -l" : "";
          io.print(<P>{r.error + hint}</P>);
          return { code: 1 };
        }
        if (r === "%PDF") {
          io.print(<P>(binary file) Try reading it with the privileges it needs.</P>);
          return { code: 1 };
        }
        io.print(<P>{r}</P>);
        return { code: 0 };
      }
      case "cd": {
        const r = this.chdir(args[0] ?? "~");
        if (isErr(r)) io.print(<P>{r.error}</P>);
        return { code: r ? 1 : 0 };
      }
      case "pwd":
        io.print(<P>{this.dir}</P>);
        return { code: 0 };
      case "whoami":
        io.print(<P>{this.userName}</P>);
        return { code: 0 };
      case "decode": {
        if (!args[0]) {
          io.print(<P>Usage: decode &lt;base64&gt;</P>);
          return { code: 1 };
        }
        let text: string | null = null;
        try {
          text = new TextDecoder().decode(Uint8Array.from(atob(args.join("").trim()), (c) => c.charCodeAt(0)));
        } catch {
          text = null;
        }
        io.print(<P>{text ?? "decode: that isn't valid base64."}</P>);
        return text === OPS_HINT_PLAIN ? { code: 0, event: { reach: 5 } } : { code: text ? 0 : 1 };
      }
      case "ssh": {
        const m = (args[0] ?? "").match(/^([a-z]+)@([a-z0-9-]+)$/);
        if (!m) {
          io.print(<P>Usage: ssh &lt;user&gt;@&lt;host&gt;</P>);
          return { code: 1 };
        }
        if (this.hostName === "ops") {
          io.print(<P>You are already on ops.</P>);
          return { code: 1 };
        }
        if (m[2] !== "ops") {
          io.print(<P>ssh: Could not resolve hostname {m[2]}. The ops notes mention a box name.</P>);
          return { code: 1 };
        }
        if (m[1] !== "boaz") {
          io.print(<P>Permission denied (publickey,password). That user doesn&apos;t exist here. Someone left a hint about the user.</P>);
          return { code: 1 };
        }
        const pass = await io.askSecret("SSH passphrase");
        if (pass.trim() !== PASSPHRASE) {
          io.print(<P>Permission denied, please try again. Is the passphrase written down somewhere you can read?</P>);
          return { code: 1 };
        }
        this.hostName = "ops";
        this.userName = "boaz";
        this.dir = "/home/boaz";
        io.print(<P>{"Welcome to ops.\nLast login: from target"}</P>);
        return { code: 0, event: { reach: 6 } };
      }
      case "sudo":
        return this.sudo(args, io);
      case "hint": {
        const h = revealHint();
        const p = getProgress();
        io.print(<P>{h ? `Hint ${p.hints[p.stage]} of 3 (stage ${p.stage}, ${STAGES[p.stage - 1].name}): ${h}` : p.stage > 6 ? "You're done. No hints needed." : "That was the last hint for this stage."}</P>);
        return { code: 0 };
      }
      case "progress": {
        const p = getProgress();
        io.print(
          <ol>
            {STAGES.map((s) => (
              <li key={s.n}>
                {s.n}. {s.name}: {s.n < p.stage ? "Done" : s.n === p.stage ? "Current" : "Locked"}
              </li>
            ))}
            <li className="text-text-secondary">Hints used: {hintsUsed(p)}</li>
          </ol>,
        );
        return { code: 0 };
      }
      case "skip":
        skip();
        io.print(
          <P>
            Skipped. Here is the CV:{" "}
            <a href={site.cv.href} download className="underline">
              Download CV (PDF)
            </a>
          </P>,
        );
        return { code: 0 };
      default:
        return { code: 127 };
    }
  }

  private async sudo(args: string[], io: Io): Promise<Result> {
    if (args[0] === "-l") {
      const rules = this.sudoRules();
      io.print(
        <P>
          {rules.length
            ? `User ${this.userName} may run the following commands on ${this.hostName}:\n` + rules.map((r) => `    (${r.runAs}) ${r.noPassword ? "NOPASSWD: " : ""}${r.command}`).join("\n")
            : `Sorry, user ${this.userName} may not run sudo on ${this.hostName}.`}
        </P>,
      );
      return { code: 0 };
    }
    if (!args.length) {
      io.print(<P>Usage: sudo -l, or sudo &lt;command&gt;</P>);
      return { code: 1 };
    }
    if (this.userName !== "boaz") {
      io.print(<P>{`${this.userName} is not in the sudoers file. This incident will be reported. (Not really.)`}</P>);
      return { code: 1 };
    }
    const bin = args[0] === "cat" ? "/usr/bin/cat" : args[0];
    const target = args[1] ?? "";
    // The rule is "/usr/bin/cat /var/log/*": sudo matches the text, then cat resolves the path.
    if (bin !== "/usr/bin/cat" || !target.startsWith("/var/log/") || args.length !== 2) {
      io.print(<P>Sorry, user boaz is not allowed to execute &apos;{args.join(" ")}&apos; as root. Check sudo -l for what is allowed.</P>);
      return { code: 1 };
    }
    const abs = resolve(this.dir, this.home(), target);
    if (abs !== "/root/cv.pdf") {
      const r = this.read(abs, true);
      io.print(<P>{isErr(r) ? r.error : r}</P>);
      return { code: isErr(r) ? 1 : 0 };
    }
    await accessGranted(io);
    return { code: 0, event: { reach: 7 } };
  }
}

/** "ACCESS GRANTED": a static block, then lines one at a time (80ms), all at once under reduced motion. Nothing flashes. */
async function accessGranted(io: Io) {
  io.print(
    <div className="my-2 flex items-center gap-2 rounded-sm border border-accent px-3 py-2 text-text">
      <CheckIcon size={16} className="text-accent" />
      <span className="font-semibold">ACCESS GRANTED</span>
    </div>,
  );
  const lines = ["root@ops:/root# cat cv.pdf", "Opening cv.pdf in a new tab…"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const l of lines) {
    if (!reduce) await new Promise((r) => setTimeout(r, 80));
    io.print(<P>{l}</P>);
  }
  window.open(site.cv.href, "_blank", "noopener,noreferrer");
  io.print(
    <P>
      If it didn&apos;t open:{" "}
      <a href={site.cv.href} download className="underline">
        Download CV (PDF)
      </a>
      . Your results are on the Security page.
    </P>,
  );
}

/** One machine per page session. Swap this line to use another Machine (e.g. the OS simulator). */
let machine: Machine | null = null;
export function getMachine(): Machine {
  return (machine ??= new SimMachine());
}
