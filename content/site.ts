/**
 * ALL site content lives here (BRIEF.md: Content).
 * Swap the placeholders for real material without touching components.
 *
 * Convention: any text that starts with "Placeholder:" or is wrapped in
 * [Placeholder: …] is not real yet and is shown on the page as a visible
 * placeholder. Do not remove the marker until the real content is in.
 */

import { locations, mapRest, workCity } from "./locations";
import { coverageTactics } from "./attack-coverage.gen";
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
  /** Real links shown in the header (live site, repo, related pages). */
  links?: { label: string; href: string }[];
  /** The opening section's title; "Problem" by default. Empty `problem` leaves the section out. */
  problemTitle?: string;
  problem: string[];
  decisions?: { title: string; decision: string; rejected: string; why: string }[];
  built: { prose: string[]; lists?: { title: string; items: string[] }[]; stack: string[]; code: CodeSample[] };
  architecture?: FlowDiagram;
  security?: {
    blocks: { title: string; items: string[]; shield?: boolean }[];
    note?: string;
  };
  /** Measured results; shown as Outcome (shipped) or "Results so far" (in progress). */
  outcome?: { metric: string; result: string; method: string }[];
  /** When and on what the outcome was last measured. */
  tested?: { device: string; date?: string };
  /** Lessons learned (DESIGN.md: Case study sections): the lesson as a quote, then what went wrong and the fix. */
  lessons?: { quote: string; caption: string; columns: [string, string, string]; rows: [string, string, string][]; after?: string };
  next?: string[];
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
  /** What a live level shows (BRIEF.md: Live level content). */
  live?: LiveLevel;
};

/** A real component on a level's diagram. */
export type LevelNode = { id: string; label: string; role?: string };
/** Work shown at a level, with a line about this level. `title` names work without a page; `nodes` get "Has related work". */
export type LevelWork = { project?: string; experience?: string; title?: string; text: string; nodes?: string[] };
export type LiveLevel = {
  nodes: LevelNode[];
  /** Only relations stated in the content. */
  links?: { from: string; to: string; label?: string }[];
  work: { featured: LevelWork; also: LevelWork[] };
  /** Defaults to the node list. */
  whatLivesHere?: string;
  secure: string;
  tools: string[];
  /** Planned work at this level, as plain text. */
  next?: string;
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
  tactics: {
    id: string;
    name: string;
    /** `level`: highest custom rule level (Detected); `builtIn`: the built-in rule (Partial); `rule`: link to the rules on GitHub. */
    techniques: { id: string; name: string; state: CoverageState; rule?: string; level?: number; rules?: string[]; builtIn?: string }[];
  }[];
};

/** One app screen in a project's Screens gallery (BRIEF.md: Case study content). */
export type Screen = { src: string; alt: string; caption: string };

/** What each /work lens shows for a project. A missing lens shows "Not part of this project". */
export type ProjectLenses = {
  /** An image with alt text, app screens (the Screens gallery), or a text note until there is one ("Screenshots coming"). */
  design?: { alt?: string; image?: string; note?: string; images?: Screen[] };
  code?: { title: string; code: string } | { stack: string[] };
  systems?: FlowDiagram;
  security?: { threat: string; protection: string; /** Defaults: "Threat model", "Main protection". */ labels?: [string, string] };
};

/**
 * Project status (BRIEF.md: Project status). Shipped shows normally; in progress
 * shows a badge and a build log; planned is hidden from visitors (shown only with
 * NEXT_PUBLIC_SHOW_PLANNED=1 in local builds).
 */
export type Status = "planned" | "in-progress" | "shipped";
export type Progress = { current: number; total: number; unit: "week" | "stage" };
/** Dated entries list newest first; entries with a state are grouped under Done / In progress / Not started. */
export type BuildLogEntry = { date?: string; state?: "done" | "in-progress" | "not-started"; text: string };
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
  tags: Discipline[];
  role?: string;
  year: string;
  lenses: ProjectLenses;
  stackLevels: StackLevel[];
  primaryLevel?: StackLevel;
  caseStudy: CaseStudy;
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
  /** Its project on /work (same tab): "Case study: <title>". */
  project?: { slug: string; title: string };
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


/** SOC lab v2 (Home-SOC-Lab): rule 100501, verbatim from wazuh/rules/local_rules.xml. */
const SOC_RULE_100501 = String.raw`<rule id="100501" level="12">
  <if_sid>100500, 100506</if_sid>
  <field name="win.eventdata.commandLine" type="pcre2">(?i)\s(?:[-/]|–|—|―)e(?:c|n(?:c(?:o(?:d(?:e(?:d(?:c(?:o(?:m(?:m(?:a(?:n(?:d)?)?)?)?)?)?)?)?)?)?)?)?)?\s+\\*["']?([A-Za-z0-9+/=]{16,})</field>
  <description>Encoded PowerShell command</description>
  <mitre>
    <id>T1059.001</id>
    <id>T1027</id>
  </mitre>
</rule>`;

/** SOC lab v2 pipeline (Home-SOC-Lab README: Architecture). */
const SOC_ARCHITECTURE: FlowDiagram = {
  id: "arch-soc",
  title: "Home SOC lab pipeline",
  summary: "Windows 11 endpoint, Wazuh agent, wazuh-docker single-node on Ubuntu, custom rules, email alerts.",
  description:
    "A Windows 11 endpoint (Sysmon 15.21, PowerShell Script Block Logging 4104, Defender and Sophos events) sends events through the Wazuh agent 4.14.11 over 1514/tcp to wazuh-docker single-node on Ubuntu (manager, indexer, dashboard on 127.0.0.1). Custom rules raise alerts; a native email integration sends them through Gmail (STARTTLS, certificate verified), and cron sends a daily digest.",
  nodes: [
    { id: "endpoint", label: "Windows 11", detail: "Sysmon 15.21, script block logs, Defender, Sophos" },
    { id: "agent", label: "Wazuh agent", detail: "4.14.11" },
    { id: "manager", label: "Wazuh manager", detail: "Indexer, dashboard on 127.0.0.1" },
    { id: "rules", label: "Custom rules", detail: "36, mapped to ATT&CK", security: true },
    { id: "email", label: "Email", detail: "Gmail, STARTTLS; daily digest by cron" },
  ],
  edges: [{}, { label: "1514/tcp" }, {}, {}],
  group: { label: "wazuh-docker on Ubuntu", from: 2, to: 3 },
};

/** Toolbox (BRIEF.md: About), grouped by area. Also the "Now" side of About's diff. */
const toolbox = [
  { area: "Languages", tools: ["C", "C++", "Assembly", "Python", "Java", "JavaScript", "Kotlin", "Rust", "TypeScript", "Dart", "SQL (MySQL)", "Bash"] },
  { area: "Web and mobile", tools: ["HTML", "CSS", "Flutter", "Android SDK", "Android services (VpnService, AccessibilityService, DevicePolicyManager)"] },
  { area: "Backend", tools: ["Node.js", "Express", "Socket.IO", "REST APIs", "Databases", "PostgreSQL", "SQLite", "Google Cloud", "pandas", "TA-Lib"] },
  { area: "Systems", tools: ["Linux and Windows administration", "Docker", "Apache", "Caddy", "Virtual machines", "Microcontrollers"] },
  { area: "Networking", tools: ["Routers and switches", "Firewalls", "VPNs", "Wireshark", "nmap"] },
  { area: "Security", tools: ["Wazuh (SIEM)", "Sysmon", "Detection engineering", "MITRE ATT&CK", "MITRE ATT&CK Navigator", "Log analysis", "Encrypted DNS bypass protection", "ECDSA-signed tokens", "On-device privacy design", "Microsoft Entra ID (MSAL)"] },
  { area: "Hardware", tools: ["CCTV and security camera systems"] },
  {
    area: "Ways of working",
    tools: [
      "AI-assisted development (Claude Opus for planning and review, Sonnet for implementation)",
      "Spec writing",
      "Code review",
      "Testing on real devices",
      "GitHub Actions",
      "shellcheck",
      "PSScriptAnalyzer",
    ],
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

  /** Work experience, listed on /work under the projects. */
  experiences: [
    {
      id: "livne-lavan",
      role: "IT & Infrastructure Technician",
      organisation: "Livne Lavan Enterprises Ltd.",
      period: "2019–present",
      summary:
        "End-to-end IT support and infrastructure for private clients and religious institutions across Jerusalem, including the Ratisbonne Monastery and several churches.",
      whatIDid: [
        "I design and deploy local networks, configure routers and switches, manage servers, maintenance and backups, and install CCTV systems.",
      ],
      tools: ["Networking", "Routers and switches", "Linux and Windows servers", "Backups", "CCTV"],
      stackLevels: ["network", "host"],
      primaryLevel: "network",
      cityLocation: { name: "Bethel", lat: 11.18283, lon: -60.78493 },
    },
  ] as Experience[],

  /** Projects on /work, in this order (BRIEF.md: Work). Each sits at a place baked into the Buccoo map. */
  projects: [
    {
      slug: "angie",
      cityLocation: { name: "Buccoo", lat: 11.1829, lon: -60.803 },
      status: "in-progress",
      startedAt: "2026-11",
      title: "Angie",
      summary: "A privacy-first content filter with a voluntary commitment lock, proven on a real phone: under 1 ms per lookup, 100% of removal attempts blocked.",
      tags: ["development", "systems", "security", "design"],
      role: "Founder and product owner, solo developer",
      year: "2026",
      stackLevels: ["network", "os"],
      primaryLevel: "network",
      buildLog: [
        { state: "done", text: "Rust VPN filter (prototype, tested on the S24)" },
        { state: "done", text: "Encrypted DNS, VPN switch-off and Safe Mode protections (prototype, tested on the S24)" },
        { state: "done", text: "Settings guard (prototype, tested on the S24)" },
        { state: "done", text: "Device Owner mode (prototype, tested on the S24)" },
        { state: "done", text: "ECDSA-signed early release (prototype, tested on the S24)" },
        { state: "done", text: "Product and architecture defined (40+ decisions)" },
        { state: "in-progress", text: "The uninstall lock as a finished product feature (almost done)" },
        { state: "not-started", text: "Flutter app" },
        { state: "not-started", text: "Backend" },
        { state: "not-started", text: "Households and roles" },
        { state: "not-started", text: "Accountability partner" },
        { state: "not-started", text: "Subscriptions" },
        { state: "not-started", text: "On-device AI detection" },
        { state: "not-started", text: "iOS, Windows, macOS and TV" },
      ],
      lenses: {
        design: { note: "UI not designed yet" },
        code: { stack: ["Rust (shared core, UniFFI)", "Kotlin/Android", "Flutter", "Node.js/TypeScript", "PostgreSQL", "Google Cloud"] },
        systems: {
          id: "lens-angie",
          title: "Angie architecture",
          summary: "Rust core, bindings, Kotlin and Swift, Flutter UI, and a Node.js and PostgreSQL backend on Google Cloud.",
          description:
            "A shared Rust rules engine is bound through UniFFI to the platform layers (Kotlin on Android, Swift on Apple), under one Flutter UI, with a Node.js and PostgreSQL backend on Google Cloud. The Android layer is prototyped; the Flutter app, the backend and the Apple platforms are not started.",
          nodes: [
            { id: "core", label: "Rust core", detail: "Rules engine", security: true },
            { id: "ffi", label: "Bindings", detail: "UniFFI" },
            { id: "native", label: "Kotlin / Swift", detail: "Android built" },
            { id: "ui", label: "Flutter UI", detail: "Not started" },
            { id: "api", label: "Backend", detail: "Not started" },
          ],
          edges: [{}, {}, {}, {}],
        },
        security: {
          threat: "The user in a weak moment, or a child getting around a parent's settings, with the phone in hand and time.",
          protection: "Settings guard or Device Owner, signed release tokens, encrypted-DNS blocking, and VPN switch-off and Safe Mode handling.",
        },
      },
      caseStudy: {
        lead: "A privacy-first content filter with a voluntary commitment lock, proven on a real phone: under 1 ms per lookup, 100% of removal attempts blocked.",
        meta: [
          { label: "Role", value: "Founder and product owner, solo developer" },
          { label: "Started", value: "Late November 2026" },
          { label: "Name", value: "Angie is a working name" },
        ],
        problem: [
          "Most content blockers are easy to switch off in a weak moment: uninstall the app, turn off the VPN, or change the DNS. Many also send your browsing data to their servers.",
          "The idea started years ago in a conversation with a friend; I'm the one building it: a blocker that can't be removed during a period you choose, that tells you honestly what it can and can't block, and that never sends what you see off your phone.",
        ],
        decisions: [
          {
            title: "One shared rules engine",
            decision: "One shared Rust rules engine (UniFFI bindings).",
            rejected: "Separate Kotlin and Swift filters.",
            why: "One base that behaves the same on every platform. Rust works best as a low-level cross-platform language, so the rules are written once.",
          },
          {
            title: "A local on-device VPN",
            decision: "A local on-device VPN (VpnService). It's not a real VPN: traffic never leaves the phone.",
            rejected: "DNS-only, or a browser extension.",
            why: "It's the only way Android lets an app see all traffic, so nothing slips through and there's no workaround.",
          },
          {
            title: "Two lock levels",
            decision: "Two lock levels the user picks: Settings guard (Accessibility) or Device Owner.",
            rejected: "Device Owner for everyone.",
            why: "The normal lock can still be bypassed in one way, which I won't describe publicly. Device Owner closes it but needs a factory reset, which is too much to ask of everyone.",
          },
          {
            title: "Early release by signed token",
            decision: "Early release only through a server-signed ECDSA token.",
            rejected: "A PIN or password.",
            why: "A PIN can be guessed, shared or brute-forced on the device. A signed token can't be forged without the server's key, and keeps the phone and the server in sync.",
          },
        ],
        built: {
          prose: [
            "AI-assisted development: Claude Opus for planning and review, Sonnet for implementation. I write the specs, review the code and run every test on real devices.",
          ],
          lists: [
            {
              title: "Product (defined, not built yet)",
              items: ["Households and roles", "An accountability partner with alerts", "A Free/Plus model", "A consent-based commitment lock", "40+ documented architecture decisions"],
            },
          ],
          stack: [
            "Rust (shared core, UniFFI)",
            "Kotlin/Android (VpnService, AccessibilityService, DevicePolicyManager)",
            "Flutter",
            "Node.js/TypeScript",
            "PostgreSQL",
            "Google Cloud",
          ],
          code: [],
        },
        architecture: {
          id: "arch-angie",
          title: "Angie architecture",
          summary: "Rust core, bindings, Kotlin and Swift, Flutter UI, and a Node.js and PostgreSQL backend on Google Cloud.",
          description:
            "A shared Rust rules engine is bound through UniFFI to the platform layers (Kotlin on Android, Swift on Apple), under one Flutter UI, with a Node.js and PostgreSQL backend on Google Cloud. The Android layer is prototyped; the Flutter app, the backend and the Apple platforms are not started.",
          nodes: [
            { id: "core", label: "Rust core", detail: "Rules engine", security: true },
            { id: "ffi", label: "Bindings", detail: "UniFFI" },
            { id: "native", label: "Kotlin / Swift", detail: "Android built" },
            { id: "ui", label: "Flutter UI", detail: "Not started" },
            { id: "api", label: "Node.js + PostgreSQL", detail: "Google Cloud, not started" },
          ],
          edges: [{}, {}, {}, {}],
        },
        security: {
          blocks: [
            {
              title: "Threat model",
              items: [
                "Who: the user in a weak moment, and a child getting around a parent's settings, with the phone in hand and time.",
                "What they'll try: uninstalling, turning off the VPN, encrypted DNS (Private DNS, Chrome secure DNS), Safe Mode and settings changes.",
              ],
            },
            {
              title: "Protections",
              shield: true,
              items: [
                "Settings guard",
                "Device Owner mode",
                "Signed release tokens",
                "Encrypted-DNS blocking",
                "VPN switch-off and Safe Mode handling",
                "Honest “Full / Partial” labels",
              ],
            },
            { title: "Privacy", items: ["Detection on the device.", "No browsing or message content stored or sent.", "EU hosting."] },
          ],
        },
        outcome: [
          { metric: "Lookup overhead", result: "Under 1 ms", method: "Added per lookup by the Rust filter" },
          { metric: "Removal attempts blocked", result: "100%", method: "Removal attempts against the Settings guard" },
        ],
        tested: { device: "Samsung Galaxy S24 (Android 17)" },
      },
    },
    {
      slug: "velhunt",
      cityLocation: { name: "Mount Pleasant", lat: 11.167, lon: -60.7929 },
      status: "shipped",
      title: "Velhunt",
      summary: "A live multiplayer GPS game I built alone: a server-authoritative Node.js game engine, a Flutter app for web, Android and iPhone, 8 game modes, 8 languages.",
      tags: ["development", "systems", "security", "design"],
      role: "Solo developer",
      year: "2026",
      stackLevels: ["internet", "edge"],
      primaryLevel: "internet",
      lenses: {
        design: {
          images: [
            { src: "/images/velhunt/01-sign-in.jpg", caption: "Sign in", alt: "Sign-in screen over a dark satellite map: username and password, Keep me signed in, Login, Play as guest and Create account." },
            { src: "/images/velhunt/02-home.jpg", caption: "Home", alt: "Home screen with the player name Maya and buttons for Start game, Join game, Season and Store." },
            { src: "/images/velhunt/03-modes.jpg", caption: "Choose a mode", alt: "Mode list: Tutorial, Practice, then illustrated cards for Classic, Hunters vs One and Infected, two marked Free today." },
            { src: "/images/velhunt/04-join.jpg", caption: "Join a game", alt: "Join game screen with a QR code tip, six empty code boxes and a large number pad." },
            { src: "/images/velhunt/05-lobby.jpg", caption: "Lobby", alt: "Lobby with game code 286153 and a QR icon, the Classic mode, two players, a map preview of the play area and game settings." },
            { src: "/images/velhunt/06-hide-phase.jpg", caption: "Hide phase", alt: "Hider's map during hide time, 4:22 left: a round safe zone over a city park, two player markers and a Find your hiding spot prompt." },
            { src: "/images/velhunt/07-match-hider.jpg", caption: "Match, as a hider", alt: "Hider's map in the match: the next safe zone drawn inside the current one, Next shrink in 3:06, a Talk button and an I've been caught button." },
            { src: "/images/velhunt/08-match-hunter.jpg", caption: "Match, as a hunter", alt: "Hunter's map in the match: two remaining hiders, the shrinking zone and the hunter's marker next to a hider." },
            { src: "/images/velhunt/09-results.jpg", caption: "Results", alt: "Results screen: Hunter victory, all hiders have been caught, your role Hunter, match duration 7 minutes 35 seconds." },
          ],
        },
        code: { stack: ["Flutter (flutter_map, geolocator, socket_io_client)", "Socket.IO", "Node.js / Express", "SQLite"] },
        systems: {
          id: "lens-velhunt",
          title: "Velhunt architecture",
          summary: "Flutter app to a Node.js game server over Socket.IO, with SQLite for accounts, stats and seasons.",
          description:
            "The Flutter app talks to a Node.js/Express server over Socket.IO. The server keeps live game state in memory and uses REST and SQLite for accounts, stats and seasons.",
          nodes: [
            { id: "app", label: "Flutter app", detail: "Web, Android, iPhone" },
            { id: "server", label: "Node.js server", detail: "Live game state in memory", security: true },
            { id: "db", label: "SQLite", detail: "Accounts, stats, seasons" },
          ],
          edges: [{ label: "Socket.IO" }, {}],
        },
        security: {
          threat: "Cheating, and exposing where players are.",
          protection: "The server is in charge: it checks catches, decides who wins and sends each phone only the positions that player may see.",
        },
      },
      caseStudy: {
        lead: "A live multiplayer GPS game I built alone: a server-authoritative Node.js game engine, a Flutter app for web, Android and iPhone, 8 game modes, 8 languages.",
        links: [{ label: "velhunt.com", href: "https://velhunt.com" }],
        meta: [
          { label: "Role", value: "Solo developer" },
          { label: "Year", value: "2026" },
          { label: "Status", value: "Live at velhunt.com; App Store and Google Play coming" },
          { label: "Code", value: "Not open source (© Livne Lavan Enterprises Ltd.)" },
        ],
        problemTitle: "How it works",
        problem: [
          "Hiders survive inside a shrinking safe zone while hunters track them on a live map, everyone outside on their own phone.",
          "Lobbies with a 6-digit code or QR, host settings and presets, red zones, supply drops, seasons and ranks, VelHunt Plus (never pay-to-win), team voice and automatic rejoin.",
        ],
        built: {
          prose: [
            "A Flutter app (flutter_map, geolocator, socket_io_client) talks to a Node.js/Express server over Socket.IO, with live game state in memory. REST and SQLite hold accounts, stats and seasons. Map tiles and fonts are fetched by the server from Mapbox and Google and passed on.",
            "VelHunt Control, my own Windows tool, checks, builds and publishes releases.",
          ],
          lists: [
            { title: "Game modes", items: ["Classic", "Hunters vs One", "Infected", "Chaos", "Capture the Flag", "War", "Bounty Hunt", "Unit 767"] },
            {
              title: "Accessibility",
              items: [
                "48 × 48 tap targets",
                "Screen reader labels",
                "Reduced motion",
                "Movable and resizable buttons",
                "An accessibility statement",
                "English, Hebrew, Arabic (RTL), Russian, Spanish, Romanian, German, Chinese",
              ],
            },
            { title: "Tests", items: ["flutter analyze, with zero issues", "flutter test", "Server test suite"] },
          ],
          stack: ["Flutter (flutter_map, geolocator, socket_io_client)", "Socket.IO", "Node.js / Express", "REST", "SQLite"],
          code: [],
        },
        architecture: {
          id: "arch-velhunt",
          title: "Velhunt architecture",
          summary: "Flutter app to a Node.js game server over Socket.IO, with SQLite for accounts, stats and seasons.",
          description:
            "The Flutter app talks to a Node.js/Express server over Socket.IO. The server keeps live game state in memory and uses REST and SQLite for accounts, stats and seasons. It also fetches map tiles and fonts from Mapbox and Google and passes them on, so players' IP addresses are never exposed.",
          nodes: [
            { id: "app", label: "Flutter app", detail: "Web, Android, iPhone" },
            { id: "server", label: "Node.js / Express", detail: "Live game state in memory", security: true },
            { id: "db", label: "SQLite", detail: "Accounts, stats, seasons" },
          ],
          edges: [{ label: "Socket.IO" }, {}],
        },
        security: {
          blocks: [
            {
              title: "Protections",
              shield: true,
              items: [
                "The server is in charge: it runs timers, checks catches, decides who wins and sends each phone only the positions that player may see (anti-cheat by design).",
                "Passwords and recovery codes are stored only as salted hashes; changing the password signs out everywhere else.",
              ],
            },
            {
              title: "Privacy",
              items: [
                "Locations only during lobbies and matches, in server memory only, deleted when the game closes.",
                "Maps, fonts and team voice go through my server, so players' IP addresses are never exposed; voice is never recorded.",
                "No ads, analytics, trackers or session replay.",
                "Unit 767: clothing photos become a fingerprint on the phone and are deleted; optional face recognition only for signed-in players 18+ when everyone agrees, sending only numbers.",
              ],
            },
          ],
        },
      },
    },
    {
      slug: "home-soc-lab",
      cityLocation: { name: "Lowlands", lat: 11.1567, lon: -60.782 },
      status: "shipped",
      shippedAt: "2026-12",
      title: "Wazuh home SOC lab",
      summary: "36 custom detection rules mapped to MITRE ATT&CK, tested through the real Wazuh engine in CI on every push.",
      tags: ["security", "systems"],
      year: "2026",
      stackLevels: ["host", "containers", "os"],
      primaryLevel: "containers",
      lenses: {
        design: { note: "Screenshots coming" },
        code: { title: "local_rules.xml (rule 100501)", code: SOC_RULE_100501 },
        systems: SOC_ARCHITECTURE,
        security: {
          labels: ["Detects", "Tested"],
          threat:
            "PowerShell abuse, credential access, defense evasion, persistence, sensor tampering, impact and anti-forensics, living-off-the-land downloads, new local accounts and antivirus detections, mapped to MITRE ATT&CK.",
          protection: "One sample event per rule through wazuh-logtest 4.14.11 in a throwaway container in CI on every push.",
        },
      },
      caseStudy: {
        lead: "36 custom detection rules mapped to MITRE ATT&CK, tested through the real Wazuh engine in CI on every push.",
        links: [{ label: "Home-SOC-Lab on GitHub", href: "https://github.com/boaz-arch/Home-SOC-Lab" }],
        meta: [
          { label: "Version", value: "v2, December 2026 (v1: August 2026)" },
          { label: "Wazuh", value: "4.14.11, wazuh-docker single-node on Ubuntu" },
        ],
        problem: [],
        built: {
          prose: [
            "A Windows 11 endpoint (Sysmon 15.21, PowerShell Script Block Logging 4104, Defender and Sophos events) → Wazuh agent 4.14.11 → 1514/tcp → wazuh-docker single-node on Ubuntu (manager, indexer, dashboard on 127.0.0.1) → custom rules → native email integration (Gmail, STARTTLS, certificate verified) and a daily digest by cron.",
          ],
          lists: [
            {
              title: "Engineering",
              items: [
                "One sample event per rule through wazuh-logtest 4.14.11 in a throwaway container in CI, with check_repo.py, shellcheck and PSScriptAnalyzer.",
                "A deploy script with backup, parent-rule check, config test and automatic rollback.",
                "Throttling (5 minutes; level 13+ is never held back) and a daily digest for low-level noise.",
                "Upgrade from 4.9.2 to 4.14.11 with a full backup and a remote agent upgrade.",
              ],
            },
          ],
          stack: [
            "Wazuh 4.14.11 (wazuh-docker single-node)",
            "Sysmon 15.21",
            "PowerShell Script Block Logging",
            "Docker",
            "Ubuntu",
            "Windows 11",
            "GitHub Actions",
            "shellcheck",
            "PSScriptAnalyzer",
          ],
          code: [{ title: "local_rules.xml (rule 100501, excerpt)", language: "xml", code: SOC_RULE_100501 }],
        },
        architecture: SOC_ARCHITECTURE,
        security: {
          blocks: [
            {
              title: "Detection areas",
              shield: true,
              items: [
                "PowerShell abuse: encoded commands, downloads, Office/mshta parents, bypass, Mimikatz and AMSI bypass in script blocks",
                "Credential access: LSASS dump access and dump commands",
                "Defense evasion: Defender turned off, exclusions",
                "Persistence: Run keys, scheduled tasks, services, WMI subscriptions",
                "Sensor tampering: Sysmon and the Wazuh agent",
                "Impact and anti-forensics: shadow copy deletion, log clearing",
                "Living-off-the-land downloads: certutil, mshta, regsvr32, rundll32, bitsadmin",
                "New local accounts",
                "Antivirus detections",
              ],
            },
            {
              title: "Testing in CI",
              items: [
                "Every push sends one sample event per rule through wazuh-logtest 4.14.11 in a throwaway container, and fails if an event ends on a different rule.",
                "check_repo.py, shellcheck and PSScriptAnalyzer run in the same pipeline.",
              ],
            },
          ],
        },
        outcome: [
          { metric: "Encoded PowerShell", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "Download cradle", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "Download-and-IEX script block", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "Hidden window + bypass", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "Run key to %TEMP%", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "Scheduled task running PowerShell", result: "Detected and emailed", method: "Manual test on the live lab" },
          { metric: "EICAR test file", result: "Caught by Sophos, detected and emailed", method: "Manual test on the live lab" },
        ],
        tested: { device: "the live lab (Windows 11 endpoint, Wazuh 4.14.11)", date: "2026-12-06" },
        lessons: {
          quote: "A rule that is never reached looks exactly like a rule that works.",
          caption: "Built-in sibling rules that claimed events before a custom rule, and the fix for each",
          columns: ["Built-in rule", "What it did", "Fix"],
          rows: [
            ["92032 (cmd /c)", "cmd /c powershell -enc … matched 92032 first, so the encoded-command rule 100501 never ran.", "Rule 100506 hangs PowerShell back off 92032 and the other low-level built-ins."],
            ["92302 (Run key via reg.exe)", "reg add …\\Run matched 92302, so 100540 never saw it.", "100540 has both 92300 and 92302 as parents."],
            ["60601 (Application warning)", "Sophos event 42 is a warning, so 60601 claimed it first.", "The Sophos rules also hang off 60600–60602."],
            ["92213 (file in Temp, level 15)", "Every PowerShell start writes a policy-test file, so every launch emailed as critical.", "100550 (level 0) silences only that file from powershell.exe."],
          ],
          after: "The guard: CI runs one sample per rule, plus every trap above, through the real 4.14.11 engine. A change that lets a built-in claim the event first now fails the build.",
        },
        next: [
          "Run the Atomic Red Team tests in a VM",
          "Slack/Teams alerts",
          "VirusTotal enrichment",
          "Active Response: isolate the host on an LSASS dump",
          "Lateral movement detections",
          "Dashboards",
        ],
      },
    },
    {
      slug: "myshell",
      cityLocation: { name: "Bon Accord", lat: 11.155, lon: -60.8245 },
      status: "in-progress",
      startedAt: "2025",
      title: "myshell",
      summary: "A Unix-like shell written from scratch in C on POSIX system calls: pipelines of any length, redirection, background jobs and signal-based job control.",
      tags: ["systems", "development"],
      year: "2025–2026",
      stackLevels: ["os"],
      primaryLevel: "os",
      buildLog: [
        { state: "done", text: "External commands (fork, execvp, waitpid)" },
        { state: "done", text: "Built-ins: cd, pwd, exit, history, jobs" },
        { state: "done", text: "< > >> redirection (open, dup2)" },
        { state: "done", text: "Multi-pipe pipelines" },
        { state: "done", text: "Background jobs with &" },
        { state: "done", text: "Job table and completion notices (SIGCHLD, WNOHANG)" },
        { state: "done", text: "Ctrl+C (SIGINT) and Ctrl+Z (SIGTSTP, WUNTRACED)" },
      ],
      lenses: {
        code: {
          title: "Example session",
          code: `MyShell>> sleep 30 &
[1] 4187

MyShell>> sleep 100
^Z
[2] Stopped sleep 100`,
        },
        systems: {
          id: "lens-myshell",
          title: "myshell modules",
          summary: "Input and history, parser, built-ins and executor, redirection and pipelines, jobs and signals.",
          description:
            "A line is saved to history and parsed into commands. Built-ins run in the shell; other commands are forked and executed, with redirection and pipelines wired up first. Jobs and signals track background and stopped processes.",
          nodes: [
            { id: "input", label: "Input", detail: "History" },
            { id: "parser", label: "Parser" },
            { id: "exec", label: "Executor", detail: "Built-ins" },
            { id: "io", label: "Redirection", detail: "Pipelines" },
            { id: "jobs", label: "Jobs", detail: "Signals" },
          ],
          edges: [{}, {}, {}, {}],
        },
      },
      caseStudy: {
        lead: "A Unix-like shell written from scratch in C on POSIX system calls: pipelines of any length, redirection, background jobs and signal-based job control.",
        links: [{ label: "myshell on GitHub", href: "https://github.com/boaz-arch/myshell" }],
        meta: [{ label: "Timeline", value: "First version 2025, rewritten July–August 2026" }],
        problem: [],
        built: {
          prose: ["Modules for the parser, executor, redirection, pipeline, jobs, signals, history and built-ins."],
          stack: ["C", "POSIX system calls"],
          code: [
            {
              title: "Example session (README)",
              language: "text",
              code: `MyShell>> sleep 30 &
[1] 4187

MyShell>> jobs
[1] Running sleep 30

MyShell>> sleep 100
^Z
[2] Stopped sleep 100

MyShell>> jobs
[1] Running sleep 30
[2] Stopped sleep 100

[1] Done                    sleep 30`,
            },
          ],
        },
        architecture: {
          id: "arch-myshell",
          title: "myshell modules",
          summary: "Input and history, parser, built-ins and executor, redirection and pipelines, jobs and signals.",
          description:
            "A line is saved to history and parsed into commands. Built-ins run in the shell; other commands are forked and executed, with redirection and pipelines wired up first. Jobs and signals track background and stopped processes.",
          nodes: [
            { id: "input", label: "Input", detail: "History" },
            { id: "parser", label: "Parser" },
            { id: "exec", label: "Executor", detail: "Built-ins" },
            { id: "io", label: "Redirection", detail: "Pipelines" },
            { id: "jobs", label: "Jobs", detail: "Signals" },
          ],
          edges: [{}, {}, {}, {}],
        },
        next: [
          "fg / bg and process groups (setpgid, killpg)",
          "Quotes and environment variables",
          "Command chaining (; && ||)",
          "A ulimit built-in (getrlimit/setrlimit)",
          "Then OS extensions: a virtual memory simulator (demand paging, page tables, FIFO/LRU), a scheduler simulator (FCFS, Round Robin, Priority) and multi-threaded workloads",
          "Later: the engine behind the simulated machine in this site's Security challenge",
        ],
      },
    },
    {
      slug: "versescape",
      cityLocation: { name: "Mount Irvine", lat: 11.1863, lon: -60.794 },
      status: "in-progress",
      title: "VerseScape",
      summary: "A Flutter app that renders Bible verses over landscape photos from my own hikes onto the lock screen, with its own self-hosted account server and release tooling.",
      tags: ["development", "systems", "security", "design"],
      role: "Solo developer",
      year: "2026",
      stackLevels: ["edge", "host", "containers"],
      primaryLevel: "edge",
      buildLog: [
        { state: "done", text: "v0.0.7 published for Android, sideloaded with in-app updates" },
        { state: "not-started", text: "Store releases" },
        { state: "not-started", text: "Payments connected" },
      ],
      lenses: {
        design: { note: "Screenshots coming" },
        code: { stack: ["Flutter/Dart", "Kotlin and Java plugin", "Swift widget", "Dart server"] },
        systems: {
          id: "lens-versescape",
          title: "VerseScape architecture",
          summary: "App over HTTPS to Apache, then a Dart account server in Docker.",
          description:
            "The app reaches my home server over HTTPS. Apache passes requests to my Dart account server, which runs in Docker on Ubuntu with SQLite. VerseScape Control manages the server over SSH, and updates come from a GitHub Releases feed.",
          nodes: [
            { id: "app", label: "Flutter app" },
            { id: "apache", label: "Apache", detail: "Home server", security: true },
            { id: "server", label: "Dart server", detail: "Docker on Ubuntu" },
            { id: "db", label: "SQLite" },
          ],
          edges: [{ label: "HTTPS", security: true }, {}, {}],
        },
        security: {
          threat: "SQL injection, slow-regex input, oversized or malformed requests, and tampered updates.",
          protection: "A scan that fails the build on unsafe patterns, security tests, and APK updates verified by SHA-256 before install.",
        },
      },
      caseStudy: {
        lead: "A Flutter app that renders Bible verses over landscape photos from my own hikes onto the lock screen, with its own self-hosted account server and release tooling.",
        links: [{ label: "The hikes behind the landscapes", href: "/hobbies" }],
        meta: [
          { label: "Role", value: "Solo developer" },
          { label: "Year", value: "2026" },
          { label: "Status", value: "v0.0.7 published for Android, sideloaded with in-app updates; not in the stores yet; payments not connected" },
        ],
        problem: [],
        built: {
          prose: [
            "The landscapes come from my own hikes and photos friends sent me.",
            "My own Dart and SQLite account server runs in Docker on Ubuntu behind Apache, on my home server. VerseScape Control, my Windows app, manages accounts, prices, releases, the server over SSH, backups and the audit trail.",
          ],
          lists: [
            {
              title: "Features",
              items: [
                "Wallpaper renderer (pure dart:ui, preview = export)",
                "Scheduled changes from every 15 minutes to daily, landing on the hour",
                "Daily verse with no recent repeats and theme-matched landscapes",
                "5 fonts and full styling",
                "Verse library and favourites",
                "Personal photos",
                "Daily inspiration",
                "Plus and Family plans",
              ],
            },
            {
              title: "On iPhone",
              items: [
                "iOS can't set wallpapers programmatically, so there are three legitimate paths: save to Photos, a Lock Screen widget, and a Shortcuts automation fed 7 days ahead.",
              ],
            },
            {
              title: "Content",
              items: [
                "Public-domain Bibles (WEB, KJV, Hebrew, Russian Synodal, Romanian Cornilescu) mapped onto one verse layout",
                "Licences checked for ESV and NIV before any paid release",
                "App in English, Hebrew (RTL), Russian and Romanian",
              ],
            },
            {
              title: "Accessibility",
              items: ["Aimed at IS 5568 / WCAG AA", "Screen reader labels", "AA contrast", "48-point targets", "Large text", "RTL", "An automated accessibility test"],
            },
          ],
          stack: ["Flutter/Dart", "Kotlin and Java plugin", "Swift widget", "Dart server", "SQLite", "Docker", "Apache"],
          code: [],
        },
        architecture: {
          id: "arch-versescape",
          title: "VerseScape architecture",
          summary: "App over HTTPS to Apache, then a Dart account server in Docker.",
          description:
            "The app reaches my home server over HTTPS. Apache passes requests to my Dart account server, which runs in Docker on Ubuntu with SQLite. VerseScape Control manages the server over SSH, and updates come from a GitHub Releases feed.",
          nodes: [
            { id: "app", label: "Flutter app" },
            { id: "apache", label: "Apache", detail: "Home server", security: true },
            { id: "server", label: "Dart server", detail: "Docker on Ubuntu" },
            { id: "db", label: "SQLite" },
          ],
          edges: [{ label: "HTTPS", security: true }, {}, {}],
        },
        security: {
          blocks: [
            {
              title: "Build scan",
              shield: true,
              items: [
                "Fails the build on SQL built from values, regexes built from variables, plain http://, secrets in git and unsafe Android manifest flags.",
              ],
            },
            {
              title: "Security tests",
              items: ["SQL injection", "Slow-regex input", "Links in user text", "Oversized or malformed requests", "Admin access", "The update feed"],
            },
            {
              title: "Releases",
              shield: true,
              items: ["APK updates verified by SHA-256 before install.", "Signing key never in git.", "A sealed audit trail."],
            },
          ],
        },
        next: [
          "Own domain",
          "Payments (Lemon Squeezy or Paddle)",
          "Password reset by email",
          "Native-speaker review",
          "Legal review",
          "Real-device testing (TalkBack/VoiceOver, OEM battery savers)",
        ],
      },
    },
    {
      slug: "support-visit-app",
      cityLocation: { name: "Crown Point", lat: 11.1589, lon: -60.8346 },
      status: "shipped",
      title: "Support visit app",
      summary: "An Android app my dad and I use for every customer visit. It replaced Excel and paper.",
      tags: ["development"],
      year: "2026",
      stackLevels: [],
      lenses: {
        code: { stack: ["Kotlin", "Android SDK", "AndroidX", "Coroutines", "JSON in internal storage"] },
        security: {
          threat: "The visit records hold client names and emails.",
          protection: "Microsoft sign-in (MSAL, Microsoft Entra ID), with the app registration config kept out of git.",
        },
      },
      caseStudy: {
        lead: "An Android app my dad and I use for every customer visit. It replaced Excel and paper.",
        meta: [
          { label: "Built for", value: "Livne Lavan, at my dad's request, with the help of AI" },
          { label: "Status", value: "Shipped, in daily use" },
        ],
        problem: [],
        built: {
          prose: [],
          lists: [
            {
              title: "Features",
              items: [
                "Create visit reports: client, date, start and end time, work done, client email, PDF report link",
                "History with search by client, date or description",
                "Local JSON storage",
                "Safeguards for missing, empty, invalid or corrupted records",
              ],
            },
          ],
          stack: ["Kotlin", "Android SDK", "AndroidX", "RecyclerView", "ViewBinding", "Coroutines", "Lifecycle components", "JSON in internal storage"],
          code: [],
        },
        security: {
          blocks: [
            {
              title: "Protections",
              shield: true,
              items: [
                "Microsoft sign-in (MSAL, Microsoft Entra ID).",
                "The Azure app registration config is kept out of git, and the build fails clearly if it's missing.",
              ],
            },
          ],
        },
        next: ["Encrypt the local visit file (Android EncryptedFile), since it holds client names and emails."],
      },
    },
    {
      slug: "market-signal-scanner",
      cityLocation: { name: "Canaan", lat: 11.1587, lon: -60.8103 },
      status: "shipped",
      title: "Real-time market signal scanner",
      summary: "A resilient real-time pipeline that streams live prices for 20 currency pairs, detects signals and grades its own results.",
      tags: ["development", "systems"],
      year: "2025–2026",
      stackLevels: [],
      lenses: {
        code: { stack: ["Python", "pandas", "requests", "TA-Lib", "OANDA v3 REST and streaming APIs", "Telegram Bot API"] },
        systems: {
          id: "lens-scanner",
          title: "Signal scanner pipeline",
          summary: "Price stream, candles, strategies, alert, expiry worker, stats.",
          description:
            "Live 1-minute prices stream in and become candles. Strategies look for signals and send a Telegram alert. An expiry worker grades every signal, and the results are rolled up into stats.",
          nodes: [
            { id: "stream", label: "Price stream", detail: "OANDA v3" },
            { id: "candles", label: "Candles", detail: "1 minute" },
            { id: "strategies", label: "Strategies", detail: "TA-Lib" },
            { id: "alert", label: "Alert", detail: "Telegram" },
            { id: "expiry", label: "Expiry worker" },
            { id: "stats", label: "Stats", detail: "CSV roll-ups" },
          ],
          edges: [{}, {}, {}, {}, {}],
        },
        security: {
          threat: "Leaked API credentials.",
          protection: "Credentials only from environment variables, never in code.",
        },
      },
      caseStudy: {
        lead: "A resilient real-time pipeline that streams live prices for 20 currency pairs, detects signals and grades its own results.",
        meta: [{ label: "Period", value: "2025–2026" }],
        problem: [],
        built: {
          prose: ["Signals only: it never places trades."],
          lists: [
            {
              title: "Pipeline",
              items: [
                "OANDA v3 streaming of 1-minute prices in batched connections, with automatic reconnect and backoff, REST backfill for missing bars and a stale-stream watchdog",
                "Signal detection with TA-Lib: engulfing candles at swing levels in ATR-defined ranges, and RSI reversals",
                "Telegram alerts timed before each 5-minute candle close",
                "An expiry worker that grades every signal",
                "CSV logging with hourly and daily roll-ups by symbol and strategy",
                "A supervisor that restarts after crashes and pauses on weekends (Israel time)",
                "Dry-run mode",
              ],
            },
          ],
          stack: ["Python", "pandas", "requests", "TA-Lib", "OANDA v3 REST and streaming APIs", "Telegram Bot API"],
          code: [],
        },
        architecture: {
          id: "arch-scanner",
          title: "Signal scanner pipeline",
          summary: "Price stream, candles, strategies, alert, expiry worker, stats.",
          description:
            "Live 1-minute prices stream in and become candles. Strategies look for signals and send a Telegram alert. An expiry worker grades every signal, and the results are rolled up into stats.",
          nodes: [
            { id: "stream", label: "Price stream", detail: "OANDA v3" },
            { id: "candles", label: "Candles", detail: "1 minute" },
            { id: "strategies", label: "Strategies", detail: "TA-Lib" },
            { id: "alert", label: "Alert", detail: "Telegram" },
            { id: "expiry", label: "Expiry worker" },
            { id: "stats", label: "Stats", detail: "CSV roll-ups" },
          ],
          edges: [{}, {}, {}, {}, {}],
        },
        security: {
          blocks: [{ title: "Credentials", shield: true, items: ["Credentials only from environment variables, never in code."] }],
        },
      },
    },
  ] satisfies Project[] as Project[],

  /** Smaller projects on /work: name and one line, no page, no pin. */
  moreProjects: [
    { name: "Chess and checkers engines", text: "With Minimax AI (Python, Java)" },
    { name: "Flappy Bird clone", text: "Physics and collision" },
  ],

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
      id: "sibling-rules",
      title: "A rule that never fires looks like a rule that works",
      status: "shipped",
      shippedAt: "2026-12-06",
      date: "2026-12",
      target: "My Wazuh home SOC lab: 36 custom rules on Wazuh 4.14.11",
      scope: "The custom rules in local_rules.xml and the built-in Wazuh rules they hang off, in live testing and in the engine tests in CI.",
      summary:
        "In Wazuh, a built-in sibling rule can claim an event before a custom rule sees it, and nothing reports an error: the alert just never comes. Four built-ins did this in my lab. Each one turned up in live testing or in the engine tests, each is fixed, and a CI guard now fails the build if it happens again.",
      findings: [
        {
          title: "92032 claimed cmd /c PowerShell",
          severity: "info",
          text: "cmd /c powershell -enc … matched the built-in 92032 first, so the encoded-command rule 100501 never ran. Fix: rule 100506 hangs PowerShell back off 92032 and the other low-level built-ins.",
        },
        {
          title: "92302 claimed Run keys written with reg.exe",
          severity: "info",
          text: "The Run key rule 100540 never saw them. Fix: 100540 has both 92300 and 92302 as parents.",
        },
        {
          title: "60601 claimed Sophos warnings",
          severity: "info",
          text: "Sophos event 42 is an Application-log warning, so 60601 took it before the Sophos rules. Fix: they also hang off 60600–60602.",
        },
        {
          title: "92213 made every PowerShell start critical",
          severity: "info",
          text: "Each PowerShell start writes a policy-test file to Temp, which 92213 rates level 15, so every launch emailed as critical. Fix: 100550 (level 0) silences only that file from powershell.exe.",
        },
        {
          title: "The CI guard",
          severity: "info",
          text: "On every push, one sample event per rule, plus every trap above, goes through wazuh-logtest 4.14.11 in a throwaway container. If an event ends on a different rule, the build fails before the change reaches the manager.",
        },
      ],
      redact: ["rule 100506", "92300 and 92302", "60600–60602", "100550 (level 0)", "the build fails"],
      href: "/work/home-soc-lab#lessons-learned",
    },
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

  /** Detection coverage (live): what the Wazuh home SOC lab detects, from its real Navigator layer. The summary line is computed from this data. */
  attackCoverage: {
    coverageStatus: "live",
    comingSoon: {
      documents: "Which MITRE ATT&CK techniques my detection lab catches: detected, partial or not yet, with a link to each detection rule.",
      planned: [{ name: "Detection lab", text: "Wazuh and Sysmon rules tested against real attack simulations." }],
    },
    placeholder: false,
    /** Generated from the SOC lab's ATT&CK Navigator layer: node scripts/sync-coverage.mjs (BRIEF.md: Detection coverage). */
    tactics: coverageTactics,
  } satisfies AttackCoverage as AttackCoverage,

  /** Practice platforms (DESIGN.md: Practice). [PLACEHOLDER] values until real. */
  practice: [
    // TryHackMe and HackTheBox: not yet; add them here once the profiles exist.
    { platform: "CTFs", rank: "[PLACEHOLDER] 3 events", completed: "[PLACEHOLDER] Best: 12th of 400", asOf: "2026-11", href: "https://ctftime.org/" },
  ],

  /**
   * Systems levels (BRIEF.md: Descend the stack → Level status). All six are
   * live; `comingSoon` stays as the fallback text for a level set back to coming soon.
   */
  systemsLevels: [
    {
      id: "internet",
      depth: 1,
      name: "Internet",
      description: "where every request starts: domains, DNS and global routing",
      levelStatus: "live",
      live: {
        nodes: [
          { id: "client", label: "Player's phone or browser" },
          { id: "server", label: "Velhunt game server", role: "REST + WebSocket" },
          { id: "maps", label: "Mapbox / Google", role: "Reached only by my server" },
          { id: "dns", label: "DNS", role: "velhunt.com" },
          { id: "portfolio", label: "This portfolio", role: "On Vercel" },
        ],
        links: [
          { from: "client", to: "dns" },
          { from: "client", to: "server", label: "HTTPS and Socket.IO" },
          { from: "server", to: "maps" },
        ],
        work: {
          featured: {
            project: "velhunt",
            text: "Public web and app clients talk to my Node.js server over HTTPS (REST) and Socket.IO; it reconnects by itself after a lost connection.",
            nodes: ["client", "dns", "server", "maps"],
          },
          also: [{ title: "This portfolio", text: "Domain, DNS and deployment.", nodes: ["portfolio"] }],
        },
        whatLivesHere: "Public clients, DNS, the game server's public endpoints.",
        secure:
          "The server is authoritative and sends each phone only what that player may see; third-party services are reached only by my server, so players' IP addresses are never exposed to them.",
        tools: ["Node.js", "Express", "Socket.IO", "DNS"],
      },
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
      levelStatus: "live",
      live: {
        nodes: [
          { id: "tls", label: "HTTPS termination" },
          { id: "relay", label: "Velhunt relay", role: "Map tiles, fonts and team voice" },
          { id: "apache", label: "Apache", role: "VerseScape" },
          { id: "headers", label: "Security headers", role: "This portfolio" },
        ],
        work: {
          featured: {
            project: "velhunt",
            title: "Velhunt relay",
            text: "Map tiles, fonts and team voice pass through my server, so devices never contact Mapbox or Google directly, and voice never goes phone to phone (which would expose IPs) and is never recorded.",
            nodes: ["relay"],
          },
          also: [
            { project: "versescape", text: "HTTPS through Apache, Caddy planned for its own domain; release builds refuse plain http://.", nodes: ["apache", "tls"] },
            { title: "This portfolio", text: "CSP, HSTS and the other headers, shown with their real values.", nodes: ["headers"] },
          ],
        },
        secure: "HTTPS only, no direct third-party calls from clients, strict security headers.",
        tools: ["Apache", "Caddy", "TLS", "CSP/HSTS"],
        next: "A private certificate authority with mTLS (Zero-trust homelab, planned).",
      },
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
      levelStatus: "live",
      live: {
        nodes: [
          { id: "vpn", label: "On-device VPN filter", role: "Angie" },
          { id: "dns", label: "DNS and encrypted-DNS checks" },
          { id: "lan", label: "Client LAN", role: "Router, switches, servers, CCTV" },
        ],
        links: [{ from: "vpn", to: "dns" }],
        work: {
          featured: {
            project: "angie",
            text: "A local on-device VPN (Android VpnService, not a real VPN; traffic never leaves the phone) inspects all traffic and blocks by site name and IP address, adding under 1 ms per lookup, and blocks encrypted-DNS workarounds (Private DNS, Chrome secure DNS).",
            nodes: ["vpn", "dns"],
          },
          also: [
            {
              experience: "livne-lavan",
              text: "I design and deploy local networks and configure routers and switches for clients across Jerusalem, including the Ratisbonne Monastery.",
              nodes: ["lan"],
            },
          ],
        },
        secure: "Filter every connection, not just DNS; handle VPN switch-off; honest “Full / Partial” labels where a platform can't block everything.",
        tools: ["Routers and switches", "Firewalls", "VPNs", "Wireshark", "nmap", "Rust"],
        next: "Segmented VLANs with OPNsense and WireGuard (Zero-trust homelab), and a network intrusion detector (both planned).",
      },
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
      levelStatus: "live",
      live: {
        nodes: [
          { id: "ubuntu", label: "Ubuntu server", role: "Home server" },
          { id: "control", label: "VerseScape Control", role: "Windows app" },
          { id: "backups", label: "Backups" },
          { id: "clients", label: "Client servers", role: "Livne Lavan" },
        ],
        links: [
          { from: "control", to: "ubuntu", label: "SSH" },
          { from: "control", to: "backups" },
        ],
        work: {
          featured: {
            project: "versescape",
            text: "My own account server runs on Ubuntu; my Windows app, VerseScape Control, installs, updates, backs up and restores it over SSH, and keeps a sealed audit trail.",
            nodes: ["ubuntu", "control", "backups"],
          },
          also: [
            { experience: "livne-lavan", text: "Server setup, maintenance and backups for clients.", nodes: ["clients"] },
            { project: "home-soc-lab", text: "SOC lab Ubuntu host, upgraded with full volume and certificate backups." },
          ],
        },
        secure: "Management only over SSH, signing keys and secrets never in git, backups and restores tested from the control app, a sealed audit trail.",
        tools: ["Ubuntu", "SSH", "Linux and Windows administration"],
        next: "Proxmox provisioned with Terraform and Ansible, CIS hardening, Lynis/OpenSCAP scores (Zero-trust homelab as code, planned).",
      },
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
      levelStatus: "live",
      live: {
        nodes: [
          { id: "manager", label: "Wazuh manager", role: "Container" },
          { id: "indexer", label: "Wazuh indexer", role: "Container" },
          { id: "dashboard", label: "Wazuh dashboard", role: "Container, 127.0.0.1" },
          { id: "verse", label: "VerseScape server", role: "Container" },
        ],
        work: {
          featured: {
            project: "home-soc-lab",
            text: "wazuh-docker single-node 4.14.11 (manager, indexer, dashboard), deployed by a script with a config test and automatic rollback.",
            nodes: ["manager", "indexer", "dashboard"],
          },
          also: [{ project: "versescape", text: "Dart + SQLite server deployed in Docker.", nodes: ["verse"] }],
        },
        secure: "Credentials from .env files kept out of git; the Wazuh dashboard only on 127.0.0.1; every SOC lab deploy runs a config test and rolls back if it fails.",
        tools: ["Docker", "wazuh-docker", "Dart"],
        next: "A mini container runtime in Go or Rust (namespaces, cgroups, pivot_root, seccomp; planned).",
      },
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
      levelStatus: "live",
      live: {
        nodes: [
          { id: "pipes", label: "Pipes" },
          { id: "shell", label: "Shell process", role: "And its children" },
          { id: "signals", label: "Signals" },
          { id: "android", label: "Android system services", role: "VpnService, AccessibilityService, DevicePolicyManager" },
          { id: "sysmon", label: "Sysmon 15.21", role: "On Windows" },
          { id: "psbl", label: "PowerShell Script Block Logging", role: "On Windows" },
        ],
        links: [
          { from: "shell", to: "pipes" },
          { from: "shell", to: "signals" },
        ],
        work: {
          featured: {
            project: "myshell",
            text: "A Unix shell in C on POSIX system calls: fork, execvp and waitpid; pipelines with pipe and dup2; job control with SIGCHLD, SIGINT and SIGTSTP.",
            nodes: ["shell", "pipes", "signals"],
          },
          also: [
            {
              project: "angie",
              text: "Settings guard on AccessibilityService blocks 100% of removal attempts; Device Owner mode through DevicePolicyManager for a full uninstall lock, released early only with a server-signed ECDSA token.",
              nodes: ["android"],
            },
            { project: "home-soc-lab", text: "Sysmon 15.21 and PowerShell Script Block Logging on the Windows endpoint.", nodes: ["sysmon", "psbl"] },
          ],
        },
        secure: "Least privilege by default, with stronger modes only by explicit consent; signed tokens instead of on-device PINs; endpoint telemetry for detection.",
        tools: ["C", "POSIX", "Linux", "Kotlin/Android", "Sysmon", "PowerShell Script Block Logging"],
        next: "fg/bg, process groups and a virtual memory simulator in myshell (in progress), then server hardening with Lynis scores (planned).",
      },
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

  /** Trace a request: a Velhunt location update (DESIGN.md: Trace a request). */
  velhuntTrace: [
    { level: "internet", title: "Phone GPS", text: "The phone reads its position with geolocator." },
    { level: "edge", title: "Socket.IO over HTTPS", text: "The position travels to my server over Socket.IO, encrypted with HTTPS." },
    { level: "internet", title: "Velhunt server", text: "My Node.js game server receives it." },
    { level: "internet", title: "Game state in memory", text: "The position is kept in server memory only, for this game." },
    { level: "internet", title: "Visibility check", text: "The server decides who may see this position." },
    { level: "internet", title: "Only allowed phones", text: "Only the phones allowed to see it receive it." },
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
      hash: "5d8e3b6",
      date: "2026",
      message: "SOC lab v2: 36 rules, CI-tested detections, Wazuh 4.14",
      story:
        "The SOC lab moved to Wazuh 4.14.11 and 36 custom detection rules mapped to MITRE ATT&CK. Every push now sends one sample event per rule through the real Wazuh engine in CI.",
      link: { label: "Home-SOC-Lab on GitHub", href: "https://github.com/boaz-arch/Home-SOC-Lab" },
      project: { slug: "home-soc-lab", title: "Wazuh home SOC lab" },
      added: ["Detection as code", "CI/CD", "Adversary emulation planning"],
    },
    {
      hash: "f4a91c2",
      date: "2026",
      message: "Founded Angie: cross-platform content protection",
      story:
        "The idea started years ago in a conversation with a friend and now I'm the one building it: a privacy-first app that helps adults and families block unwanted content, with a voluntary commitment lock that makes it hard to remove during a period you choose. I lead the product and architecture, and I proved the risky parts first on a real phone: a Rust filter adding under 1 ms per lookup, and a Settings guard that blocked every removal attempt.",
      project: { slug: "angie", title: "Angie" },
      added: ["Rust", "Android system services", "Product architecture", "Cryptographic signing (ECDSA)"],
    },
    {
      hash: "b83e0d7",
      date: "2026",
      message: "Built a home SOC lab with Wazuh",
      story:
        "A home Security Operations Center on Wazuh, Sysmon and Docker. It now has 36 custom detection rules mapped to MITRE ATT&CK, tested through the real Wazuh engine in CI, and emails a clear alert with a 'what to do' step the moment something suspicious happens.",
      link: { label: "Home-SOC-Lab on GitHub", href: "https://github.com/boaz-arch/Home-SOC-Lab" },
      project: { slug: "home-soc-lab", title: "Wazuh home SOC lab" },
      added: ["Wazuh", "Sysmon", "Detection engineering", "MITRE ATT&CK"],
    },
    {
      hash: "6c2f9a1",
      date: "2026",
      message: "Shipped Velhunt, a real-life hide-and-seek game",
      story: "Velhunt is live at velhunt.com, with App Store and Google Play releases coming soon.",
      link: { label: "velhunt.com", href: "https://velhunt.com" },
      project: { slug: "velhunt", title: "Velhunt" },
      added: ["Flutter", "Node.js", "Socket.IO", "Real-time multiplayer"],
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
      project: { slug: "myshell", title: "myshell" },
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

/** Every project has a case study page with only its real content (BRIEF.md: Case study content). */
export function caseStudyFor(p: Project): CaseStudy {
  return p.caseStudy;
}
