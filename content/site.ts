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
  /** A merge commit: its side branch joins the main line here; the message says so in text. */
  merge?: boolean;
};

/** Hobbies (BRIEF.md: Hobbies). */
export type Achievement = {
  id: string;
  title: string;
  date: string;
  description: string;
  photo?: string;
  alt?: string;
  link?: { label: string; href: string };
  stats?: { label: string; value: string }[];
  location?: { name: string; lat: number; lon: number };
};
export type Hobby = { id: string; name: string; description: string; since?: string; achievements: Achievement[] };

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
      intro: "The same five steps on every project, in this order.",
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

  certifications: [
    { name: "Placeholder: Certification name", issuer: "Placeholder: Issuer", status: "earned", date: "2026-06" },
    { name: "Placeholder: Certification name", issuer: "Placeholder: Issuer", status: "in-progress", date: "2027-03" },
  ] as { name: string; issuer: string; status: "earned" | "in-progress"; date: string }[],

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

  /** Detection coverage: shows Coming soon until coverageStatus is "live" (data below is placeholder). */
  attackCoverage: {
    coverageStatus: "coming-soon",
    comingSoon: {
      documents: "Which MITRE ATT&CK techniques my detection lab catches: detected, partial or not yet, with a link to each detection rule.",
      planned: [{ name: "Detection lab", text: "Wazuh and Sigma rules tested against real attack simulations." }],
    },
    placeholder: true,
    tactics: [
      {
        id: "TA0001",
        name: "Initial Access",
        techniques: [
          { id: "T1078", name: "Valid Accounts", state: "partial" },
          { id: "T1190", name: "Exploit Public-Facing Application", state: "not-yet" },
        ],
      },
      {
        id: "TA0006",
        name: "Credential Access",
        techniques: [
          { id: "T1110", name: "Brute Force", state: "detected", rule: "https://github.com/" },
          { id: "T1003", name: "OS Credential Dumping", state: "not-yet" },
        ],
      },
      {
        id: "TA0007",
        name: "Discovery",
        techniques: [{ id: "T1046", name: "Network Service Discovery", state: "detected", rule: "https://github.com/" }],
      },
    ],
  } satisfies AttackCoverage as AttackCoverage,

  /** Practice platforms (DESIGN.md: Practice). [PLACEHOLDER] values until real. */
  practice: [
    { platform: "TryHackMe", rank: "[PLACEHOLDER] Top 5%", completed: "[PLACEHOLDER] 120 rooms", asOf: "2026-12", href: "https://tryhackme.com/" },
    { platform: "HackTheBox", rank: "[PLACEHOLDER] Hacker", completed: "[PLACEHOLDER] 30 machines", asOf: "2026-12", href: "https://www.hackthebox.com/" },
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

  process: [
    { step: "Research", text: "Placeholder: talk to the people who will use it, and read what already exists." },
    { step: "Design", text: "Placeholder: sketch the flows, then the interface, then test it with users." },
    { step: "Build", text: "Placeholder: ship small, typed, tested increments." },
    { step: "Secure", text: "Placeholder: threat-model the design and harden what ships." },
    { step: "Test", text: "Placeholder: test with real users, assistive technology and an attacker's mindset." },
  ],

  toolbox: [
    { area: "Design", tools: ["Placeholder: Figma", "Placeholder: FigJam", "Placeholder: Protopie"] },
    { area: "Frontend", tools: ["Placeholder: TypeScript", "Placeholder: React", "Placeholder: Next.js", "Placeholder: Tailwind CSS"] },
    { area: "Backend", tools: ["Placeholder: Node.js", "Placeholder: PostgreSQL", "Placeholder: Redis"] },
    { area: "Infrastructure", tools: ["Placeholder: Linux", "Placeholder: Docker", "Placeholder: Terraform", "Placeholder: AWS"] },
    { area: "Security", tools: ["Placeholder: Burp Suite", "Placeholder: Nmap", "Placeholder: Wireshark", "Placeholder: Metasploit"] },
  ],

  about: {
    bio: [
      "Placeholder: two or three sentences about who you are and what you work on.",
      "Placeholder: one sentence on how design, engineering and security connect in your work.",
    ],
    photoAlt: "Placeholder: Portrait of Boaz King",
    lookingFor: "Placeholder: the roles or projects you are looking for, and where you are based.",
    /** HEAD: what I'm doing now. */
    now: "Placeholder: what you are working on right now, in one or two sentences.",
    openTo: ["Placeholder: Full-time roles in product design and engineering", "Placeholder: Freelance projects", "Placeholder: Collaborations on security tooling"],
  },

  /** "git log of me", newest first (BRIEF.md: About). [PLACEHOLDER] until real milestones are added. */
  aboutLog: [
    {
      hash: "e41b7d0",
      date: "2026-09",
      message: "Merge: security into development",
      story: "Placeholder: how the security branch came back into everyday engineering work, and what changed in how you build.",
      added: ["Threat modelling", "Secure code review"],
      merge: true,
    },
    {
      hash: "9c02f6a",
      date: "2026-05",
      message: "[PLACEHOLDER] First CTF finished in the top 10%",
      story: "Placeholder: the challenge, what you learned from losing at it first, and what finally worked.",
      added: ["Burp Suite", "Linux privilege escalation"],
      lane: 1,
    },
    {
      hash: "5d8e310",
      date: "2026-01",
      message: "[PLACEHOLDER] Started on offensive security",
      story: "Placeholder: why you started, and the first thing you broke on purpose.",
      added: ["Nmap", "Wireshark"],
      lane: 1,
    },
    {
      hash: "a3f9c21",
      date: "2025-06",
      message: "[PLACEHOLDER] First homelab: old laptop running Ubuntu Server",
      story: "Placeholder: what the homelab ran, what broke, and what it taught you about the machines under your code.",
      photo: "placeholder",
      alt: "Placeholder: the homelab laptop on a shelf",
      added: ["Linux", "Docker", "Networking"],
    },
    {
      hash: "7b4d2e8",
      date: "2024-03",
      message: "Merge: design into development",
      story: "Placeholder: the moment design and code became one job for you.",
      added: ["React", "TypeScript"],
      merge: true,
    },
    {
      hash: "c18f9a4",
      date: "2023-08",
      message: "[PLACEHOLDER] Shipped a first web app",
      story: "Placeholder: what it was, who used it, and what you would do differently.",
      added: ["JavaScript", "Git"],
      lane: 1,
    },
    {
      hash: "0f3a6b9",
      date: "2021-10",
      message: "[PLACEHOLDER] First design job",
      story: "Placeholder: the role, the team, and the first product you designed end to end.",
      added: ["Figma", "User research"],
    },
  ] satisfies AboutCommit[] as AboutCommit[],

  /**
   * Hobbies, "Off duty" (BRIEF.md: Hobbies). Each hobby holds its achievements;
   * located ones become pins on the map. [PLACEHOLDER] until real ones are added.
   */
  hobbies: [
    {
      id: "hiking",
      name: "Hiking",
      description: "Placeholder: what hiking is for you, and the kind of routes you go for.",
      since: "2015",
      achievements: [
        {
          id: "hermon-summit",
          title: "[PLACEHOLDER] Winter ascent of Mount Hermon",
          date: "2025-02",
          description: "Placeholder: the route, the weather, and the moment you nearly turned back. Two to four sentences.",
          photo: "placeholder",
          alt: "Placeholder: the snowy ridge below the summit",
          stats: [
            { label: "Distance", value: "14 km" },
            { label: "Ascent", value: "1,250 m" },
          ],
          location: { name: "Mount Hermon", lat: 33.416, lon: 35.857 },
        },
        {
          id: "red-canyon",
          title: "[PLACEHOLDER] The Red Canyon loop at dawn",
          date: "2023-11",
          description: "Placeholder: why this short canyon walk was worth the drive, and what the light did to the rock.",
          stats: [{ label: "Distance", value: "6 km" }],
          location: { name: "Red Canyon", lat: 29.733, lon: 34.917 },
        },
      ],
    },
    {
      id: "freediving",
      name: "Freediving",
      description: "Placeholder: what you like about one breath and a long way down.",
      since: "2019",
      achievements: [
        {
          id: "north-beach-depth",
          title: "[PLACEHOLDER] First 30 m dive",
          date: "2024-06",
          description: "Placeholder: the training block before it, the dive itself, and what you changed afterwards.",
          stats: [
            { label: "Depth", value: "30 m" },
            { label: "Dive time", value: "1:42" },
          ],
          location: { name: "North Beach, Eilat", lat: 29.553, lon: 34.957 },
        },
        {
          id: "blue-hole",
          title: "[PLACEHOLDER] The Blue Hole arch",
          date: "2022-10",
          description: "Placeholder: the plan, the safety diver, and the view through the arch.",
          link: { label: "Placeholder: dive log on a diving site", href: "#" },
          location: { name: "Blue Hole, Dahab", lat: 28.572, lon: 34.537 },
        },
      ],
    },
    {
      id: "photography",
      name: "Film photography",
      description: "Placeholder: one camera, one lens, and the slow way of looking it forces on you.",
      achievements: [
        {
          id: "zine",
          title: "[PLACEHOLDER] A small printed zine",
          date: "2024-12",
          description: "Placeholder: what the zine collects, and who it went to. No place, so no pin.",
          stats: [
            { label: "Copies", value: "40" },
            { label: "Rolls shot", value: "12" },
          ],
        },
      ],
    },
  ] satisfies Hobby[] as Hobby[],

  /** Diff: then ↔ now. [PLACEHOLDER] */
  skillsThen: ["Figma", "User research", "Prototyping", "HTML and CSS", "Photoshop"],
  skillsNow: ["Figma", "User research", "Prototyping", "HTML and CSS", "TypeScript", "React", "Next.js", "Linux", "Docker", "Threat modelling", "Burp Suite"],

  contact: {
    email: "boaz@example.com", // Placeholder: real email
    links: [
      { label: "GitHub profile", href: "https://github.com/" }, // Placeholder: profile URL
      { label: "LinkedIn profile", href: "https://www.linkedin.com/" }, // Placeholder
      { label: "TryHackMe profile", href: "https://tryhackme.com/" }, // Placeholder
      { label: "HackTheBox profile", href: "https://www.hackthebox.com/" }, // Placeholder
    ],
    pgp: {
      fingerprint: "0000 0000 0000 0000 0000  0000 0000 0000 0000 0000", // Placeholder
      /** Link to the public key file; null hides the link until a real key is in /public (DESIGN.md: key card). */
      href: null as string | null,
    },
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
      "Placeholder: list any known issue here, with a workaround and planned fix date.",
      "Code panels may scroll horizontally inside the panel. Focus the panel and use the arrow keys to scroll.",
    ],
    tested: [
      { tech: "Placeholder: NVDA", browser: "Placeholder: Firefox", date: "Placeholder: 2026-11" },
      { tech: "Placeholder: VoiceOver (macOS)", browser: "Placeholder: Safari", date: "Placeholder: 2026-11" },
      { tech: "Placeholder: Keyboard only", browser: "Placeholder: Chrome, Edge", date: "Placeholder: 2026-11" },
    ],
    coordinator: {
      name: "Placeholder: Coordinator name",
      email: "accessibility@example.com", // Placeholder
      phone: "Placeholder: phone number",
    },
    responseTime: "Placeholder: We reply within 5 working days.",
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
