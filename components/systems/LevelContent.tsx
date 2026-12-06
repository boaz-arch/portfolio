import { site, visibleProjects, type LevelWork, type SystemsLevel } from "@/content/site";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { TagList } from "@/components/ui/Tag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ClockIcon, ShieldIcon } from "@/components/icons";
import type { NodeWork } from "@/components/systems/LevelDiagram";

/** A level's work item, resolved to what it shows (BRIEF.md: Live level content). */
function resolve(w: LevelWork) {
  if (w.project) {
    const p = visibleProjects().find((x) => x.slug === w.project);
    if (!p) return null;
    return { kind: "project" as const, title: w.title ?? p.title, href: `/work/${p.slug}`, project: p, text: w.text, period: p.year };
  }
  if (w.experience) {
    const e = site.experiences.find((x) => x.id === w.experience);
    if (!e) return null;
    return { kind: "experience" as const, title: w.title ?? e.role, experience: e, text: w.text, period: e.period };
  }
  return { kind: "plain" as const, title: w.title ?? "", text: w.text };
}

/** Node id → the work that touches it, for the diagram's "Has related work" and the details panel. */
export function relatedByNode(level: SystemsLevel): Record<string, NodeWork[]> {
  const out: Record<string, NodeWork[]> = {};
  const live = level.live;
  if (!live) return out;
  for (const w of [live.work.featured, ...live.work.also]) {
    const r = resolve(w);
    if (!r) continue;
    for (const id of w.nodes ?? []) (out[id] ??= []).push({ title: r.title, href: r.kind === "project" ? r.href : undefined });
  }
  return out;
}

/** The featured item at a level, for "I worked here" on the request trace. */
export function featuredLink(level: SystemsLevel): NodeWork | null {
  const f = level.live?.work.featured;
  const r = f ? resolve(f) : null;
  return r ? { title: r.title, href: r.kind === "project" ? r.href : undefined } : null;
}

function Item({ w, featured }: { w: LevelWork; featured?: boolean }) {
  const r = resolve(w);
  if (!r) return null;
  const H = featured ? "h3" : "h4";
  const titleClass = featured ? "text-title text-text" : "text-label text-text";
  if (r.kind === "experience") {
    const e = r.experience;
    return (
      <details>
        <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-1 py-2 [&::-webkit-details-marker]:hidden">
          <H className={`${titleClass} underline underline-offset-4`}>{r.title}</H>
          <span className="text-small text-text-secondary">
            {e.organisation} · <span className="tabular-nums">{e.period}</span>
          </span>
          <span className="text-body text-text-secondary">{r.text}</span>
        </summary>
        <div className="pb-2">
          <p className="text-small text-text-muted">What I did</p>
          <ul className="mt-1 list-disc space-y-1 pl-6 text-body text-text">
            {e.whatIDid.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-2 text-small text-text-muted">Tools: {e.tools.join(", ")}</p>
        </div>
      </details>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <H className={titleClass}>
        {r.kind === "project" ? (
          <TransitionLink href={r.href} className="underline underline-offset-4">
            {r.title}
            <span className="sr-only">: case study</span>
          </TransitionLink>
        ) : (
          r.title
        )}
      </H>
      {r.kind === "project" ? <StatusBadge item={r.project} className="self-start" /> : null}
      <p className={featured ? "text-body text-text-secondary" : "text-small text-text-secondary"}>{r.text}</p>
      {r.kind === "project" ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <TagList tags={r.project.tags} />
          <span className="text-small text-text-muted tabular-nums">{r.period}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Work at this level, Next at this level, and the three info blocks (DESIGN.md: Work at this level, Info blocks). */
export function LevelContent({ level }: { level: SystemsLevel }) {
  const live = level.live;
  if (!live) return null;
  const lives = live.whatLivesHere ?? live.nodes.map((n) => n.label).join(", ") + ".";
  return (
    <div data-inspect="LevelContent" data-source="components/systems/LevelContent.tsx">
      <section aria-labelledby={`work-${level.id}`} className="mt-16 lg:max-w-[60%]">
        <h2 id={`work-${level.id}`} className="text-headline text-text">
          Work at this level
        </h2>
        <div className="mt-6 rounded-md border border-border-strong p-6">
          <p className="mb-3 text-small text-text-muted">Featured</p>
          <Item w={live.work.featured} featured />
        </div>
        {live.work.also.length ? (
          <>
            <h3 className="mt-8 text-title text-text">Also at this level</h3>
            <ul className="mt-3 border-t border-border">
              {live.work.also.map((w, i) => (
                <li key={i} className="border-b border-border py-4">
                  <Item w={w} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {live.next ? (
          <p className="mt-6 flex items-start gap-2 text-small text-text-muted">
            <ClockIcon size={14} className="mt-[3px] shrink-0" />
            <span>
              <span className="text-text-secondary">Next at this level:</span> {live.next}
            </span>
          </p>
        ) : null}
      </section>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        <section aria-labelledby={`lives-${level.id}`} className="rounded-md border border-border p-5">
          <h2 id={`lives-${level.id}`} className="text-label text-text">
            What lives here
          </h2>
          <p className="mt-2 text-small text-text-secondary">{lives}</p>
        </section>
        <section aria-labelledby={`secure-${level.id}`} className="rounded-md border border-security bg-security-tint p-5">
          <h2 id={`secure-${level.id}`} className="flex items-center gap-2 text-label text-text">
            <ShieldIcon size={14} className="text-security" />
            How I secure it
          </h2>
          <p className="mt-1 text-small text-security">Security</p>
          <p className="mt-2 text-small text-text">{live.secure}</p>
        </section>
        <section aria-labelledby={`tools-${level.id}`} className="rounded-md border border-border p-5">
          <h2 id={`tools-${level.id}`} className="text-label text-text">
            Tools I use
          </h2>
          <ul className="mt-2 space-y-1 text-small text-text-secondary">
            {live.tools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
