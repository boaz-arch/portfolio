/**
 * ALL site content lives here (BRIEF.md: Content).
 * Swap the placeholders for real material without touching components.
 *
 * Convention: any text that starts with "Placeholder:" or is wrapped in
 * [Placeholder: …] is not real yet and is shown on the page as a visible
 * placeholder. Do not remove the marker until the real content is in.
 */

import { locations, mapRest, workCity } from "./locations";
export type { Location } from "./locations";

export type Discipline = "design" | "development" | "systems" | "security";

export const disciplines: { id: Discipline; label: string }[] = [
  { id: "design", label: "Design" },
  { id: "development", label: "Development" },
  { id: "systems", label: "Systems" },
  { id: "security", label: "Security" },
];

export type FlowNode = { id: string; label: string; detail?: string; security?: boolean };
export type FlowEdge = { label?: string; security?: boolean };
export type FlowDiagram = {
  id: string;
  title: string;
  summary: string;
  description: string;
  nodes: FlowNode[];
  /** edges[i] connects nodes[i] → nodes[i + 1] */
  edges: FlowEdge[];
  /** Optional dashed return path from the last node back to the first */
  response?: string;
  group?: { label: string; from: number; to: number };
};

export type CodeSample = { title: string; language: string; code: string };

export type CaseStudy = {
  lead: string;
  meta: { label: string; value: string }[];
  problem: string[];
  decisions: { title: string; decision: string; rejected: string; why: string }[];
  built: { prose: string[]; stack: string[]; code: CodeSample[] };
  architecture: FlowDiagram;
  security: {
    threats: { asset: string; threat: string; likelihood: string; mitigation: string }[];
    protections: string[];
    testing: string[];
    note?: string;
  };
  outcome: { metric: string; before: string; after: string; method: string }[];
};

/** The six levels of the Systems stack, top to bottom (BRIEF.md: Descend the stack). */
export type StackLevel = "internet" | "edge" | "network" | "host" | "containers" | "os";
export const stackLevels: { id: StackLevel; label: string }[] = [
  { id: "internet", label: "Internet" },
  { id: "edge", label: "Edge" },
  { id: "network", label: "Network" },
  { id: "host", label: "Host" },
  { id: "containers", label: "Containers" },
  { id: "os", label: "OS" },
];

/** Coming soon (DESIGN.md: Coming soon panel): what will be documented, and the work planned for it (plain text, not project records). */
export type ComingSoon = { documents: string; planned: { name: string; text: string }[] };

/** One Systems level (BRIEF.md: Descend the stack). Switch levelStatus to "live" when its content is ready. */
export type SystemsLevel = {
  id: StackLevel;
  depth: number;
  name: string;
  /** "the machines everything runs on" (after "Level 4 · Host: ") */
  description: string;
  levelStatus: "coming-soon" | "live";
  comingSoon: ComingSoon;
};

/** A stop on "Trace a request" (this site's live path), tagged with the level it belongs to. */
export type TraceStop = { level: StackLevel; title: string; text: string };

/** Security write-ups (DESIGN.md: The vault → Write-ups). Words in `redact` start hidden under bars until "Declassify". */
export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type Writeup = StatusFields & {
  id: string;
  title: string;
  date: string;
  target: string;
  scope: string;
  summary: string;
  findings: { title: string; severity: Severity; text: string }[];
  redact: string[];
  href?: string;
};

/** MITRE ATT&CK detection coverage (DESIGN.md: Detection coverage). */
export type CoverageState = "detected" | "partial" | "not-yet";
export type AttackCoverage = {
  coverageStatus: "coming-soon" | "live";
  comingSoon: ComingSoon;
  placeholder: boolean;
  tactics: { id: string; name: string; techniques: { id: string; name: string; state: CoverageState; rule?: string }[] }[];
};

/** What each /work lens shows for a project. A missing lens shows "Not part of this project". */
export type ProjectLenses = {
  design?: { alt: string; image?: string };
  code?: { title: string; code: string } | { stack: string[] };
  systems?: FlowDiagram;
  security?: { threat: string; protection: string };
};

/**
 * Project status (BRIEF.md: Project status). Shipped shows normally; in progress
 * shows a badge and a build log; planned is hidden from visitors (shown only with
 * NEXT_PUBLIC_SHOW_PLANNED=1 in local builds).
 */
export type Status = "planned" | "in-progress" | "shipped";
export type Progress = { current: number; total: number; unit: "week" | "stage" };
export type BuildLogEntry = { date: string; text: string };
export type StatusFields = {
  status: Status;
  progress?: Progress;
  startedAt?: string;
  shippedAt?: string;
  buildLog?: BuildLogEntry[];
};

export type Project = StatusFields & {
  slug: string;
  title: string;
  summary: string;
  outcome: string;
  tags: Discipline[];
  role: string;
  year: string;
  screenshotAlt: string;
  lenses: ProjectLenses;
  stackLevels: StackLevel[];
  primaryLevel?: StackLevel;
  caseStudy?: CaseStudy;
  /** Its pin on the Work city map (a neighbourhood or landmark inside workCity.bbox). */
  cityLocation?: CityLocation;
};

/** A place on the Work city map (BRIEF.md: Work as a city map → Places). */
export type CityLocation = { name: string; lat: number; lon: number };

/** About: one milestone in "git log of me" (BRIEF.md: About). Hashes and dates are labels, not real commits. */
export type AboutCommit = {
  hash: string;
  date: string;
  message: string;
  story: string;
  /** Path under /public, or "placeholder" for a marked placeholder frame. */
  photo?: string;
  alt?: string;
  added: string[];
  /** 0 = main line, 1 = a side branch (drawn on the rail). */
  lane?: 0 | 1;
  /** A merge commit: its side branch joins the main line here. The merge line says so in text ("Merge: hands-on IT into Computer Science"). */
  merge?: string;
  /** An optional link, named by its destination. */
  link?: { label: string; href: string };
};

/** Hobbies (BRIEF.md: Hobbies). */
/** A hike's line on the trail map (BRIEF.md: Hobbies → Trail map). Baked by scripts/bake-trails.mjs into public/geo/trails/<id>.json. */
export type Route = {
  id: string;
  source: "osm" | "gpx";
  start: { name: string; lat: number; lon: number };
  end: { name: string; lat: number; lon: number };
};
export type Completion = { time: string; with: string; fastest?: boolean };
export type Achievement = {
  id: string;
  title: string;
  /** Sort key and <time> (newest first; equal dates keep content order). */
  date: string;
  /** Shown instead of the date when it spans years ("2025–2026"). */
  period?: string;
  description?: string;
  photo?: string;
  alt?: string;
  link?: { label: string; href: string };
  stats?: { label: string; value: string }[];
  location?: { name: string; lat: number; lon: number };
  route?: Route;
  completions?: Completion[];
};
export type Hobby = {
  id: string;
  name: string;
  description: string;
  since?: string;
  specialties?: string[];
  /** What's next (shown as a "Next up" line, not an achievement); a route draws as a planned line. */
  next?: { text: string; route?: Route };
  achievements: Achievement[];
};

/** Work experience (BRIEF.md: Systems → content model). No case study page; it expands in place on /work. */
export type Experience = {
  id: string;
  role: string;
  organisation: string;
  period: string;
  summary: string;
  whatIDid: string[];
  tools: string[];
  stackLevels: StackLevel[];
  primaryLevel?: StackLevel;
  nodeId?: string;
  link?: { label: string; href: string };
  /** Its square pin on the Work city map. */
  cityLocation?: CityLocation;
};


/** Toolbox (BRIEF.md: About), grouped by area. Also the "Now" side of About's diff. */
const toolbox = [
  { area: "Languages", tools: ["C", "C++", "Assembly", "Python", "Java", "JavaScript", "Kotlin", "Rust", "TypeScript", "SQL (MySQL)", "Bash"] },
  { area: "Web and mobile", tools: ["HTML", "CSS", "Flutter", "Android SDK", "Android services (VpnService, AccessibilityService, DevicePolicyManager)"] },
  { area: "Backend", tools: ["Node.js", "REST APIs", "Databases", "PostgreSQL", "Google Cloud"] },
  { area: "Systems", tools: ["Linux and Windows administration", "Docker", "Virtual machines", "Microcontrollers"] },
  { area: "Networking", tools: ["Routers and switches", "Firewalls", "VPNs", "Wireshark", "nmap"] },
  { area: "Security", tools: ["Wazuh (SIEM)", "Sysmon", "Detection engineering", "MITRE ATT&CK", "Log analysis", "Encrypted DNS bypass protection", "ECDSA-signed tokens", "On-device privacy design"] },
  { area: "Hardware", tools: ["CCTV and security camera systems"] },
  {
    area: "Ways of working",
    tools: ["AI-assisted development (Claude Opus for planning and review, Sonnet for implementation)", "Spec writing", "Code review", "Testing on real devices"],
  },
];

export const site = {
  name: "Boaz King",
  tagline: "I design, build and secure digital products",
  description:
    "Portfolio of Boaz King: UX/UI design, frontend and full-stack development, systems and infrastructure, and cybersecurity.",
  url: "https://example.com", // Placeholder: canonical domain
  lastUpdated: "2026-11-23",
  lang: "en",

  /** The CV is always one plain link away (BRIEF.md: must-haves). */
  cv: {
    href: "/files/cv.pdf",
    size: "1 KB", // Placeholder file; update when the real CV is added
    placeholder: true,
  },

  /** Home is the world map with the section menu (BRIEF.md: Home). */
  home: {
    howItWorksTitle: "How this site works",
    howItWorks: [
      "Each section is a real place on the map: Work, Security, Systems, About, Hobbies and Contact. Pick one from the menu and the map flies there.",
      "The Inspect buttons show how any page is built, from its grid and type to its code and the servers behind it.",
      "The terminal is a shortcut to everything: my CV, GitHub, contact details and projects.",
      "And the Security page hides a challenge. Break in, and you get my CV.",
    ],
  },

  /** Field coordinates: edit the places in content/locations.ts. */
  locations,
  mapRest,
  /** Work city map: edit in content/locations.ts, then re-bake (scripts/bake-city.mjs). */
  workCity,


  sections: {
    work: {
      title: "Selected work",
      intro: "Projects across design, development, systems and security. Filter by discipline.",
    },
    security: {
      title: "Security work",
      intro: "Capture-the-flag challenges, lab write-ups, research and certifications.",
    },
    systems: {
      title: "Systems and infrastructure",
      intro: "The machines and networks I run, from a homelab to cloud deployments.",
    },
    process: {
      title: "How I work",
      intro: "The same six steps on every project, in this order.",
    },
    toolbox: {
      title: "Toolbox",
      intro: "What I use day to day, grouped by area.",
    },
    about: { title: "About" },
    contact: {
      title: "Contact",
      intro: "Email is the fastest way to reach me.",
    },
  },

  /** Work experience, listed on /work under the projects. [PLACEHOLDER] until real roles are added. */
  experiences: [
    {
      id: "experience-one",
      role: "[PLACEHOLDER] Role title",
      organisation: "[PLACEHOLDER] Organisation",
      period: "2023 – 2025",
      summary: "Placeholder: one line on what the role was for.",
      whatIDid: ["Placeholder: something I did and what it changed.", "Placeholder: a second thing, with its result."],
      tools: ["Placeholder tool", "Placeholder tool"],
      stackLevels: ["host"],
      cityLocation: { name: "Mount Pleasant", lat: 11.167, lon: -60.7929 }, // [PLACEHOLDER place]
    },
    {
      id: "experience-two",
      role: "[PLACEHOLDER] Role title",
      organisation: "[PLACEHOLDER] Organisation",
      period: "2021 – 2023",
      summary: "Placeholder: one line on what the role was for.",
      whatIDid: ["Placeholder: something I did and what it changed."],
      tools: ["Placeholder tool"],
      stackLevels: ["network"],
      cityLocation: { name: "Lowlands", lat: 11.1567, lon: -60.782 }, // [PLACEHOLDER place]
    },
  ] as Experience[],
  projects: [
    {
      slug: "placeholder-project-one",
      cityLocation: { name: "Buccoo", lat: 11.1829, lon: -60.803 }, // [PLACEHOLDER place]
      status: "shipped",
      shippedAt: "2026-10-01",
      title: "Placeholder: Project one",
      summary: "Placeholder: one line on what this product does and who it is for.",
      outcome: "Placeholder: one-line outcome with a number.",
      tags: ["design", "development", "security"],
      role: "Placeholder: Lead designer and engineer",
      year: "2026",
      screenshotAlt: "Placeholder: describe what the screenshot shows",
      stackLevels: ["edge", "containers"],
      primaryLevel: "containers",
      lenses: {
        design: { alt: "Placeholder: main screen of Project one, describe what it shows" },
        code: {
          title: "Placeholder: middleware/rate-limit.ts",
          code: `export function rateLimit(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const hits = (store.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) return { allowed: false };
  store.set(key, [...hits, now]);
  return { allowed: true };
}`,
        },
        systems: {
          id: "lens-p1",
          title: "Placeholder: Project one, mini architecture",
          summary: "Placeholder: browser to CDN to app server to database.",
          description: "Placeholder: browser to CDN to app server to database.",
          nodes: [
            { id: "b", label: "Browser" },
            { id: "c", label: "CDN", security: true },
            { id: "a", label: "App" },
            { id: "d", label: "Database" },
          ],
          edges: [{ label: "HTTPS" }, { label: "Forward" }, { label: "Query" }],
        },
        security: {
          threat: "Placeholder: credential stuffing against user accounts.",
          protection: "Placeholder: rate limiting plus breached-password checks.",
        },
      },
      caseStudy: {
        lead: "Placeholder: one or two sentences on the outcome this project delivered.",
        meta: [
          { label: "Role", value: "Placeholder: Design, frontend, infrastructure" },
          { label: "Timeline", value: "Placeholder: 12 weeks" },
          { label: "Team", value: "Placeholder: 3 people" },
          { label: "Stack", value: "Placeholder: Next.js, PostgreSQL, Docker" },
        ],
        problem: [
          "Placeholder: what was broken or missing, for whom, and how you knew.",
          "Placeholder: the constraint that made it hard (time, budget, legacy, compliance).",
        ],
        decisions: [
          {
            title: "Placeholder: First design decision",
            decision: "Placeholder: what you chose.",
            rejected: "Placeholder: the alternative you rejected.",
            why: "Placeholder: the evidence that settled it.",
          },
          {
            title: "Placeholder: Second design decision",
            decision: "Placeholder: what you chose.",
            rejected: "Placeholder: the alternative you rejected.",
            why: "Placeholder: the evidence that settled it.",
          },
        ],
        built: {
          prose: [
            "Placeholder: how the system is put together, in two or three sentences.",
            "Placeholder: the most interesting engineering problem and how you solved it.",
          ],
          stack: ["Placeholder: Framework", "Placeholder: Database", "Placeholder: Hosting", "Placeholder: CI/CD"],
          code: [
            {
              title: "Placeholder: middleware/rate-limit.ts",
              language: "ts",
              code: `// Placeholder: replace with a real excerpt from this project.
export function rateLimit(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const hits = (store.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) return { allowed: false, retryAfter: windowMs - (now - hits[0]) };
  store.set(key, [...hits, now]);
  return { allowed: true };
}`,
            },
          ],
        },
        architecture: {
          id: "case-architecture",
          title: "Placeholder: Project one architecture",
          summary: "Placeholder: requests pass through a CDN with TLS, an app server and a database.",
          description:
            "Placeholder: a browser request reaches the CDN, which terminates TLS and forwards to the application server. The server reads and writes the database and returns the response through the CDN.",
          nodes: [
            { id: "browser", label: "Browser" },
            { id: "cdn", label: "CDN edge", detail: "TLS 1.3", security: true },
            { id: "app", label: "App server", detail: "Placeholder" },
            { id: "auth", label: "Auth check", detail: "Placeholder", security: true },
            { id: "db", label: "Database", detail: "Placeholder" },
          ],
          edges: [{ label: "HTTPS" }, { label: "Forward" }, { label: "Session" }, { label: "Query" }],
          response: "Response",
          group: { label: "Placeholder: Private network", from: 2, to: 4 },
        },
        security: {
          threats: [
            {
              asset: "Placeholder: User accounts",
              threat: "Placeholder: Credential stuffing",
              likelihood: "Placeholder: High",
              mitigation: "Placeholder: Rate limiting and breached-password check",
            },
            {
              asset: "Placeholder: Customer data",
              threat: "Placeholder: SQL injection",
              likelihood: "Placeholder: Medium",
              mitigation: "Placeholder: Parameterised queries, least-privilege DB role",
            },
            {
              asset: "Placeholder: Session tokens",
              threat: "Placeholder: Cross-site scripting",
              likelihood: "Placeholder: Medium",
              mitigation: "Placeholder: CSP, HttpOnly cookies, output encoding",
            },
          ],
          protections: [
            "Placeholder: HTTPS everywhere with HSTS preload.",
            "Placeholder: Content-Security-Policy with no third-party scripts.",
            "Placeholder: Secrets in a vault, rotated every 90 days.",
          ],
          testing: [
            "Placeholder: what you tested (OWASP ASVS level, scope).",
            "Placeholder: which tools you used and what they found.",
            "Placeholder: what you fixed and how you verified the fix.",
          ],
          note: "Placeholder: one security finding worth calling out, and how it was resolved.",
        },
        outcome: [
          { metric: "Placeholder: Task completion time", before: "[Placeholder: metric]", after: "[Placeholder: metric]", method: "Placeholder: how it was measured" },
          { metric: "Placeholder: Lighthouse performance", before: "[Placeholder: metric]", after: "[Placeholder: metric]", method: "Placeholder: how it was measured" },
          { metric: "Placeholder: Critical vulnerabilities", before: "[Placeholder: metric]", after: "[Placeholder: metric]", method: "Placeholder: how it was measured" },
        ],
      },
    },
    {
      slug: "placeholder-project-two",
      cityLocation: { name: "Bon Accord", lat: 11.155, lon: -60.8245 }, // [PLACEHOLDER place]
      status: "shipped",
      shippedAt: "2026-06-15",
      title: "Placeholder: Project two",
      summary: "Placeholder: one line on a design-led project.",
      outcome: "Placeholder: one-line outcome with a number.",
      tags: ["design"],
      role: "Placeholder: Product designer",
      year: "2025",
      screenshotAlt: "Placeholder: describe what the screenshot shows",
      stackLevels: [],
      lenses: {
        design: { alt: "Placeholder: wireframe of Project two's main flow, describe it" },
      },
    },
    {
      slug: "placeholder-project-three",
      cityLocation: { name: "Mount Irvine", lat: 11.1863, lon: -60.794 }, // [PLACEHOLDER place]
      status: "shipped",
      shippedAt: "2026-03-20",
      title: "Placeholder: Project three",
      summary: "Placeholder: one line on a full-stack build.",
      outcome: "Placeholder: one-line outcome with a number.",
      tags: ["development", "systems"],
      role: "Placeholder: Full-stack developer",
      year: "2025",
      screenshotAlt: "Placeholder: describe what the screenshot shows",
      stackLevels: ["host", "containers", "os"],
      primaryLevel: "os",
      lenses: {
        code: { stack: ["Placeholder: TypeScript", "Placeholder: Node.js", "Placeholder: PostgreSQL", "Placeholder: Docker"] },
        systems: {
          id: "lens-p3",
          title: "Placeholder: Project three, mini architecture",
          summary: "Placeholder: reverse proxy to API container to database.",
          description: "Placeholder: reverse proxy to API container to database.",
          nodes: [
            { id: "p", label: "Proxy", security: true },
            { id: "a", label: "API" },
            { id: "d", label: "Database" },
          ],
          edges: [{ label: "TLS" }, { label: "Query" }],
        },
      },
    },
    {
      slug: "placeholder-project-four",
      cityLocation: { name: "Crown Point", lat: 11.1589, lon: -60.8346 }, // [PLACEHOLDER place]
      status: "in-progress",
      progress: { current: 3, total: 4, unit: "week" },
      startedAt: "2026-11-16",
      buildLog: [
        { date: "2026-12-07", text: "Placeholder: what got finished this week, in one or two lines." },
        { date: "2026-11-30", text: "Placeholder: a decision made or a problem solved." },
        { date: "2026-11-23", text: "Placeholder: first working version of the core piece." },
        { date: "2026-11-16", text: "Placeholder: started; the goal and the plan in one line." },
      ],
      title: "Placeholder: Project four",
      summary: "Placeholder: one line on an infrastructure project.",
      outcome: "Placeholder: one-line outcome with a number.",
      tags: ["systems", "security"],
      role: "Placeholder: Infrastructure engineer",
      year: "2024",
      screenshotAlt: "Placeholder: describe what the screenshot shows",
      stackLevels: ["internet", "network", "host"],
      primaryLevel: "network",
      lenses: {
        systems: {
          id: "lens-p4",
          title: "Placeholder: Project four, mini architecture",
          summary: "Placeholder: WAN to firewall to VLANs to hosts.",
          description: "Placeholder: WAN to firewall to VLANs to hosts.",
          nodes: [
            { id: "w", label: "WAN" },
            { id: "f", label: "Firewall", security: true },
            { id: "v", label: "VLANs" },
            { id: "h", label: "Hosts" },
          ],
          edges: [{ label: "Inbound" }, { label: "Filtered", security: true }, { label: "Trunk" }],
        },
        security: {
          threat: "Placeholder: lateral movement between segments.",
          protection: "Placeholder: default-deny firewall rules between VLANs.",
        },
      },
    },
    {
      slug: "placeholder-project-five",
      cityLocation: { name: "Canaan", lat: 11.1587, lon: -60.8103 }, // [PLACEHOLDER place]
      status: "planned",
      title: "Placeholder: Project five",
      summary: "Placeholder: one line on a security assessment.",
      outcome: "Placeholder: one-line outcome with a number.",
      tags: ["security"],
      role: "Placeholder: Security tester",
      year: "2024",
      screenshotAlt: "Placeholder: describe what the screenshot shows",
      stackLevels: ["edge", "network"],
      primaryLevel: "edge",
      lenses: {
        security: {
          threat: "Placeholder: exposed admin panel behind a weak WAF rule.",
          protection: "Placeholder: admin moved behind VPN, WAF rule tightened.",
        },
      },
    },
  ] satisfies Project[] as Project[],

  securityWork: [
    {
      title: "Placeholder: CTF challenge name",
      kind: "CTF",
      date: "2026-09",
      platform: "Placeholder: HackTheBox",
      summary: "Placeholder: what the challenge was.",
      approach: "Placeholder: how you approached it.",
      tools: "Placeholder: tools used",
      takeaway: "Placeholder: what you learned.",
      writeup: { title: "Placeholder: Write-up title", href: "#" },
    },
    {
      title: "Placeholder: Lab write-up name",
      kind: "Lab",
      date: "2026-06",
      platform: "Placeholder: TryHackMe",
      summary: "Placeholder: what the lab covered.",
      approach: "Placeholder: how you approached it.",
      tools: "Placeholder: tools used",
      takeaway: "Placeholder: what you learned.",
      writeup: { title: "Placeholder: Write-up title", href: "#" },
    },
    {
      title: "Placeholder: Research topic",
      kind: "Research",
      date: "2026-02",
      platform: "Placeholder: Personal research",
      summary: "Placeholder: what you investigated.",
      approach: "Placeholder: your method.",
      tools: "Placeholder: tools used",
      takeaway: "Placeholder: what you found.",
      writeup: { title: "Placeholder: Research note title", href: "#" },
    },
  ],

  /** Certifications: none yet. The section is hidden on /about and /security while this is empty. */
  certifications: [] as { name: string; issuer: string; status: "earned" | "in-progress"; date: string }[],

  /** Security page: write-ups, in the order shown. Planned ones are hidden (BRIEF.md: Project status). */
  writeups: [
    {
      id: "pentest-portfolio",
      title: "Pentesting this portfolio",
      status: "in-progress",
      progress: { current: 1, total: 4, unit: "stage" },
      startedAt: "2026-12-01",
      date: "2026-12",
      target: "This site (boaz-king portfolio), production build",
      scope: "Every public route, the contact form API and the response headers. No third-party services.",
      summary: "[PLACEHOLDER] A black-box test of this site, then a white-box review of the code, with every finding fixed and re-tested.",
      findings: [
        { title: "[PLACEHOLDER] script-src allows 'unsafe-inline'", severity: "medium", text: "[PLACEHOLDER] Needed for prerendered pages; documented trade-off, mitigated by no user-controlled HTML." },
        { title: "[PLACEHOLDER] Contact form rate limiting", severity: "low", text: "[PLACEHOLDER] Burst requests were accepted from one address; fixed with a per-IP limit." },
      ],
      redact: ["unsafe-inline", "per-IP limit"],
    },
    {
      id: "juice-shop",
      title: "OWASP Juice Shop: 3 findings",
      status: "in-progress",
      progress: { current: 2, total: 3, unit: "stage" },
      startedAt: "2026-11-20",
      date: "2026-11",
      target: "OWASP Juice Shop, local Docker instance",
      scope: "The whole application, in a lab on my own machine.",
      summary: "[PLACEHOLDER] Three findings from the deliberately vulnerable shop, each with how it was found, the impact and the fix.",
      findings: [
        { title: "[PLACEHOLDER] SQL injection in login", severity: "critical", text: "[PLACEHOLDER] The email field reached the query unparameterised: admin login without a password." },
        { title: "[PLACEHOLDER] Stored XSS in product reviews", severity: "high", text: "[PLACEHOLDER] Review text was rendered as HTML for every visitor of the product page." },
      ],
      redact: ["unparameterised", "rendered as HTML"],
    },
    {
      id: "ssh-brute-force",
      title: "Attack and detect: SSH brute force",
      status: "planned",
      date: "2027-01",
      target: "Homelab Linux host",
      scope: "A brute-force attack from one lab VM against another, and the detection rule that catches it.",
      summary: "[PLACEHOLDER] Attack and detection side by side.",
      findings: [],
      redact: [],
    },
  ] satisfies Writeup[] as Writeup[],

  /** Detection coverage (live): what the Wazuh home SOC lab detects. The summary line is computed from this data. */
  attackCoverage: {
    coverageStatus: "live",
    comingSoon: {
      documents: "Which MITRE ATT&CK techniques my detection lab catches: detected, partial or not yet, with a link to each detection rule.",
      planned: [{ name: "Detection lab", text: "Wazuh and Sysmon rules tested against real attack simulations." }],
    },
    placeholder: false,
    tactics: [
      {
        id: "TA0001",
        name: "Initial Access",
        techniques: [
          { id: "T1078", name: "Valid Accounts", state: "not-yet" },
          { id: "T1190", name: "Exploit Public-Facing Application", state: "not-yet" },
        ],
      },
      {
        id: "TA0002",
        name: "Execution",
        techniques: [{ id: "T1059.001", name: "Command and Scripting Interpreter: PowerShell", state: "detected" }],
      },
      {
        id: "TA0005",
        name: "Defense Evasion",
        techniques: [{ id: "T1027", name: "Obfuscated Files or Information", state: "detected" }],
      },
      {
        id: "TA0006",
        name: "Credential Access",
        techniques: [
          { id: "T1110", name: "Brute Force", state: "not-yet" },
          { id: "T1003", name: "OS Credential Dumping", state: "not-yet" },
        ],
      },
      {
        id: "TA0007",
        name: "Discovery",
        techniques: [{ id: "T1046", name: "Network Service Discovery", state: "not-yet" }],
      },
    ],
  } satisfies AttackCoverage as AttackCoverage,

  /** Practice platforms (DESIGN.md: Practice). [PLACEHOLDER] values until real. */
  practice: [
    // TryHackMe and HackTheBox: not yet; add them here once the profiles exist.
    { platform: "CTFs", rank: "[PLACEHOLDER] 3 events", completed: "[PLACEHOLDER] Best: 12th of 400", asOf: "2026-11", href: "https://ctftime.org/" },
  ],

  systems: {
    diagram: {
      id: "homelab",
      title: "Homelab network",
      summary: "Placeholder: traffic from the internet passes a firewall, then a VLAN switch, to a virtualisation host running containers.",
      description:
        "Placeholder: inbound traffic is filtered by the firewall, segmented onto VLANs by the managed switch, and served by containers on a Proxmox host.",
      nodes: [
        { id: "internet", label: "Internet" },
        { id: "fw", label: "Firewall", detail: "Placeholder: OPNsense", security: true },
        { id: "switch", label: "Switch", detail: "Placeholder: VLANs" },
        { id: "host", label: "Host", detail: "Placeholder: Proxmox" },
        { id: "docker", label: "Containers", detail: "Placeholder: Docker" },
      ],
      edges: [{ label: "WAN" }, { label: "Filtered", security: true }, { label: "Trunk" }, { label: "Bridge" }],
      group: { label: "Placeholder: Home lab", from: 2, to: 4 },
    } satisfies FlowDiagram,
    items: [
      {
        title: "Placeholder: Homelab",
        kind: "Infrastructure",
        date: "Ongoing",
        platform: "Placeholder: Proxmox, OPNsense",
        summary: "Placeholder: what runs in the homelab and why.",
        approach: "Placeholder: how it is segmented and backed up.",
        tools: "Placeholder: Proxmox, OPNsense, WireGuard",
        takeaway: "Placeholder: what it taught you.",
      },
      {
        title: "Placeholder: Linux servers",
        kind: "Servers",
        date: "Ongoing",
        platform: "Placeholder: Debian, Ubuntu",
        summary: "Placeholder: what you administer.",
        approach: "Placeholder: hardening and patching routine.",
        tools: "Placeholder: Ansible, systemd, fail2ban",
        takeaway: "Placeholder: what it taught you.",
      },
      {
        title: "Placeholder: Cloud and Docker",
        kind: "Cloud",
        date: "2026",
        platform: "Placeholder: AWS, Docker",
        summary: "Placeholder: what you deploy and where.",
        approach: "Placeholder: infrastructure as code approach.",
        tools: "Placeholder: Terraform, Docker Compose",
        takeaway: "Placeholder: what it taught you.",
      },
    ],
  },

  /**
   * Systems levels (BRIEF.md: Descend the stack → Level status). All six are
   * coming soon; change levelStatus to "live" when a level's content is ready.
   */
  systemsLevels: [
    {
      id: "internet",
      depth: 1,
      name: "Internet",
      description: "where every request starts: domains, DNS and global routing",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "How this site is found on the internet: its domain, its DNS records and how it is deployed.",
        planned: [{ name: "This portfolio", text: "Domain, DNS and deployment." }],
      },
    },
    {
      id: "edge",
      depth: 2,
      name: "Edge",
      description: "where traffic is encrypted, filtered and cached before it reaches anything of mine",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "What protects this site at the edge: TLS, the Content Security Policy and the security headers, with their real grades.",
        planned: [
          { name: "This portfolio", text: "TLS, CSP and security headers, graded by securityheaders.com and Mozilla Observatory." },
          { name: "Zero-trust homelab", text: "Later: a private certificate authority and mutual TLS." },
        ],
      },
    },
    {
      id: "network",
      depth: 3,
      name: "Network",
      description: "how traffic is routed, segmented and watched inside the lab",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "The homelab network: the firewall, how it is split into segments, the VPN, and how attacks on it are detected.",
        planned: [
          { name: "Zero-trust homelab", text: "OPNsense, segmented VLANs and WireGuard." },
          { name: "Network intrusion detector", text: "A packet parser that detects port scans, ARP spoofing and DNS tunneling." },
        ],
      },
    },
    {
      id: "host",
      depth: 4,
      name: "Host",
      description: "the machines everything runs on",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "The machines under it all: how they are provisioned from code and hardened, with scores before and after.",
        planned: [
          {
            name: "Zero-trust homelab as code",
            text: "Proxmox provisioned with Terraform and Ansible, CIS hardening, Lynis and OpenSCAP scores before and after.",
          },
        ],
      },
    },
    {
      id: "containers",
      depth: 5,
      name: "Containers",
      description: "how services are isolated from each other and from the host",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "How isolation actually works underneath containers, built from scratch and then attacked.",
        planned: [
          { name: "Mini container runtime", text: "In Go or Rust: namespaces, cgroups, pivot_root, seccomp, and escape attempts against it." },
        ],
      },
    },
    {
      id: "os",
      depth: 6,
      name: "OS",
      description: "the kernel, users, permissions and services at the bottom of the stack",
      levelStatus: "coming-soon",
      comingSoon: {
        documents: "The operating system level: how processes, files, users and privileges fit together, and how a server is locked down.",
        planned: [
          { name: "Linux OS simulator", text: "Scheduler, virtual filesystem, users and permissions, sudo, cron and syscalls." },
          { name: "Server hardening", text: "A Linux server hardened step by step, with what each step defends against." },
        ],
      },
    },
  ] satisfies SystemsLevel[] as SystemsLevel[],

  /** Trace a request: a real request to this portfolio (DESIGN.md: Trace a request). */
  trace: [
    { level: "internet", title: "DNS lookup", text: "The browser asks DNS for this domain and gets the address of the nearest edge." },
    { level: "edge", title: "Edge and TLS", text: "Vercel's edge accepts the connection and completes the TLS handshake." },
    { level: "edge", title: "Security headers", text: "The response gets its Content Security Policy, HSTS and the other headers." },
    { level: "edge", title: "Next.js route", text: "The page was prerendered at build time, so the edge serves it from its cache." },
    { level: "edge", title: "Response", text: "The HTML, with its headers, travels back to the browser." },
  ] satisfies TraceStop[] as TraceStop[],

  /** How I work: six steps, in order (DESIGN.md: The workbench). */
  process: [
    { step: "Research", text: "Find the ways an idea could come to life." },
    { step: "Architect", text: "Plan and design the architecture." },
    { step: "Prototype", text: "Build a rough working version." },
    { step: "Design and refine", text: "Shape the design and improve the version." },
    { step: "Test every layer", text: "Each layer gets its own security test and code test." },
    { step: "Launch", text: "When I'm satisfied, it ships." },
  ],

  toolbox,

  about: {
    bio: ["Final-year Computer Science student at Azrieli College of Engineering, Jerusalem, graduating summer 2027. Building personal projects alongside my studies."],
    /** HEAD: what I'm doing now. */
    now: "Final-year Computer Science student at Azrieli College of Engineering, Jerusalem, graduating summer 2027. Building personal projects alongside my studies.",
    lookingFor: "A full-time role in cybersecurity, systems or backend development. Anywhere in Israel or remote.",
    languages: "Hebrew (native), English (native)",
  },

  /** "git log of me", newest first (BRIEF.md: About). Hashes are labels, not real commits. */
  aboutLog: [
    {
      hash: "f4a91c2",
      date: "2026",
      message: "Founded Angie: cross-platform content protection",
      story:
        "The idea started years ago in a conversation with a friend and now I'm the one building it: a privacy-first app that helps adults and families block unwanted content, with a voluntary commitment lock that makes it hard to remove during a period you choose. I lead the product and architecture, and I proved the risky parts first on a real phone: a Rust filter adding under 1 ms per lookup, and a Settings guard that blocked every removal attempt.",
      // link: the Angie case study on /work, once it exists
      added: ["Rust", "Android system services", "Product architecture", "Cryptographic signing (ECDSA)"],
    },
    {
      hash: "b83e0d7",
      date: "2026",
      message: "Built a home SOC lab with Wazuh",
      story:
        "A home Security Operations Center with Wazuh, Sysmon and Docker. I wrote my own detection rules for PowerShell abuse and Base64-encoded commands, mapped to MITRE ATT&CK, and a Python pipeline that emails me high-severity alerts, for example when a terminal is opened.",
      added: ["Wazuh", "Sysmon", "Detection engineering", "MITRE ATT&CK"],
    },
    {
      hash: "6c2f9a1",
      date: "2026",
      message: "Shipped Velhunt, a real-life hide-and-seek game",
      story: "Velhunt is live at velhunt.com, with App Store and Google Play releases coming soon.",
      link: { label: "velhunt.com", href: "https://velhunt.com" },
      added: [], // Velhunt's stack: to confirm
    },
    {
      hash: "d17b4e3",
      date: "2026",
      message: "From installs to apps, servers and networks at Livne Lavan",
      story:
        "I now design and deploy local networks, configure routers and switches, and manage servers and backups for private clients and religious institutions, including the Ratisbonne Monastery. I also built an Android visit-report app for the business.",
      added: ["Network design", "Server management", "Kotlin"],
    },
    {
      hash: "9e05c8b",
      date: "2025",
      message: "First OS simulator: a Unix shell in C",
      story:
        "I built a Unix shell from scratch in C with piping, job control, I/O redirection and signal handling, plus a virtual memory simulation with demand paging and FIFO replacement. In 2026 I rewrote and improved it.",
      added: ["C", "POSIX", "Memory management", "Process scheduling"],
    },
    {
      hash: "3a6d2f0",
      date: "2023",
      message: "Started Computer Science at Azrieli College of Engineering",
      merge: "Merge: hands-on IT into Computer Science",
      story:
        "I'd always liked the idea of hacking, but only when I started studying did I understand what it really means. I went deeper and fell in love with security and systems.",
      added: ["Algorithms & data structures", "Operating systems", "Low-level languages"],
    },
    {
      hash: "e2c7b19",
      date: "2022",
      message: "Back to Hapoel: fourth division while recovering from injury",
      story: "An injury slowed me down, so I returned to Hapoel and played in the fourth division while I recovered. I kept working throughout.",
      added: [],
    },
    {
      hash: "71f0a6d",
      date: "2021",
      message: "Loaned to Maccabi Shoham, men's third division",
      story: "I played professionally in the third division while working at Livne Lavan. Balancing both taught me to manage my time and energy.",
      added: ["Leadership under pressure"],
    },
    {
      hash: "c58d3e4",
      date: "2019",
      message: "First job at Livne Lavan: pulling cables, installing security cameras",
      story:
        "I grew up in a home full of tech: my dad is an IT specialist and the CEO of Livne Lavan. I started at the bottom, pulling cables, and was soon installing CCTV systems for clients across Jerusalem.",
      added: ["Cabling", "CCTV systems", "Basic networking", "Hardware"],
      lane: 1,
    },
    {
      hash: "0b9e7a5",
      date: "2016",
      message: "Joined Hapoel Jerusalem youth basketball",
      story: "I started playing in Hapoel Jerusalem's youth program. Basketball taught me discipline and how to perform under pressure as part of a team.",
      added: ["Discipline", "Teamwork"],
    },
  ] satisfies AboutCommit[] as AboutCommit[],

  /** Hobbies, "Off duty" (BRIEF.md: Hobbies). Hikes carry a route for the trail map (BRIEF.md: Hobbies → Trail map). */
  hobbies: [
    {
      id: "thru-hiking",
      name: "Thru-hiking",
      description:
        "I love the challenge and the freedom of the outdoors: getting to know new places and learning more about the land I live in and love. Sometimes it's just me; otherwise it's a trip I organized.",
      next: {
        text: "The full Israel National Trail in one go, right after graduation. I've already walked most of it in sections.",
        route: { id: "int", source: "osm", start: { name: "Eilat", lat: 29.5102, lon: 34.9224 }, end: { name: "Kibbutz Dan", lat: 33.2325, lon: 35.679 } },
      },
      achievements: [
        {
          id: "eilat-timna",
          title: "Eilat → Timna via the Israel National Trail",
          date: "2026",
          stats: [
            { label: "Distance", value: "54 km" },
            { label: "Time", value: "15 h" },
            { label: "Pack", value: "22 kg" },
            { label: "With", value: "A friend" },
          ],
          route: { id: "eilat-timna", source: "osm", start: { name: "Eilat", lat: 29.5102, lon: 34.9224 }, end: { name: "Timna Park", lat: 29.7781, lon: 34.9674 } },
        },
        {
          id: "sea-to-sea",
          title: "Sea to Sea: the Mediterranean to the Sea of Galilee",
          date: "2026",
          period: "2025–2026",
          stats: [
            { label: "Completed", value: "5 times" },
            { label: "Fastest", value: "16:08 h" },
          ],
          completions: [
            { time: "3 days", with: "Friends" },
            { time: "26 h", with: "Solo" },
            { time: "22 h", with: "Two friends" },
            { time: "21 h", with: "A friend" },
            { time: "16:08 h", with: "A friend", fastest: true },
          ],
          route: { id: "sea-to-sea", source: "osm", start: { name: "Achziv", lat: 33.0504, lon: 35.103 }, end: { name: "Sea of Galilee", lat: 32.8548, lon: 35.5322 } },
        },
        {
          id: "golan-trail",
          title: "Golan Trail",
          date: "2026",
          period: "2025–2026",
          stats: [{ label: "Completed", value: "3 times" }],
          completions: [
            { time: "5 days", with: "A friend" },
            { time: "6 days", with: "A group" },
            { time: "2 days", with: "A friend" },
          ],
          route: { id: "golan-trail", source: "osm", start: { name: "Mount Hermon", lat: 33.289, lon: 35.7616 }, end: { name: "Mevo Hama", lat: 32.699, lon: 35.6479 } },
        },
        {
          id: "jisr-tel-aviv",
          title: "Jisr az-Zarqa → Tel Aviv via the Israel National Trail",
          date: "2025",
          stats: [
            { label: "Time", value: "16 h" },
            { label: "With", value: "A friend" },
          ],
          route: { id: "jisr-tel-aviv", source: "osm", start: { name: "Jisr az-Zarqa", lat: 32.5356, lon: 34.9117 }, end: { name: "Tel Aviv", lat: 32.0992, lon: 34.7773 } },
        },
        {
          id: "tel-aviv-jerusalem",
          title: "Tel Aviv → Jerusalem via the Israel National Trail",
          date: "2024",
          stats: [
            { label: "Time", value: "4 days" },
            { label: "With", value: "Solo" },
          ],
          route: { id: "tel-aviv-jerusalem", source: "osm", start: { name: "Tel Aviv", lat: 32.0992, lon: 34.7773 }, end: { name: "Jerusalem", lat: 31.7645, lon: 35.1682 } },
        },
      ],
    },
    {
      id: "camping",
      name: "Camping",
      description: "Usually part of a hike, sometimes the whole point.",
      achievements: [],
    },
    {
      id: "cooking",
      name: "Cooking",
      description: "I love to cook, and I'm very good at it.",
      specialties: ["Desserts", "Lasagna"],
      achievements: [],
    },
    {
      id: "basketball",
      name: "Basketball",
      description: "A game I love to play; it will always be a passion of mine. I still play in the fourth division for fun.",
      achievements: [],
    },
  ] satisfies Hobby[] as Hobby[],

  /** Diff: then ↔ now. Now is the Toolbox plus what the work added. */
  skillsThen: ["Cabling", "CCTV installation", "Basic networking", "Basic hardware"],
  skillsNow: [...toolbox.flatMap((t) => t.tools), "Building and shipping apps", "Network and server administration", "Security monitoring", "Founding and leading a product (Angie)"],

  contact: {
    email: "boaz@livnelavan.com",
    /** Profiles shown on the key card, Home's "?" dialog and the terminal. LinkedIn, TryHackMe and HackTheBox: add them here once they exist. */
    links: [{ label: "GitHub profile", href: "https://github.com/boaz-arch" }],
    /** No PGP key yet: an empty fingerprint hides the row (DESIGN.md: key card). */
    pgp: {
      fingerprint: "",
      href: null as string | null,
    },
    replyTime: "I'll reply within a few days.",
  },

  accessibility: {
    standard: "WCAG 2.2 Level AA, which also satisfies Israeli Standard IS 5568",
    made: [
      "Every feature works with a keyboard alone, including the Inspect layers, filters and the terminal.",
      "Visible focus indicators with at least 3:1 contrast, never hidden under the sticky header.",
      "Text contrast of at least 4.5:1 in both dark and light themes, including accent colors.",
      "Pages reflow at 320px width and 200% zoom without horizontal scrolling.",
      "Every diagram has a title, a short description and a text version of the same flow.",
      "Screen readers hear toggle states, filter result counts and terminal output.",
      "Animations are removed when your system asks for reduced motion.",
    ],
    limitations: [
      "Code panels may scroll horizontally inside the panel. Focus the panel and use the arrow keys to scroll.",
    ],
    /** Only tests that really ran. Add screen reader tests here when they are done. */
    tested: [
      { tech: "axe-core automated checks (WCAG 2.2 AA rules), dark and light themes, 375px and 1440px", browser: "Chromium (Playwright)", date: "2026-12" },
      { tech: "Keyboard-only walkthroughs (scripted)", browser: "Chromium (Playwright)", date: "2026-12" },
    ],
    coordinator: {
      name: "Boaz King",
      email: "boaz@livnelavan.com",
      phone: null as string | null,
    },
    responseTime: "I'll reply within a few days.",
  },

  /**
   * System layer. The request-flow diagram describes the intended hosting;
   * provider names stay placeholders until the site is deployed. Header
   * values are never typed here: the System layer reads them live.
   */
  hosting: {
    requestFlow: {
      id: "request-flow",
      title: "How this site is served",
      summary: "A visitor's request is resolved by DNS, reaches a CDN edge that terminates TLS, and is served as static HTML with security headers.",
      description:
        "The visitor's browser looks up the domain, connects to the nearest CDN edge over TLS, and receives prerendered HTML from the static host. Security headers are attached to every response.",
      nodes: [
        { id: "visitor", label: "Visitor" },
        { id: "dns", label: "DNS", detail: "Placeholder: provider" },
        { id: "edge", label: "CDN edge", detail: "TLS termination", security: true },
        { id: "host", label: "Static host", detail: "Next.js build" },
      ],
      edges: [{ label: "Lookup" }, { label: "HTTPS", security: true }, { label: "Cache miss" }],
      response: "Response + headers",
    } satisfies FlowDiagram,
    checkedHeaders: [
      "Content-Security-Policy",
      "Strict-Transport-Security",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Cross-Origin-Opener-Policy",
      "X-Frame-Options",
    ],
  },

  terminal: {
    user: "boaz",
    host: "portfolio",
    whoami: "Boaz King. I design, build and secure digital products.",
  },
};

export type Site = typeof site;

/** True when a string is still placeholder content. */
export function isPlaceholder(text: string) {
  return /^Placeholder:|\[Placeholder/.test(text);
}

/** Two-digit project number from its order in site.projects ("01"). */
/** Planned items are shown only in local builds with NEXT_PUBLIC_SHOW_PLANNED=1. */
export const showPlanned = process.env.NEXT_PUBLIC_SHOW_PLANNED === "1";

/** Whether a visitor sees this item (BRIEF.md: Project status). */
export function isVisible(item: { status: Status }) {
  return item.status !== "planned" || showPlanned;
}

/** The projects a visitor sees, in content order. Every list, pager, pin and terminal command uses this. */
export function visibleProjects(): Project[] {
  return site.projects.filter(isVisible);
}

/** "01", "02", … counted among the visible projects only, so there are never gaps. "" if hidden. */
export function projectNumber(slug: string) {
  const i = visibleProjects().findIndex((p) => p.slug === slug);
  return i === -1 ? "" : String(i + 1).padStart(2, "0");
}

/** "In progress · week 3 of 4" (or "Planned"); null for shipped. */
export function statusText(item: StatusFields) {
  if (item.status === "shipped") return null;
  if (item.status === "planned") return "Planned";
  const p = item.progress;
  return p ? `In progress · ${p.unit} ${p.current} of ${p.total}` : "In progress";
}

/**
 * Every project has a case study page (DESIGN.md). Projects without written
 * content get the template filled with visibly marked placeholders.
 */
export function caseStudyFor(p: Project): CaseStudy {
  if (p.caseStudy) return p.caseStudy;
  const name = p.title.replace(/^Placeholder:s*/, "");
  return {
    lead: p.outcome,
    meta: [
      { label: "Role", value: p.role },
      { label: "Year", value: p.year },
      { label: "Team", value: "Placeholder: team size" },
      { label: "Stack", value: "Placeholder: main technologies" },
    ],
    problem: ["Placeholder: what was broken or missing, for whom, and how you knew."],
    decisions: [
      {
        title: "Placeholder: Key decision",
        decision: "Placeholder: what you chose.",
        rejected: "Placeholder: the alternative you rejected.",
        why: "Placeholder: the evidence that settled it.",
      },
    ],
    built: {
      prose: ["Placeholder: how it is put together, in two or three sentences."],
      stack: p.lenses.code && "stack" in p.lenses.code ? p.lenses.code.stack : ["Placeholder: main technologies"],
      code: p.lenses.code && "code" in p.lenses.code ? [{ title: p.lenses.code.title, language: "ts", code: p.lenses.code.code }] : [],
    },
    architecture: p.lenses.systems
      ? { ...p.lenses.systems, id: `arch-${p.slug}` }
      : {
          id: `arch-${p.slug}`,
          title: `Placeholder: ${name} architecture`,
          summary: "Placeholder: the main parts of the system and how a request moves through them.",
          description: "Placeholder: the main parts of the system and how a request moves through them.",
          nodes: [
            { id: "client", label: "Client" },
            { id: "service", label: "Service", detail: "Placeholder" },
            { id: "data", label: "Data store", detail: "Placeholder" },
          ],
          edges: [{ label: "Request" }, { label: "Query" }],
        },
    security: {
      threats: [
        {
          asset: "Placeholder: Main asset",
          threat: p.lenses.security?.threat ?? "Placeholder: Main threat",
          likelihood: "Placeholder: Likelihood",
          mitigation: p.lenses.security?.protection ?? "Placeholder: Mitigation",
        },
      ],
      protections: [p.lenses.security?.protection ?? "Placeholder: the main protection."],
      testing: ["Placeholder: how it was tested."],
    },
    outcome: [{ metric: "Placeholder: Main result", before: "[Placeholder: metric]", after: "[Placeholder: metric]", method: "Placeholder: how it was measured" }],
  };
}
