"use client";

import { ViewTransition } from "react";
import { projectNumber, type Project } from "@/content/site";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { TagList } from "@/components/ui/Tag";
import { CodePanel } from "@/components/ui/CodePanel";
import { FlowDiagram } from "@/components/ui/FlowDiagram";
import { ShieldIcon } from "@/components/icons";

export type Lens = "overview" | "design" | "code" | "systems" | "security";

/**
 * Shared-element names (DESIGN.md: Project row). React applies them only
 * during a transition, so a name never exists twice on one page.
 * Rows and case headers pair on morph / morph-back and on Back/Forward
 * (no types → default). Lens switches resize rows and crossfade lens areas.
 */
const SHARE = { morph: "morph", "morph-back": "morph", default: "morph" } as const;
const ROW_UPDATE = { lens: "lens-row", default: "none" } as const;
const LENS_UPDATE = { lens: "lens-swap", default: "none" } as const;

export function ProjectRow({
  project,
  lens = "overview",
  headingLevel = 3,
}: {
  project: Project;
  lens?: Lens;
  /** h2 on /work (directly under the page h1); h3 under a section h2 elsewhere. */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { slug } = project;
  const href = lens === "overview" ? `/work/${slug}` : `/work/${slug}?lens=${lens}`;
  const num = projectNumber(slug);

  return (
    <ViewTransition name={`project-${slug}`} share={SHARE} update={ROW_UPDATE} enter="none" exit="none" default="none">
      <article
       
        data-inspect="ProjectRow"
        data-source="components/work/ProjectRow.tsx"
        className={[
          "group relative col-full grid grid-cols-subgrid gap-y-4 py-8",
          "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-focus has-[a:focus-visible]:outline-solid",
        ].join(" ")}
      >
        <div className="col-full md:col-span-5">
          <ViewTransition name={`lens-${slug}`} update={LENS_UPDATE} default="none">
            <div>
              <LensArea project={project} lens={lens} />
            </div>
          </ViewTransition>
        </div>

        <div className="col-full flex flex-col gap-3 md:col-span-7 lg:col-span-3">
          <ViewTransition name={`project-num-${slug}`} share={SHARE} default="none">
            <span className="text-title tabular-nums text-text-muted">
              <span className="sr-only">Project </span>
              {num}
            </span>
          </ViewTransition>
          <Heading className="text-title text-text">
            <ViewTransition name={`project-title-${slug}`} share={SHARE} default="none">
              <TransitionLink
               
                href={href}
                className="link-draw group-hover:bg-[length:100%_1px] in-data-[pin-hot]:bg-[length:100%_1px] after:absolute after:inset-0 focus-visible:outline-none"
              >
                {project.title}
                <span className="sr-only">: case study</span>
              </TransitionLink>
            </ViewTransition>
          </Heading>
          <StatusBadge item={project} className="self-start" />
          <p className="text-body text-text-secondary">{project.summary}</p>
          <ViewTransition name={`project-tags-${slug}`} share={SHARE} default="none">
            <div>
              <TagList tags={project.tags} />
            </div>
          </ViewTransition>
          <p className="text-small text-text-muted">{project.role ? `${project.role} · ${project.year}` : project.year}</p>
        </div>
      </article>
    </ViewTransition>
  );
}

/** What the row shows for the current lens. Missing content keeps the frame's height. */
function LensArea({ project, lens }: { project: Project; lens: Lens }) {
  const l = project.lenses;
  const note = (text: string) => (
    <div className="flex aspect-[16/10] items-center justify-center rounded-md border border-dashed border-border px-6 text-center text-small text-text-muted">
      {text}
    </div>
  );
  const missing = note("Not part of this project");
  const screens = l.design?.images?.slice(0, 3);
  const image = screens?.length ? (
    // The first three app screens side by side (DESIGN.md: Screens gallery).
    <ul className="grid aspect-[16/10] grid-cols-3 gap-2 rounded-md border border-border bg-surface-1 p-3">
      {screens.map((sc) => (
        <li key={sc.src} className="min-h-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sc.src} alt={sc.alt} width={620} height={1342} loading="lazy" decoding="async" className="h-full w-full object-contain" />
        </li>
      ))}
    </ul>
  ) : l.design?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={l.design.image} alt={l.design.alt ?? ""} className="aspect-[16/10] w-full rounded-md border border-border object-cover" />
  ) : null;

  switch (lens) {
    case "overview":
      // The image when there is one; until then the project's real lens content (BRIEF.md: Work).
      if (image) return image;
      return <LensArea project={project} lens={l.code ? "code" : l.security ? "security" : "systems"} />;
    case "design":
      if (image) return image;
      return l.design?.note ? note(l.design.note) : missing;
    case "code":
      if (!l.code) return missing;
      if ("code" in l.code) return <CodePanel title={l.code.title} code={l.code.code} wrap className="relative z-[1]" />;
      return (
        <div className="aspect-[16/10] rounded-md border border-border bg-surface-1 p-6">
          <p className="text-label text-text-secondary">Stack</p>
          <ul className="mt-3 space-y-1 text-body text-text [overflow-wrap:anywhere]">
            {l.code.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      );
    case "systems":
      return l.systems ? (
        <div className="relative z-[1] rounded-md border border-border bg-surface-1 p-4 [&_svg[role=img]]:max-w-[300px]">
          <FlowDiagram diagram={l.systems} compact />
        </div>
      ) : (
        missing
      );
    case "security":
      return l.security ? (
        <dl className="flex aspect-[16/10] flex-col justify-center gap-4 rounded-md border border-border bg-surface-1 p-6 text-body">
          <div>
            <dt className="text-small text-text-muted">{l.security.labels?.[0] ?? "Threat model"}</dt>
            <dd className="text-text">{l.security.threat}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-small text-text-muted">
              <ShieldIcon size={14} className="text-accent" />
              {l.security.labels?.[1] ?? "Main protection"}
            </dt>
            <dd className="text-text">{l.security.protection}</dd>
          </div>
        </dl>
      ) : (
        missing
      );
  }
}
