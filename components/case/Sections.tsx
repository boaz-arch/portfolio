import type { CaseStudy, Project } from "@/content/site";
import { FlowDiagram } from "@/components/ui/FlowDiagram";
import { CodePanel } from "@/components/ui/CodePanel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { CheckIcon, HalfCircleIcon, ShieldIcon } from "@/components/icons";
import { ViewSource } from "@/components/case/ViewSource";
import type { Excerpt } from "@/lib/source-excerpt";
import { CASE_SECTIONS } from "@/components/case/sections-meta";

/**
 * Case study sections, one function each, in template order (BRIEF.md):
 * problem → design decisions → how it's built → system architecture →
 * security → outcome (or build log) → lessons learned → next. Each renders only when it has
 * real content (BRIEF.md: Case study content). The editor theme shows each
 * function's own source.
 */

type SectionProps = { cs: CaseStudy; source?: Excerpt };

function CaseSection({ id, title, source, children }: { id: (typeof CASE_SECTIONS)[number]["id"]; title?: string; source?: Excerpt; children: React.ReactNode }) {
  const meta = { ...CASE_SECTIONS.find((s) => s.id === id)!, ...(title ? { title } : {}) };
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="section" data-inspect="CaseSection" data-source="components/case/Sections.tsx">
      <div className="wrap">
        <h2 id={`${id}-title`} tabIndex={-1} className="col-text mb-8 text-headline text-text">
          {meta.title}
        </h2>
        {source ? (
          <div className="col-text">
            <ViewSource excerpt={source} section={meta.title} />
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function CaseProblem({ cs, source }: SectionProps) {
  if (!cs.problem.length) return null;
  return (
    <CaseSection id="problem" title={cs.problemTitle} source={source}>
      <div className="col-text space-y-4 text-body text-text">
        {cs.problem.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
    </CaseSection>
  );
}

/** App screens in a sideways strip (DESIGN.md: Screens gallery). */
export function CaseScreens({ project, source }: { project: Project; source?: Excerpt }) {
  const screens = project.lenses.design?.images ?? [];
  if (!screens.length) return null;
  return (
    <CaseSection id="screens" source={source}>
      <div className="col-text min-w-0">
        <p className="mb-3 text-small text-text-muted tabular-nums">{screens.length} screens</p>
        <ul
          tabIndex={0}
          aria-label={`${project.title} screens, scroll sideways`}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          {screens.map((sc) => (
            <li key={sc.src} className="shrink-0 snap-start">
              <figure className="w-[160px] md:w-[200px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sc.src} alt={sc.alt} width={620} height={1342} loading="lazy" decoding="async" className="h-auto w-full rounded-md border border-border" />
                <figcaption className="mt-2 text-small text-text-secondary">{sc.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </CaseSection>
  );
}

export function CaseDecisions({ cs, source }: SectionProps) {
  if (!cs.decisions?.length) return null;
  return (
    <CaseSection id="design-decisions" source={source}>
      <div className="col-text space-y-12">
        {cs.decisions.map((d) => (
          <div key={d.title}>
            <h3 className="text-title text-text">{d.title}</h3>
            <dl className="mt-3 space-y-3 text-body">
              <div>
                <dt className="text-small text-text-muted">Decision</dt>
                <dd className="text-text">{d.decision}</dd>
              </div>
              <div>
                <dt className="text-small text-text-muted">Alternative rejected</dt>
                <dd className="text-text">{d.rejected}</dd>
              </div>
              <div>
                <dt className="text-small text-text-muted">Why</dt>
                <dd className="text-text">{d.why}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </CaseSection>
  );
}

export function CaseBuilt({ cs, source }: SectionProps) {
  return (
    <CaseSection id="how-its-built" source={source}>
      <div className="col-text space-y-4 text-body text-text">
        {cs.built.prose.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {cs.built.lists?.map((l) => (
          <div key={l.title}>
            <h3 className="pt-8 text-title text-text">{l.title}</h3>
            <ul className="mt-4 list-disc space-y-1 pl-6 text-text">
              {l.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        ))}
        <h3 className="pt-8 text-title text-text">Stack</h3>
        <ul className="list-disc space-y-1 pl-6 text-text-secondary">
          {cs.built.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {cs.built.code.slice(0, 2).map((c) => (
          <div key={c.title} className="pt-8">
            <CodePanel title={c.title} code={c.code} />
          </div>
        ))}
      </div>
    </CaseSection>
  );
}

export function CaseArchitecture({ cs, source }: SectionProps) {
  if (!cs.architecture) return null;
  return (
    <CaseSection id="system-architecture" source={source}>
      <div className="col-text">
        <FlowDiagram diagram={cs.architecture} />
      </div>
    </CaseSection>
  );
}

export function CaseSecurity({ cs, source }: SectionProps) {
  if (!cs.security?.blocks.length) return null;
  return (
    <CaseSection id="security" source={source}>
      <div className="col-text space-y-12">
        {cs.security.blocks.map((b) => (
          <div key={b.title}>
            <h3 className="text-title text-text">{b.title}</h3>
            {b.shield ? (
              <ul className="mt-4 space-y-3">
                {b.items.map((p) => (
                  <li key={p} className="flex gap-3 text-body text-text">
                    <ShieldIcon size={16} className="mt-1 shrink-0 text-accent" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-body text-text">
                {b.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {cs.security.note ? (
          <aside aria-label="Security note" className="rounded-sm border border-security bg-security-tint p-6">
            <p className="flex items-center gap-2 text-label text-security">
              <ShieldIcon size={16} />
              Security note
            </p>
            <p className="mt-2 text-body text-text">{cs.security.note}</p>
          </aside>
        ) : null}
      </div>
    </CaseSection>
  );
}

function OutcomeTable({ cs, caption }: { cs: CaseStudy; caption: string }) {
  if (!cs.outcome?.length) return null;
  return (
    <>
      <ResponsiveTable
        caption={caption}
        columns={["Metric", "Result", "How it was measured"]}
        rows={cs.outcome.map((o) => [o.metric, o.result, o.method])}
        numeric={[1]}
      />
      {cs.tested ? (
        <p className="mt-3 text-small text-text-muted tabular-nums">
          Last tested{" "}
          {cs.tested.date ? (
            <>
              <time dateTime={cs.tested.date}>{cs.tested.date}</time>{" "}
            </>
          ) : null}
          on {cs.tested.device}
        </p>
      ) : null}
    </>
  );
}

export function CaseOutcome({ cs, source }: SectionProps) {
  if (!cs.outcome?.length) return null;
  return (
    <CaseSection id="outcome" source={source}>
      <div className="col-text">
        <OutcomeTable cs={cs} caption="Outcome: each metric, its result, and how it was measured" />
      </div>
    </CaseSection>
  );
}

const STATES = [
  { id: "done", title: "Done" },
  { id: "in-progress", title: "In progress" },
  { id: "not-started", title: "Not started" },
] as const;

/** One rule-and-tick list (DESIGN.md: Build log). */
function LogList({ entries, tick }: { entries: { date?: string; text: string }[]; tick: "done" | "in-progress" | "not-started" | "dated" }) {
  return (
    <ol className="relative space-y-4 border-l border-border-strong pl-6">
      {entries.map((e) => (
        <li key={(e.date ?? "") + e.text} className="relative">
          {tick === "in-progress" ? (
            <HalfCircleIcon size={12} aria-hidden="true" className="absolute top-[6px] -left-[30px] bg-bg text-accent" />
          ) : tick === "not-started" ? (
            <span aria-hidden="true" className="absolute top-[7px] -left-[28px] size-[8px] border border-text-muted bg-bg" />
          ) : tick === "done" ? (
            <CheckIcon size={12} aria-hidden="true" className="absolute top-[6px] -left-[30px] bg-bg text-text-muted" />
          ) : (
            <span aria-hidden="true" className="absolute top-[6px] -left-[27px] size-[6px] bg-text-muted" />
          )}
          {e.date ? (
            <time dateTime={e.date} className="block font-mono text-mono-annotation text-text-muted tabular-nums">
              {e.date}
            </time>
          ) : null}
          <p className={`${e.date ? "mt-1 " : ""}text-body text-text`}>{e.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** In-progress projects: results so far, then the build log, dated or grouped by state (DESIGN.md: Build log). */
export function CaseBuildLog({ project, cs }: { project: Project; cs: CaseStudy }) {
  const all = project.buildLog ?? [];
  const dated = all.filter((e) => !e.state).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const p = project.progress;
  return (
    <CaseSection id="build-log">
      <div className="col-text space-y-10">
        {cs.outcome?.length ? (
          <div>
            <h3 className="mb-4 text-title text-text">Results so far</h3>
            <OutcomeTable cs={cs} caption="Results so far: each metric, its result, and how it was measured" />
          </div>
        ) : null}
        {STATES.map((st) => {
          const items = all.filter((e) => e.state === st.id);
          return items.length ? (
            <div key={st.id}>
              <h3 className="mb-4 text-title text-text">{st.title}</h3>
              <LogList entries={items} tick={st.id} />
            </div>
          ) : null;
        })}
        {dated.length ? <LogList entries={dated} tick="dated" /> : null}
        {project.startedAt || p ? (
          <p className="text-small text-text-muted tabular-nums">
            {project.startedAt ? (
              <>
                Started <time dateTime={project.startedAt}>{project.startedAt}</time>
              </>
            ) : null}
            {project.startedAt && p ? " · " : null}
            {p ? `${p.unit[0].toUpperCase()}${p.unit.slice(1)} ${p.current} of ${p.total}` : null}
          </p>
        ) : null}
      </div>
    </CaseSection>
  );
}

/** Lessons learned (DESIGN.md: Case study sections): the lesson as a quote, then what went wrong and the fix. */
export function CaseLessons({ cs, source }: SectionProps) {
  const l = cs.lessons;
  if (!l?.rows.length) return null;
  return (
    <CaseSection id="lessons-learned" source={source}>
      <div className="col-text space-y-8">
        <blockquote className="text-title text-text">
          <p>{l.quote}</p>
        </blockquote>
        <ResponsiveTable caption={l.caption} columns={l.columns} rows={l.rows} />
        {l.after ? <p className="text-body text-text">{l.after}</p> : null}
      </div>
    </CaseSection>
  );
}

/** What comes next (BRIEF.md: Case study content). */
export function CaseNext({ cs }: { cs: CaseStudy }) {
  if (!cs.next?.length) return null;
  return (
    <CaseSection id="next">
      <div className="col-text">
        <ul className="list-disc space-y-2 pl-6 text-body text-text">
          {cs.next.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </CaseSection>
  );
}
