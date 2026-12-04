/** Case study section order and ids, shared by server sections and client nav (BRIEF.md template order). */
export const CASE_SECTIONS = [
  { id: "problem", title: "Problem", fn: "CaseProblem", lens: null },
  { id: "design-decisions", title: "Design decisions", fn: "CaseDecisions", lens: "design" },
  { id: "how-its-built", title: "How it's built", fn: "CaseBuilt", lens: "code" },
  { id: "system-architecture", title: "System architecture", fn: "CaseArchitecture", lens: "systems" },
  { id: "security", title: "Security", fn: "CaseSecurity", lens: "security" },
  { id: "outcome", title: "Outcome", fn: "CaseOutcome", lens: null },
  // In-progress projects show the build log in place of the outcome (BRIEF.md: Project status).
  { id: "build-log", title: "Build log", fn: "CaseBuildLog", lens: null },
] as const;
