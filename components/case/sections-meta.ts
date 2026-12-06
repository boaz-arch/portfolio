import type { CaseStudy } from "@/content/site";

/** Case study section order and ids, shared by server sections and client nav (BRIEF.md template order). */
export const CASE_SECTIONS = [
  { id: "problem", title: "Problem", fn: "CaseProblem", lens: null },
  { id: "screens", title: "Screens", fn: "CaseScreens", lens: "design" },
  { id: "design-decisions", title: "Design decisions", fn: "CaseDecisions", lens: "design" },
  { id: "how-its-built", title: "How it's built", fn: "CaseBuilt", lens: "code" },
  { id: "system-architecture", title: "System architecture", fn: "CaseArchitecture", lens: "systems" },
  { id: "security", title: "Security", fn: "CaseSecurity", lens: "security" },
  { id: "outcome", title: "Outcome", fn: "CaseOutcome", lens: null },
  // In-progress projects show the build log in place of the outcome (BRIEF.md: Project status).
  { id: "build-log", title: "Build log", fn: "CaseBuildLog", lens: null },
  { id: "lessons-learned", title: "Lessons learned", fn: "CaseLessons", lens: null },
  { id: "next", title: "Next", fn: "CaseNext", lens: null },
] as const;

export type CaseSectionId = (typeof CASE_SECTIONS)[number]["id"];

/** The sections this case study actually has, with its own titles. A section with no real content is left out. */
export function caseSections(cs: CaseStudy, inProgress: boolean, screens = 0) {
  const has: Record<CaseSectionId, boolean> = {
    problem: cs.problem.length > 0,
    screens: screens > 0,
    "design-decisions": !!cs.decisions?.length,
    "how-its-built": true,
    "system-architecture": !!cs.architecture,
    security: !!cs.security?.blocks.length,
    outcome: !inProgress && !!cs.outcome?.length,
    "build-log": inProgress,
    "lessons-learned": !!cs.lessons?.rows.length,
    next: !!cs.next?.length,
  };
  return CASE_SECTIONS.filter((s) => has[s.id]).map((s) => ({ ...s, title: s.id === "problem" && cs.problemTitle ? cs.problemTitle : s.title }));
}
