# Brief

Source of truth for this project. If PRODUCT.md, DESIGN.md or any other file conflicts with this brief, this brief wins.

## Project

Personal portfolio for Boaz King, who designs, builds and secures digital products.

- **Skills:** UX/UI design, frontend/full-stack development, systems/infrastructure, cybersecurity.
- **Audience:** recruiters, hiring managers and clients in design, engineering and security.

## Core concept

Calm, minimal and dark at first glance; deep and technical underneath. A single **Inspect** control reveals three overlay layers on top of the real page, named the same everywhere (buttons, terminal, docs): **UI**, **Code**, **System**.

1. **UI:** 12-column grid, spacing values, type sizes, component outlines (redline style).
2. **Code:** component names and short real code snippets for each section
3. **System:** live diagram of how the site is hosted and protected: request flow, CDN, TLS, security headers (CSP, HSTS, etc.).

Every value shown in Inspect must be the real value used on the page, not decoration.

**Field coordinates.** Each section of the site is a real place on Earth. Home is a dark world map; choosing a section flies the map there, and that place *is* the section. The map and a small wireframe globe persist across every page, so every navigation feels like travelling. See Field coordinates below.

## Look

- Dark mode by default, with a light mode toggle. No flash of the wrong theme on load. Remember the choice.
- Background: deep slate, not pure black. Text: soft off-white.
- Accents: each section has its own theme and accent (see Section themes). The Inspect layers always use blueprint blue for design/code annotations and amber for security notes.
- Do NOT use the neon-green hacker look, purple gradients, glowing cards, stock photos, or shader/WebGL background effects. Animated backgrounds are allowed (the geo layer, and section backgrounds such as Security's), as 2D canvas, SVG or CSS: they stay decorative, low contrast, stop under reduced motion, and any that runs longer than 5 seconds has a pause control (WCAG 2.2.2).
- Type: one clean sans for all content, one monospace used ONLY inside the Inspect layers, the terminal and code panels, plus geographic data: the live coordinates line, the section location line and the map's degree labels (coordinates are data, the same argument as commit hashes on About).
- Code panels: case studies may include short, real code panels. Each is a labeled region, scrolls horizontally only inside the panel, and has a copy button with an accessible name and a "Copied" live announcement.
- Left-aligned, 12-column grid, generous whitespace.
- A motion system with three parts: connected page transitions, map travel (the geo layer flying between places), and the Inspect layers drawing themselves in. Everything else stays still. No fade-up on every section, no scroll fade-ins.

## Site map

Real routes, not one long page. Each page has its own `<title>`, one `<h1>` and its own metadata.

| Route | Content |
|---|---|
| `/` | Home: the world map and the section menu (see Home below). The menu on Home is the way into sections. |
| `/work` | All projects (up to 7), then "More projects" (name and one line each, no page, no pin) and Experience; projects tagged Design / Development / Systems / Security, with discipline filters and lenses |
| `/work/[slug]` | Case study, one per project in `content/site.ts`: problem → design decisions → how it's built → system architecture diagram → security (threat model, protections, testing) → outcome with numbers. Every section is optional: one with no real content is left out (and out of the page's section list), never stubbed. Ends with Previous / Next project. |
| `/security` | In order: the CV challenge (with the skip link first), write-ups, detection coverage (MITRE ATT&CK), practice (TryHackMe, HackTheBox, CTFs), certifications. See Security page below. |
| `/systems` | Systems & infrastructure overview: the whole stack as a vertical depth gauge with an "Enter" button (see Descend the stack) |
| `/systems/internet`, `/systems/edge`, `/systems/network`, `/systems/host`, `/systems/containers`, `/systems/os` | The six stack levels, one route each |
| `/about` | "git log of me" (HEAD = now and what I'm looking for, commits as milestones, diff then ↔ now, certifications once there are any), How I work (research → architect → prototype → design and refine → test every layer → launch, a real sequence, so numbering is OK here), Toolbox (grouped by area, no logo walls) |
| `/hobbies` | Off duty: hobbies, each with its own achievements; located achievements are pins on the map, and a selected hike draws its trail on the map (see Hobbies below) |
| `/contact` | The handshake form plus a key card: email as plain text, GitHub, and the PGP fingerprint, LinkedIn and TryHackMe/HackTheBox once each exists (rows without a value are hidden) |
| `/accessibility` | Accessibility statement, linked from the header of every inner page and from Home's "?" dialog; also lists the credits (map data) |

**Footer.** No page has a footer. The Accessibility statement link is in the header of every inner page (and in Home's "?" dialog); the Open terminal button is in the header; the terminal shortcut toggle is in the terminal itself and in Home's tools; the CV link is in the "?" dialog, the terminal, `/about` and `/security`. Home has no footer either. On Home the Accessibility statement link, the CV link, GitHub and LinkedIn live in the "?" dialog; the bottom-left tools (Open terminal, Inspect, theme, Pause globe, shortcut toggle) are plain controls, not a footer.

**Nav order** (sets the direction of section transitions): Home < Work < Security < Systems < About < Hobbies < Contact < Accessibility.

## Field coordinates (the map)

Each section is a real place. Locations live in `content/site.ts` as a `locations` array, so places can be added or moved without touching components. Each entry: `{ id, section, name, region, lat, lon, description, route }`.

| Section | Place | Coordinates | Status |
|---|---|---|---|
| Work | The Caribbean: Buccoo (Tobago) | 11.17° N, 60.80° W | |
| Security | Russia: Chernyshevka | 55.96° N, 49.29° E | [PLACEHOLDER city] |
| Systems | Canada: Toronto | 43.65° N, 79.38° W | [PLACEHOLDER city] |
| About | Jerusalem, Israel | 31.78° N, 35.22° E | Final |
| Hobbies | Eilat, Israel | 29.56° N, 34.95° E | Easy to change later |
| Contact | Helsinki, Finland | 60.16° N, 24.93° E | Final |

Section names stay the same; the location is the "where" of each. The places are edited by hand in **`content/locations.ts`** (one entry per section, six in total, with comments explaining every field). Pages with no section of their own (`/accessibility`, 404, the challenge page `/ops-7f3a`) use Home's resting view. Case studies (`/work/[slug]`) use Work's place; every Systems level uses Systems' place.

**The geo layer.** One persistent layer in the root layout, outside the page transition, so it never reloads between pages:
- **World map:** full-viewport `<canvas>`, equirectangular projection, thin coastlines in a low-contrast slate, a faint latitude/longitude graticule with small degree labels along the top and right edges, and a small crosshair on the current target point.
- **Globe:** a small wireframe globe on its own `<canvas>` (orthographic projection, coastlines and graticule) with a dot for every location and the active one highlighted.
- Both canvases are `aria-hidden` decoration. All information is real HTML.

**Travel (the motion).** A flight moves the map's centre along the great circle (d3-geo `geoInterpolate`), rotates the globe to face the target the same way, and counts the coordinates line to the new values. Flights take about 700ms, ease-in-out. Zoom scales with distance: long journeys zoom out, travel and zoom back in; short ones (Jerusalem ↔ Eilat) zoom in on the region, so the movement is always visible, never a tiny pan. Where the target is the current point (About and Contact from Home's resting view on Jerusalem), the flight zooms from the regional resting view in to city level. Flights are interruptible: a new target retargets from wherever the camera is; flights are never queued.

**Graticule density.** Lines every 2° when zoomed in to a region (the Israel views), coarser steps (10°, then 30°) as the map zooms out, so labels never collide. Labels show only for lines on screen.

**Reduced motion:** The map fades and shifts instead of flying: it fades out (120ms), moves to the target, then fades back in while sliding 12px in the direction of travel (200ms). No pan, zoom, spin or count-up; coordinates update at once.

**Forced colors and `prefers-contrast: more`:** the map canvas is hidden (like the motifs); the globe stays only as a static outline in `CanvasText`. Nothing is lost, because everything on the canvases is decoration.

**Without JavaScript:** no map, no globe; the page works without them.

## Home

Home is the map (desktop layout; mobile below):
- **Background:** the world map, resting on Israel (Jerusalem) at a regional zoom.
- **Top left:** the name, large, on two lines ("Boaz" small and tracked, "King" big; shown in capitals by CSS only, the source text stays "Boaz King"), with a small "?" button next to it. Under the name: the live coordinates line (place name · lat · lon) in mono, updating as the map moves, then the one line "I design, build and secure digital products."
- **Left column:** the section menu, a vertical list of large bracketed items: [ Work ] [ Security ] [ Systems ] [ About ] [ Hobbies ] [ Contact ] (shown in capitals by CSS; the brackets are `aria-hidden`). This list IS the main nav on Home: `<nav aria-label="Sections">` with a list of real links. There is no header bar on Home.
- **Bottom right:** the globe.
- **Bottom left:** small and quiet: "Open terminal" and the Inspect toggles (UI / Code / System), plus the theme toggle, Pause globe and the terminal shortcut toggle. Not a footer; Home has none.
- **The "?" button** opens a small dialog: "How this site works" (the four sentences, updated to mention the map), the CV link, GitHub, LinkedIn (once added) and the Accessibility statement link. No photo on Home.

"How this site works" (3–4 sentences, `content/site.ts`): each section is a real place on the map (Work, Security, Systems, About, Hobbies, Contact), reached from the menu; the Inspect buttons show how any page is built; the terminal is a shortcut to everything; the Security page hides a challenge, and breaking in gets the CV.

**Hover and focus on a menu item:** the map flies to that section's place, the globe turns to face it, the coordinates line counts to the new values, the item turns grey, and a short description card appears next to the item. Leaving the item drifts back to the resting point. The card follows WCAG 1.4.13: it appears on focus as well as hover, it stays while the pointer is over it, and Escape dismisses it.

**Click or Enter:** the map zooms in on the point while the Home UI fades out, then the section page appears. This uses the existing view-transition system and replaces the old Home-to-section slide.

**Idle:** the map rests on Jerusalem; the globe turns very slowly and pauses on hover or focus anywhere in the menu. A visible "Pause globe" toggle stops it (WCAG 2.2.2). No idle motion under reduced motion.

**Mobile (< 768px):** the map stays as a simplified background (coastlines only, no degree labels); the globe moves to the top right and gets smaller; the menu is full-width. On touch, a preview must never be ambiguous: with JavaScript, each menu item is a button (`aria-expanded`) that opens its description card under it, and the card holds a real "Enter <section>" link; the first tap previews (and flies the map), the Enter link enters. Without JavaScript the items are plain links.

Not on Home: an intro paragraph, Explore links, featured projects (those stay on `/work`), a header bar.

Accessibility: one h1 (the name). The menu is a `<nav>` with a list of links; description cards are linked with `aria-describedby`. The coordinates line is plain text, not a live region (a counting value must not be read out). The "?" dialog is a native `<dialog>` with focus moved in on open and returned to "?" on close; Escape closes it. Without JavaScript: the name, tagline and menu links work, the map isn't drawn, and the "?" content (How this site works, CV, profiles, Accessibility statement) renders as a normal section below the menu.

Inspect on Home: UI = the grid, spacing and type redlines on the name, coordinates line and menu; Code = the components behind Home (`<HomeMenu>`, `<WorldMap>`, `<Globe>`, `<InspectControl>`) with real snippets; System = the request flow and real headers of `/`, plus the map facts (projection, data files and their sizes, frame budget and the measured frame time). The first UI draw-in on Home is still the signature moment of the site; the name is now its lead outline.

## Section pages on the map

- On every section page the map dives to street level in that section's own city (see **City maps on section pages** below), and the globe shrinks into the bottom-right corner showing where you are.

### City maps on section pages

Every section lives in its own city, shown at street level beside the content, the way `/work` does. Home stays the world map with the globe, unchanged.
- **Cities:** one per location. Each entry in `content/locations.ts` gets `city: { name, lat, lon, bbox, zoom? }`, and the city is the section's own place (the client's hand-edited places win over earlier drafts): Work → Buccoo, Security → Chernyshevka, Systems → Toronto, About → Jerusalem, Hobbies → Eilat, Contact → Helsinki. `/accessibility`, `/ops-7f3a` and 404 have no city and keep the world view.
- **Layout from 1024px:** the city map fills the right side of the page (columns 7–12, from under the header to the bottom of the viewport, behind nothing) at full strength, and the page content sits on the left (columns 1–6) on a solid page-background panel, so text never sits on the map. Pages that need full width keep their content full width with the city as a faint layer behind: Systems level pages and case studies. The ATT&CK table on `/security` stays inside the panel and scrolls within itself.
- **Below 1024px:** the city is a strip at the top of the page (30% of the viewport height, under the header), content below; the strip scrolls away with the page. This applies to every page with a city, including Systems levels and case studies.
- **What the map shows:** streets (main and fainter minor), coastline and water, parks, and a few place names (English where OSM has them), in the light and dark theme greys. No section accents on the map, with one exception: the hike line on Hobbies (see Hobbies → Trail map). No pins, project labels or interactive markers on any page except Work's and Hobbies' pins (both neutral, pointer shortcuts only; specified with each page).
- **Decorative:** canvas `aria-hidden`, nothing on it focusable; the city name and coordinates are text in the page's location line.
- **Transitions:** Home → section flies from the world to the city and zooms to street level, then the content appears. Section → section zooms out from the city, flies, and zooms into the next city; short hops (Jerusalem ↔ Eilat) only pull out to the regional view, long ones further. Within a section (Systems levels, case studies, write-ups) the city stays; it may pan or zoom in, but never pulls out to the world. The one exception is Hobbies: its achievements happen anywhere, so selecting one flies the map to its place (a regional view when it is outside Eilat), choosing a hobby fits its places, selecting a hike fits its whole trail and draws it, and "All" returns to Eilat. Reduced motion: an instant swap to the new city, no flight.
- **Data:** `scripts/bake-city.mjs` bakes every city (`public/geo/cities/<id>.json`, < 250 KB each), committed and self-hosted; no runtime fetches to anyone else, CSP unchanged. Only the current city's file loads; the destination city's file is prefetched on hover or focus of its nav link and during the flight.
- **Attribution:** "Map data © OpenStreetMap contributors" as one small line at the end of every page that shows a city (a plain paragraph, not a footer landmark: the site has no footer), and on `/accessibility`.
- **Inspect:** on split pages the right side is map, so UI and Code labels go to the legend (as on `/work` and Systems levels).
- **Performance:** draw only while moving, idle means no frames; street detail drawn only at city zoom.
- Moving between sections (header nav, terminal `cd`, Back/Forward) travels: the page fades out, the map zooms out to the world, flies to the new place, zooms in, and the new page appears.
- Leaving Home for a section zooms in: the Home UI fades, the map zooms in on the place, then the page appears.
- Each section keeps everything already specified: its theme and accent, Systems' Descend the stack, Security's CV challenge, Work's lenses, About's git log, Contact's handshake, Inspect and the terminal.
- Inner pages keep the header nav (now including Hobbies), plus a small "← Return to map" link that flies back to Home's view.
- Each section page intro shows its location line in mono, for example "About · Jerusalem · 31.78° N · 35.22° E" (the section word in capitals by CSS).

## Section themes

Each subject feels like its own world while the site stays one system: same fonts, same 12-column grid, same header, same spacing scale. Each theme changes only its accent color, a subtle background motif, one signature interactive element, and the flavor of its page transition.

- **Home, "The Sheet" (neutral):** the base slate theme. Each menu item takes its section's accent on hover and focus, and the map's hovered point and crosshair take it too, as a preview of where each one leads.
- **Design work, "Drafting table"** (projects tagged Design; `/work` filtered to Design): blueprint blue. Motif: very faint fine grid like cutting-mat graph paper. Signature: hovering or focusing a project shows its measurement redlines (the UI layer scoped to that item). Transition: content drops into place like a sheet aligning to registration marks.
- **Development, "The editor"** (projects tagged Development): a cool cyan-teal, distinct from blueprint blue. Motif: faint line numbers along the left margin of long pages. Signature: case study code panels show the real component, and a "view source" toggle reveals the JSX behind the section being read. Transition: content comes in line by line (fast, ≤400ms total).
- **Systems, "The network"** (`/systems`): steel blue-grey, with a soft signal green only for healthy/up states, never as a general accent (no hacker look). Motif: a faint static topology map. Signature: an interactive architecture diagram; hover/focus a node to highlight its connections and show specs (OS, role, ports). Optional slow packet along one route, paused on hover and removed under reduced motion. Transition: the new page connects in along the diagram lines.
- **Security, "The vault"** (`/security`): amber, with a muted red only for severity labels (critical/high). Motif: faint redaction bars and a document-classification header like a declassified report. Signature: write-ups start with key details redacted; "Declassify" (click or keyboard) reveals them. Severity as text + icon + color. Screen readers always get the full text; redaction is visual only. Transition: content unlocks with a short scan line passing over it.
- **About, "The workbench"** (`/about`): warm neutral (the off-white of the text, used as a highlight). No motif. Signature: "How I work" is a horizontal sequence that fills step by step as you scroll or tab through it.
- **Hobbies, "Off duty"** (`/hobbies`): a warm rose accent, distinct from every other section (see DESIGN.md for values and contrast). Motif: a faint field-notebook dot grid in the outer margins (decorative, not tied to any one hobby). Signature: achievements with a place are pins on the map; selecting an achievement in the list (or its pin) flies the map there; a hike draws its trail. Transition: the default directional slide.
- **Contact, "The handshake"** (`/contact`): blueprint blue. Signature: the PGP fingerprint and email shown as a "key card"; copy buttons confirm with a live "Copied" announcement.

Rules for all themes:
- Every accent passes WCAG AA in dark and light: ≥4.5:1 as text, ≥3:1 as UI. Each theme's colors are in DESIGN.md's contrast table with ratios.
- Motifs are decorative only: aria-hidden, low contrast, never behind body text strongly enough to hurt readability, removed under `prefers-contrast: more` and forced colors.
- Every signature interaction works with the keyboard, has a visible focus state, and has a reduced-motion version (no animation, same information).
- Themes apply through CSS custom properties scoped by a `data-section` attribute, so a page transition can crossfade the accent from one theme to the next. When moving between sections, the accent shifts during the transition.
- Case studies take the theme of their primary tag.
- No theme may break the don't list (no neon-green hacker look, no glow, no gradients, no stock photos, no shader effects). Animated motifs are allowed (see Look).

## About: "git log of me" (Workbench theme)

- The page reads as a commit history, newest first. The top entry is HEAD: what I'm doing now and what I'm looking for (job, freelance, collaboration).
- Each milestone is a commit: short hash, date, one-line message (e.g. "a3f9c21  First homelab: old laptop running Ubuntu Server").
- Selecting a commit expands it (button with `aria-expanded`) to show a short story (2–4 sentences), an optional photo with alt text, and the skills it added as diff lines ("+ Docker"). Added lines use a text "+" and the word "added" for screen readers, not color alone.
- A "Diff: then ↔ now" toggle shows skills as a before/after comparison: two columns on desktop, stacked on mobile, changed lines marked.
- Branch lines on the left connect the commits (decorative SVG, `aria-hidden`). Where the path forked (design → development → security), the history shows a merge, labeled in text.
- "How I work" and the toolbox stay on this page, below the log.
- Content: `aboutLog: { hash, date, message, story, photo?, alt?, link?, added[], lane?, merge? }[]`, plus `head` and `skillsThen[]` / `skillsNow[]` in `content/site.ts`. `merge` is the merge line in text ("Merge: hands-on IT into Computer Science"), shown with the commit's own message. A commit with no added skills shows no diff lines. Placeholders marked [PLACEHOLDER].
- HEAD also lists the languages I speak (Hebrew, English); the Toolbox's "Languages" are programming languages.
- A real `<ol>` of commits, each with a heading. Hashes in mono (allowed as code text). Reduced motion: commits expand instantly.

## Hobbies: "Off duty" (`/hobbies`)

- Content in `content/site.ts`. Hobbies are general and each holds its own achievements:
  - `hobbies: { id, name, description, since?, icon?, specialties?: string[], next?: { text, route? }, achievements: Achievement[] }[]`
  - `Achievement: { id, title, date, period?, description? (2–4 sentences), photo?, alt?, link?, stats?: { label, value }[], location?: { name, lat, lon }, route?: Route, completions?: { time, with, fastest? }[] }`
  - `date` is the sort key and the `<time>`; `period` ("2025–2026") is shown instead when a hike spans years. Equal dates keep content order.
  - `Route: { id, source: 'osm' | 'gpx', start: { name, lat, lon }, end: { name, lat, lon } }`. A hike done several times is one achievement with one route and its `completions`.
  - `stats` are free-form so they fit any hobby (hiking: "Distance: 62 km"; a race: "Time: 3:42:10"; a CTF: "Rank: 12th of 300").
  - Placeholders marked [PLACEHOLDER]: three example hobbies (hiking plus two unrelated ones) with 1–2 achievements each.
- Layout: each hobby is a section with an `h2`, a short description and its achievements as a real list, newest first, each with an `h3`. Each achievement expands with a button (`aria-expanded`) for the full story and photo.
- A hobby filter at the top: toggle buttons (`aria-pressed`) to show one hobby or all. The result count is announced via `aria-live`.
- Stats are text with labels, in tabular numbers (a `<dl>`).
- Map tie-in: achievements with a `location` get a pin on the background map; selecting the achievement (or its pin) flies the map there. Achievements without a location have no pin. Choosing a hobby in the filter shows all of its pins (the map fits them). Pins are mirrored by the HTML lists; the list is the keyboard and screen-reader route.
- Reduced motion: the map fades and shifts instead of flying; content appears instantly.

### Trail map (hikes on `/hobbies`)

- **Selecting a hike** (its row's expand button, or its pin) pulls the map out from Eilat's street level, fits the whole trail into the map area (with padding), then draws the route as a line from start to finish (about 1.2s, ease-in-out, the stroke traced along the path). Start and finish get small markers; their names are text in the hike's card ("Eilat → Timna Park").
- The line is the one section accent on any map: the Hobbies accent at full strength, on top of the map dimmed under it; the rest of the map stays quiet.
- Selecting another hike flies straight to the next trail (no return to Eilat in between) and draws its line. Closing the hike, choosing a hobby without hikes, "All", or leaving the page returns the map to Eilat.
- Hikes done several times (Sea to Sea, Golan Trail) have one line; the card lists every completion, the fastest marked in words.
- **Next up:** the planned full Israel National Trail (Eilat to Kibbutz Dan) can be shown as a dashed line in a quieter grey, labelled "Planned" on the map and in the text.
- **Route data**, baked once like the city maps: `scripts/bake-trails.mjs` takes the hiking route relations from OpenStreetMap via Overpass (Israel National Trail, Golan Trail, Sea to Sea), run locally, never at runtime. INT sections (Eilat → Timna, Jisr az-Zarqa → Tel Aviv, Tel Aviv → Jerusalem) are clipped from the INT relation between their start and end; the bake fails if a named point is more than 2 km from the trail. Each line is simplified to < 60 KB and saved as `public/geo/trails/<id>.json`, committed and self-hosted; the CSP is unchanged.
- **Own GPX (optional):** a hike with `source: 'gpx'` uses my own track instead. The raw GPX stays out of the repo and out of `/public` (`scripts/data/routes/<id>.gpx`, git-ignored); the bake keeps only coordinates (no timestamps or other metadata) and trims the first and last 200 m, so no home address is published.
- "© OpenStreetMap contributors" stays credited on `/hobbies`.
- **Accessibility:** the map and line stay decorative (`aria-hidden`). Every fact is text in the card: start, finish, time or days, completions, with whom. Selecting a hike from the keyboard does the same as a click; focus stays in the list.
- **Reduced motion:** no flight and no trace: the map jumps to the fitted view and the full line appears at once.
- **Mobile:** the strip fits the trail the same way, with a thicker line.
- **Performance:** a trail file loads only when its hike is selected, prefetched on hover or focus of its row. Frames are drawn only while flying or tracing.

## Work: "Lenses" (`/work`)

- Project rows as designed, plus a lens switch at the top: Design / Code / Systems / Security, as a radio group or toggle buttons with `aria-pressed`, keyboard operable.
- Switching lens re-renders every row to show that side of the project: Design → main screen or wireframe image (with alt text); Code → one key snippet (short code panel) or the stack; Systems → a mini architecture diagram (SVG, title + text alternative); Security → the threat model in one line + the main protection.
- Rows crossfade and morph between lenses (view transitions, ≤350ms). Lenses are neutral: no section accent on the switch or the rows, the page keeps one look. Reduced motion: instant swap.
- A one-line explanation under the "Lens" label says what a lens is: it changes what each project shows, not which projects are listed.
- Lenses work alongside the discipline filters: filters choose which projects, lenses choose what you see of them. The result count is announced via `aria-live`.
- The chosen lens is in the URL (`?lens=security`), so it is shareable, and carries into the case study: the case study opens at the matching section.
- A project with no content for a lens shows "Not part of this project" in muted text instead of hiding, so the list doesn't jump.
- Content: each project gets `lenses: { design?, code?, systems?, security? }`. A design lens can be text only (`note`, e.g. "Screenshots coming", "UI not designed yet") until there is an image, or a set of app screens (`images: { src, alt, caption }[]`, stripped of metadata, under `public/images/<slug>/`).
- Overview shows the project's image when there is one; until then it shows the project's real lens content in the same 16:10 frame (code, else security, else systems), never a placeholder frame.

### Case study content (real projects)

- **Header:** title, status, one-line lead, meta (role when given, year or period, status detail), links (live site, repo, related pages) as real links, tags and stack depth.
- **Screens gallery:** a project with `images` gets a "Screens" section after the opening section: every screen in order, with its caption and alt text. The Design lens on `/work` and Overview show the first three screens side by side; `?lens=design` opens the case study at Screens (or Design decisions when there are no screens).
- **Sections, in template order, each only when it has real content:** the opening section; screens ("Problem", or a project-specific title such as "How it works"); design decisions (chose / rejected / why); how it's built (prose, titled lists such as Features or Modes, stack, up to two code excerpts with their language); system architecture; security (threat model as prose or a table, protections, privacy, testing); outcome (metric, result, how it was measured; optional "last tested" date and device); build log; lessons learned (one quoted lesson, then a short table: what went wrong, what it did, the fix); next.
- **Metrics** that will be re-measured carry a "last tested" date and device, so they can be updated as tests grow.
- **No invented content:** a section, table column (e.g. likelihood) or lens with nothing real is left out or shows "Not part of this project". No generated fallbacks.
- Clicking a row keeps the existing morph into the case study.

### Work as a city map

Entering Work, the map flies to the Caribbean and keeps zooming down to street level in one place (Buccoo, Tobago: a village with its bay, Bon Accord Lagoon, Buccoo Reef and Pigeon Point; chosen over San Juan by the client, and OSM has enough detail there). Each project and each work experience is a different place in that city.
- **City config:** `workCity: { name, region, lat, lon, bbox, zoom? }`, kept with the other places in `content/locations.ts` (the hand-edited places file) and exposed as `site.workCity`. Changing city means changing `workCity` and re-running the bake script. The street-level zoom is fitted to the bbox at runtime (it depends on the map area, which is a column at lg and a strip on phones); the optional `zoom` only multiplies the fit (default 1).
- **City layer:** sea and coastline, inland water and wetland, parks, the reef outline, main roads and (fainter) minor streets, plus a few place names, drawn on the same persistent map canvas. It fades in as the zoom passes city level, so it reads as one continuous dive from the globe. The world grid, degree labels and the world coastline fade out at city zoom.
- **City data:** `scripts/bake-city.mjs` takes the bbox, pulls OpenStreetMap data once from the Overpass API (run locally, never at runtime; the raw response is cached in the git-ignored `scripts/data/` so re-baking does not call the API again; the script fails if a ring does not close or the output passes 250 KB), simplifies it and writes `public/geo/work-city.json` (< 250 KB raw). Committed, self-hosted, no runtime fetches to anyone else, CSP unchanged. The "© OpenStreetMap contributors" attribution is shown on `/work` and in the credits on `/accessibility`.
- **Places:** every project and experience gets `cityLocation: { name, lat, lon }` (a neighbourhood or landmark). Pins: projects are numbered circles matching their row numbers; experiences are squares. A pin's small label (the place name) appears when its row or pin is hovered or focused. In-progress items show their status on the pin too.
- **List and map are linked, both ways:** hovering or focusing a row highlights its pin and gently pans the map toward it. Hovering a pin highlights it and brings its row into view in the list (shown as if hovered); clicking a project pin opens its case study, clicking an experience pin opens that experience in the list. Pins are pointer shortcuts only: the list stays the keyboard and screen-reader route. Filters and lenses hide or dim the pins of projects that don't match.
- **Opening a project:** the map zooms further onto its pin while the row morphs into the case-study header (the existing morph; no section-travel fade, since the place doesn't change). The case study (a full-width page) keeps the city faint behind the content with its pin at the map's anchor point, and the place name in the location line ("WORK · Pigeon Point, Buccoo · 11.16° N · 60.84° W"). Previous / Next travels across the city to the next pin. Back reverses all of it.
- **Experiences** are listed on `/work` under the projects (`h2` "Experience", each a `<details>` with the role as its summary), expand in place, and the map pans to their pin. Each has a square pin at a place inside the city bbox.
- **Layout:** as every section page (City maps on section pages): at lg the list sits in the left panel (columns 1–6) and the city fills columns 7–12; below lg the strip at the top shows all pins, with the list below; tapping a row moves the map to its pin.
- **Reduced motion:** no fly or zoom; the map jumps (with the usual fade and shift).
- **Accessibility:** the canvas stays `aria-hidden`; every pin is mirrored by its row in the list, which is the keyboard and screen-reader route; place names are text in the rows. Pins are not separate tab stops.
- **Performance:** city detail is drawn only at city zoom; idle means no frames.

## Contact: "The handshake" (`/contact`)

- A three-step form styled as a TLS handshake, with a step indicator labeled in plain words:
  1. ClientHello: "Who are you" (name, email).
  2. Negotiate: "What's this about" (large radio buttons: Job opportunity / Freelance project / Collaboration / Just saying hi).
  3. Key exchange: "Your message" (textarea).
- On success, a short handshake diagram completes (client ↔ server arrows) and shows: "Connection established. Message received. I'll reply within a few days." No emoji. The reply time is one string in `content/site.ts` (`contact.replyTime`). Reduced motion: static diagram and message.
- Next to the form, a "key card": email as plain text (always visible, selectable), PGP fingerprint, GitHub, LinkedIn, TryHackMe/HackTheBox (a row shows only once it has a real value), each with a copy button that announces "Copied" via `aria-live`.

Form behavior and accessibility:
- The steps are progressive enhancement. Without JavaScript it is one normal form with all three fields.
- Each step validates before moving on. Errors appear next to the field, linked with `aria-describedby`, and say how to fix the problem. Focus moves to the first error. Nothing is lost when going back a step.
- Back/Next buttons; the step indicator is a labeled list with `aria-current="step"`. No CAPTCHA.

Sending (secure by design):
- A Next.js route handler at `/api/contact`: validates and length-limits every field server-side (zod), rejects submissions with the hidden honeypot field filled, and applies a simple per-IP rate limit.
- Sends through Resend (the `resend` package, server-side) configured by environment variables (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and optionally `CONTACT_FROM_EMAIL`), never hard-coded. A `.env.example` lists those names with empty values. Until a sending domain is verified in Resend, its onboarding sender only delivers to the Resend account's own address.
- After a no-JavaScript submit the visitor lands on `/contact/sent` or `/contact/error` (static pages, not indexed, in the same Helsinki layout as `/contact`).
- If the env vars aren't set, the form shows a clear message with the email address instead of failing silently.
- Never reflects user input as HTML; returns generic error messages; logs no message bodies.
- CSP `connect-src` changes only if needed.

## Security page (`/security`, Moscow): order and blocks

In this order on the page, all in the Vault theme and under the accessibility rules below:

1. **`h1`, then "Skip the challenge, download CV (PDF)", then the target brief and the CV challenge** (as specified in Break in to get my CV).
   - **Challenge engine.** The challenge's simulated machine sits behind a small interface (a filesystem, users, a current user and directory, sudo rules, command handlers), so the Linux OS simulator project can later replace it as the challenge engine without changing the challenge UI. The interface is documented in DESIGN.md (The vault → Challenge engine).
2. **Write-ups** (classified-report style, redacted until "Declassify", severity as icon + text): "A rule that never fires looks like a rule that works" (shipped, from the SOC lab: built-in sibling rules that silently claimed events, how each was found, and the CI guard that now fails the build; severity Informational), "Pentesting this portfolio", "OWASP Juice Shop: 3 findings", "Attack and detect: SSH brute force". Each carries its status (see Project status); planned ones are hidden.
3. **Detection coverage:** a MITRE ATT&CK grid (tactics as columns, techniques as cells) showing which techniques my detection lab catches: **Detected / Partial / Not yet**, each as icon + word + color. It is a real table, scrolls horizontally inside its own container, and has a summary line ("12 of 40 techniques detected"). Every cell links to the SOC lab's rules on GitHub (`wazuh/rules/local_rules.xml`; a technique covered only by a built-in Wazuh rule links to where the repo documents it). **Data comes from the SOC lab's real ATT&CK Navigator layer:** `docs/attack-coverage.json` from the Home-SOC-Lab repo is copied to `content/attack-coverage.json`, and `node scripts/sync-coverage.mjs` converts it into the grid (technique IDs; one tactic per technique from a table in the script; a technique with a custom rule is Detected and shows its highest rule level; built-in-only coverage, such as T1098 from built-in rule 60154, is Partial). Only techniques in the layer (plus the built-in-only list) appear; the summary line is computed from that data. Placeholder data marked [PLACEHOLDER]. Until there is real data, the block shows a Coming soon panel, switched by `coverageStatus: 'coming-soon' | 'live'`.
4. **Practice:** TryHackMe, HackTheBox and CTF results as a small stats block (platform, rank or level, rooms / machines, date), each linking to my profile.
5. **Certifications:** name, issuer, status (earned / in progress, icon + word), date. Hidden (here and on `/about`) while the list is empty.

## Break in to get my CV (Security)

A guided, fully simulated, client-side challenge on `/security`. No real vulnerabilities, nothing executes, no real credentials anywhere.

The frame:
- `/security` opens with a "Target brief" (classified-document style): "Objective: retrieve the file cv.pdf from this site. Authorized engagement. Simulated environment." A "Start engagement" button begins it.
- A mission tracker (fixed panel, collapsible) shows the stages as locked, current or done. Progress is saved in `sessionStorage`.
- An elapsed-time counter that stops at the end ("Time to root: 06:42"). Opt-in, hidden by default, does not run unless turned on.

The stages (each teaches one real technique and has 3 progressive hints: nudge → direction → answer):
1. **Recon:** "Look where developers leave notes." The flag is in an HTML comment in the page source. Found via View Source / DevTools Elements, or via the site's Inspect → Code layer, which shows the comment while this stage is active (so mobile users can play).
2. **Enumeration:** "Every site tells crawlers where not to look." The comment points to `/robots.txt`, which disallows a hidden path (`/ops-7f3a`). That page is a fake "internal ops" login screen.
3. **Traffic:** "Watch what the server whispers." Responses on `/ops-7f3a` carry a custom header `X-Ops-Hint` with a base64 string, visible in DevTools Network or in the site's Inspect → System layer, which lists the real response headers.
4. **Decode:** "It's not encrypted, it's encoded." Decoding the base64 (the terminal's `decode` command, or any tool) gives a username and a passphrase hint.
5. **Access:** in the site terminal (backquote, or an "Open terminal" button in the header or Home's tools): `ls`, `cat notes.txt`, `whoami`, `ssh boaz@ops`, which prompts for the passphrase. The correct passphrase grants a shell.
6. **Privilege escalation:** `sudo -l` reveals one allowed command; using it reads `/root/cv.pdf`. The terminal plays a short "ACCESS GRANTED" sequence, then the CV opens/downloads (static file at `/files/cv.pdf`), a completion card shows time, hints used and "What you just did" (one plain line per stage naming the real technique: source review, robots.txt enumeration, header inspection, base64 decoding, credential reuse, sudo misconfiguration, and how I defend against each), and a "Contact me" button.

Also: `/.well-known/security.txt` as a real, valid file (RFC 9116), with a hidden comment line referencing the challenge as an easter egg.

Terminal additions: `help`, `ls`, `cat`, `cd`, `pwd`, `whoami`, `decode <base64>`, `ssh`, `sudo -l`, `sudo <cmd>`, `hint`, `progress`, `clear`, `exit`, and `skip` (reveals the CV directly). Tab completion and up/down history. Wrong commands give in-character but helpful errors that point toward the next step.

Must-haves (recruiters must never be blocked):
- A plain "Skip the challenge, download CV (PDF)" link, always visible on `/security` (directly under the `h1`), and the CV link on `/about`, in Home's "?" dialog and in the terminal (`cv`). The CV is never only behind the game.
- The challenge is optional; the security write-ups below it work without playing.
- No browser storage beyond `sessionStorage` progress; no tracking.

Security hygiene:
- No real secrets anywhere. The passphrase is a game string, the fake login cannot submit anywhere, and the hidden path is a static page.
- The CSP stays strict; the terminal uses no `eval` and no `innerHTML` with user input (text is rendered safely).
- `X-Ops-Hint` is set only on the `/ops-7f3a` route via `next.config` headers.
- `robots.txt` still allows normal indexing of real pages; the challenge pages are `noindex`.
- The public `cv.pdf` has personal metadata stripped (author, software, edit history). Until the real CV is supplied, `/files/cv.pdf` is a one-page placeholder PDF with no metadata, clearly marked as a placeholder.

Accessibility:
- Playable by keyboard and screen reader: terminal output is an `aria-live` log, mission tracker updates are announced, hints are buttons.
- Every DevTools step has an in-site alternative (Inspect layers and terminal), so nobody needs desktop DevTools.
- The "ACCESS GRANTED" sequence respects reduced motion (static message) and never flashes.

## Descend the stack (Systems)

The visitor zooms from the internet down to the OS, one level at a time. Each level is its own route, so it is linkable and Back works.

| Route | Level |
|---|---|
| `/systems` | Overview: the whole stack as a vertical "depth gauge", with an "Enter" button at the top |
| `/systems/internet` | 1 Internet: DNS, domain, registrar, global routing. The request starts here. |
| `/systems/edge` | 2 Edge: CDN, TLS termination, WAF, DDoS protection, security headers |
| `/systems/network` | 3 Network: router, firewall rules, VLANs/segments, VPN, reverse proxy |
| `/systems/host` | 4 Host: physical/virtual servers, hypervisor, hardware specs |
| `/systems/containers` | 5 Containers & services: Docker/compose stacks, what runs where, ports |
| `/systems/os` | 6 OS: kernel, users & permissions, services/daemons, hardening, logs |

Each level shows:
- An interactive SVG diagram. Every node is a focusable button; selecting a node shows its details in a side panel (role, specs, ports, config notes).
- One node per level is the "way down" (highlighted, labeled "Go deeper: <next level>"). Selecting it zooms into the next level.
- "Work at this level" (between the diagram and the info blocks): the featured item whose `primaryLevel` is this level, shown large (title, one-line outcome, tags, period). A project links to its case study with the project morph; an experience entry expands in place (disclosure). Other items that touch this level are listed below as "Also at this level". Items with a `nodeId` are highlighted on that node ("has related work", in text) and listed in the side panel when the node is selected. A level with no work hides the section entirely, and the build logs a warning naming the level.
- Three short blocks: "What lives here", "How I secure it" (amber), "Tools I use".
- All content comes from `content/site.ts` (a `systemsLevels` array), with placeholders based on a typical homelab.

Content model additions:
- Projects and work-experience entries get `stackLevels` (one or more of internet | edge | network | host | containers | os) and `primaryLevel` (where the item is featured), and optionally `nodeId`.
- Work experience: `{ id, role, organisation, period, summary, whatIDid[], tools[], stackLevels, primaryLevel, nodeId?, link? }`. No case study page.
- Placeholders: one placeholder project or experience at every level, clearly marked "[PLACEHOLDER]".

Zoom transition:
- Going deeper: the selected node scales up and becomes the frame of the next level's diagram (shared view-transition-name). The old level falls away behind it. About 450ms.
- Going up: the exact reverse; the current diagram shrinks back into its node on the parent level.
- Jumping several levels via the gauge: one quick continuous zoom, not each level played in turn.
- From a case study to a level: the zoom transition.
- Reduced motion: instant swap with a brief crossfade only.

Navigation aids:
- A fixed depth gauge, on the left on desktop and as a compact top bar on mobile: 6 ticks, the current level highlighted, each tick a link. It works like breadcrumbs: `nav aria-label="Stack depth"`, `aria-current="page"` on the current level.
- Keyboard: ArrowDown/PageDown go deeper along the "way down" node; ArrowUp/PageUp go up a level. Only active when focus isn't in an input. Shown in a small hint and on the accessibility page.
- "Go up" and "Go deeper" buttons at the bottom of each level.
- The OS level ends with "Back to surface" (zooms all the way out) and a link to the Security page: "See how I attack and defend this stack."
- Case study pages show a small "Stack depth" strip with the levels the project touches, each linking to that level.

**Level status (coming soon vs live).** Each level in `content/site.ts` has `levelStatus: 'coming-soon' | 'live'`. All six are live since December 2026; coming-soon support stays in the code (unused) for future levels.

**Live level content** (`live` on each level, only real facts):
- `nodes: { id, label, role? }[]`: the level's real components. `links: { from, to, label? }[]` only where the relation is stated in the content (no implied wiring). The **way down** is its own extra node at the end of the diagram ("Go deeper: <next level>"), not one of the real components.
- The details panel shows a node's label, role and related work; specs, ports or health only when they exist as data (no "Up" state without real health data).
- `work: { featured, also[] }`: chosen per level, each item `{ project? | experience? | title?, text, nodes? }` with a level-specific line, so one project can be featured on several levels (Velhunt on Internet and Edge). `title` is for work without a page ("This portfolio"). `nodes` marks those nodes "Has related work". This replaces picking the featured item by `primaryLevel`.
- `whatLivesHere?` (defaults to the node list), `secure` ("How I secure it"), `tools[]`.
- `next?`: planned work at this level, shown as one small "Next at this level" line, never as work items.
- **The dive always works:** all seven routes, the depth gauge, the zoom transitions, Go deeper / Go up and the stack keys work at every level, live or not. The gauge marks coming-soon levels with the words "Coming soon" beside the tick.
- **A coming-soon level shows:** its `h1`, its one-line description ("Level 4 · Host: the machines everything runs on"), a simple **outline diagram** (shapes only, no node names or details, the way-down shape still marked so the zoom has somewhere to go), and a **Coming soon panel** (see DESIGN.md) saying what will be documented there and naming the project(s) planned for it. Nothing else: no placeholder text, no fake metrics, no empty "Work at this level", no info blocks.
- **A live level shows** the full spec above (interactive diagram, details panel, Work at this level, the three info blocks). Its diagram uses that level's real components, and every metric (scores, grades, detection counts) comes from `content/site.ts` as data with a label and a unit, never typed into a component.
- **Planned per level** (named in each Coming soon panel as plain text on the level; full content later):
  - Internet: "This portfolio": domain, DNS, deployment.
  - Edge: "This portfolio": TLS, CSP and security headers with their real grades (securityheaders.com, Mozilla Observatory); later the private CA and mTLS from the homelab.
  - Network: "Zero-trust homelab": OPNsense, segmented VLANs, WireGuard; and "Network intrusion detector": a packet parser that detects port scans, ARP spoofing and DNS tunneling.
  - Host: "Zero-trust homelab as code": Proxmox provisioned with Terraform and Ansible, CIS hardening, Lynis / OpenSCAP scores before and after.
  - Containers: "Mini container runtime" (Go or Rust): namespaces, cgroups, pivot_root, seccomp, escape attempts.
  - OS: "Linux OS simulator" (scheduler, virtual filesystem, users and permissions, sudo, cron, syscalls) and "Server hardening".

"Trace a request" (signature moment), on `/systems/internet`:
- Two traces, chosen with two toggle buttons (`aria-pressed`): **"A page of this site"** and **"A Velhunt location update"** (phone GPS (geolocator) → Socket.IO over HTTPS → Velhunt server → game state in memory → visibility check (who may see this position) → only the allowed phones receive it). The original:
- A toggle, "Trace a request", marked **"Live path: this site"**. A single packet follows a real request to this portfolio: DNS lookup (Internet) → Vercel edge and TLS (Edge) → security headers (Edge) → Next.js route, served from the edge (Edge) → response back to the browser. Each stop is tagged with the level it really belongs to.
- A stop shows its full step (one line on what happens there, and "I worked here: <title>" with a link when that level has a featured item) only when its level is live. At a coming-soon level the stop shows the level's name and "Coming soon".
- This site is hosted on Vercel, so its live path never touches the Network, Host, Containers or OS levels (those belong to the homelab). The trace says so in one line under the schematic ("The homelab levels aren't on this site's path") rather than pretending a request passes through them. A second, homelab path can be added once those levels are live.
- It advances by itself every few seconds, with visible Pause, Next and Previous controls (WCAG 2.2.2). Reduced motion: no animation, a stepped list with Next and Previous.

Accessibility:
- Each level has its own `<h1>`, title and focus-on-arrival like every other page.
- Every diagram has a text alternative: an expandable list of its nodes and connections with the same details as the side panel.
- The side panel is a labeled region. Selecting a node moves focus to it, and Escape returns focus to the node.
- Node states (selected, way down, healthy, has related work) use text and an icon, never color alone.
- Work items are a real list (`<ul>`), each with a heading. Experience disclosures use native `<details>/<summary>` (or a button with `aria-expanded` and `aria-controls`).
- Mobile: diagrams simplify to a vertical stack of nodes; the depth gauge becomes a compact top bar.

## Connected transitions

The site should feel like one continuous space. Built on the View Transitions API through React's `<ViewTransition>` (stable in the installed Next.js 16.4 / React 19.3, so no experimental flag is needed) with matching `view-transition-name` values on shared elements.

- **Project → case study:** the clicked project row's title, tags and number morph into the case study header while the row expands upward to fill the page. The rest of the list falls away. Back reverses it exactly.
- **Featured items on Systems stack levels** that are projects use the same morph into their case studies.
- **Previous / Next project** at the end of each case study use the same morph, so projects can be browsed as a sequence.
- **Section → section:** the header and Inspect control stay fixed and never re-animate. Content moves along the grid's horizontal axis in nav order (going right in the nav slides content left, and the reverse), so pages feel like neighbours on one sheet. At the same time the map flies from the old section's place to the new one (it lives outside the page snapshot, so it keeps moving live during the transition). Back and Forward fly too.
- **Home → section:** the map zooms in on the section's point while the Home UI fades out, then the section page appears. Replaces the Home slide.
- **Section → Home** ("Return to map", the wordmark, `cd ~`): the reverse: the map pulls back to the resting view while the page fades out and the Home UI fades in.
- **Nav:** a single active indicator slides to the new item.
- **Inspect:** the 12-column grid lines (UI layer on) stay in place across pages. Inspect on/off state and the chosen layers persist across navigation.

Motion rules:
- Transitions 250–450ms, ease-out, transform and opacity only, no layout thrash. Never block clicks; a new click cancels a running transition.
- `prefers-reduced-motion`: no morph, no slide, no map flight; page changes become a short crossfade (≤150ms) and the map fades and shifts to its new place.
- Browsers without View Transitions: normal instant navigation (progressive enhancement, nothing breaks).

Accessibility for navigation:
- After every route change, move focus to the new page's `<h1>` (`tabindex="-1"`) and announce the page title in an `aria-live` region.
- Scroll to top on new pages; restore the scroll position when going Back.
- Back/forward buttons and direct URL loads all work. The browser Back button always returns to the previous page (including from a section back to Home), with the map travelling back too. Every page works with JavaScript disabled (server-rendered); controls that need JavaScript are hidden when it is off.
- The skip link works on every page.

## Extras

- **Site terminal**: one global terminal on every page, opened with the backquote key (detected by `event.code === "Backquote"`, so it works on Hebrew and other layouts; ignored while focus is in an input, textarea or contenteditable) or an "Open terminal" button (Home's tools, the section header). A toggle in Home's tools and in the terminal's title bar turns the shortcut off. Home's tools stay on screen (sticky to the bottom) at every window size. The Security challenge runs as a mode inside this same terminal. See Site terminal below.
- Real security headers in production, shown in the System layer.
- Fast: Lighthouse 95+ on performance, best practices and SEO; 100 on accessibility.

## Site terminal

One terminal, global, on every page. The Security challenge is a mode inside it (`ctf`), not a separate terminal.

Commands:
- `help`: all commands, grouped (Info / Navigate / Site / Fun)
- `whoami`: one-paragraph intro + current status (HEAD from the About log)
- `about`: short bio + "open" link to `/about`
- `cv`: link to the CV PDF (download) + one-line summary
- `github`, `linkedin`: print the URL as a link and open it in a new tab on Enter
- `contact`: email (plain text), PGP fingerprint, links; `contact --copy email` copies the email
- `projects`: numbered list (number, title, tags, one-line outcome)
- `open <n|slug>`: opens that project's case study (morph transition)
- `cd <page>`: `cd work | security | systems | about | hobbies | contact | ~`, with the normal page transitions (and map flight); `cd ..` goes up (Systems levels too)
- `hobbies`: lists the hobbies, each with its achievements count and a link to it on `/hobbies`
- `ls`: lists the pages like a directory (including `hobbies/`)
- `systems <level>`: jumps into a Systems level (internet, edge, network, host, containers, os)
- `theme dark|light`
- `inspect on|off|ui|code|system`: controls the Inspect layers
- `ctf`: starts or resumes the Security challenge mode; `exit` leaves the mode but keeps progress
- `history`, `clear`, `exit`
- Fun: `sudo hire boaz` prints a short "permission granted" message and opens contact.
- Unknown commands: "command not found: X. Try 'help'." with the closest command suggested on a typo ("Did you mean 'projects'?").

Behavior:
- Tab completion for commands, page names, project slugs and Systems levels. Up/Down for history (kept in `sessionStorage`).
- Every link printed is a real, focusable `<a>`. External links use `rel="noopener noreferrer"`.
- Commands that navigate (`cd`, `open`, `systems`, and `sudo hire boaz`) close the terminal first, then run the page transition, then reopen it on the new page so the visitor can keep typing; the new page's title is announced.
- The open state is restored only after navigations the terminal itself started. On reload, Back/Forward or a normal link click, the terminal starts closed.
- All data comes from `content/site.ts`, never duplicated.
- First open shows one line: "Type 'help' to see commands, or 'ctf' to try breaking in."

Security: a pure JavaScript command parser with an allowlist of commands; no `eval`; no `innerHTML` with user input (text nodes only); links come only from `content/site.ts`, never from user input.

Accessibility: a dialog labeled "Site terminal"; focus moves to the input on open and returns to the trigger on close; Escape closes it. Output is an `aria-live="polite"` log and command results are announced. The shortcut can be turned off in Home's tools and the terminal's title bar (WCAG 2.1.4) and is documented on `/accessibility` with the command list. Every command has a normal on-page equivalent; nothing is terminal-only.

## Accessibility (hard requirement, not polish)

Target: **WCAG 2.2 Level AA**, which also satisfies Israeli Standard **IS 5568** and the EU/US equivalents. Accessibility overrides visual style if they conflict.

### Structure & semantics

- Correct `<html lang>`, one `<h1>` per page, no skipped heading levels.
- Landmarks: header, nav, main (no footer); `aria-label` on multiple navs.
- "Skip to main content" link, first focusable element, visible on focus.
- Native elements first (`button`, `a`, `details`, `dialog`). ARIA only when no native element fits.
- Unique, descriptive `<title>` per page.

### Keyboard

- Everything usable with keyboard only: nav, filters, Inspect layers, theme toggle, expandable panels, terminal, case study navigation, Previous / Next project.
- Logical tab order, no keyboard traps, Escape closes any overlay/terminal and returns focus to the trigger.
- Visible focus indicator on every interactive element, at least 3:1 contrast, never hidden behind sticky headers.
- Terminal shortcut must not hijack typing in inputs (no trigger while focus is in an input, textarea or contenteditable); document it and allow turning it off.
- Code panels that scroll horizontally are keyboard-focusable so they can be scrolled without a mouse.

### Visual

- Text contrast ≥ 4.5:1 (large text ≥ 3:1), UI components and graphics ≥ 3:1, in BOTH themes, including Inspect annotations and the amber/blue accents.
- Never use color alone to convey meaning (tags, security notes, diagram states also get text or icons).
- Works at 200% zoom and at 320px width with no horizontal scrolling.
- Respects user text spacing overrides without clipping.
- Touch targets at least 24×24px (aim for 44×44).
- Respect `prefers-reduced-motion` (no draw-in animation, no page morph or slide, instant transitions) and `prefers-contrast`.
- No content flashes more than 3 times per second.

### Images, diagrams, media

- Meaningful alt text on every informative image; decorative images `alt=""`.
- Every SVG diagram has a title plus a text alternative: a short description and an expandable text/list version of the same flow.
- Any video gets captions; no autoplay with sound.

### Screen readers

- Inspect layer toggles announce their state (`aria-pressed`). Overlay labels must not create noise when off, and their info is available as a readable list when on.
- Project filters announce the result count via an `aria-live` region.
- Terminal: a dialog labeled "Site terminal"; output in an `aria-live="polite"` log; input has a label.
- Theme toggle has an accessible name and state.
- Links describe their destination (no "click here", no context-free "read more").
- Contact form (if any): visible labels, errors tied with `aria-describedby`, error text that says how to fix it, no CAPTCHA puzzles.

### Map and globe

- Both canvases are `aria-hidden` decoration; everything they show also exists as HTML (menu, coordinates line, description cards, achievement lists and stats).
- Menu text, the coordinates line and the degree labels meet AA (degree labels are informative: ≥4.5:1). Coastlines, graticule lines and motifs are decorative.
- The idle globe turn has a visible pause control (WCAG 2.2.2) and does not run under reduced motion.
- Hobby map pins are pointer shortcuts only; the achievement list is the keyboard and screen-reader route.

### Accessibility statement (`/accessibility`)

- The map section: what the map shows, that it is decorative, how to pause the globe, and that every place and pin is available in the page text.
- Standard followed (WCAG 2.2 AA / IS 5568), what was made accessible, known limitations, date last updated, assistive tech and browsers tested.
- Accessibility coordinator: name and email (and phone, only if one is given), from `content/site.ts`.
- "Tested with" lists only tests that really ran.
- How to report a problem.

Do NOT install an accessibility overlay/widget plugin. Build it accessible instead.

## Project status (applies to every project, write-up and level item)

Most security and systems projects are still being built (over roughly 20 weeks from December 2026). The site shows this honestly and grows as they ship.

- Every project, write-up and level item in `content/site.ts` has `status: 'planned' | 'in-progress' | 'shipped'`, plus optional `progress: { current, total, unit: 'week' | 'stage' }`, `startedAt` and `shippedAt` (ISO dates; a month `2026-11` is allowed, with display text), and `buildLog: { date?, state?, text }[]`. Entries with a `state` (`done` / `in-progress` / `not-started`) are grouped under those headings; dated entries are listed newest first.
- **Shipped:** shown normally, no badge.
- **In progress:** shown with a status badge (icon + words, e.g. "In progress · week 3 of 4") and whatever is finished so far. Its case study shows a **Build log** (dated, or grouped by Done / In progress / Not started) in place of the Outcome section, plus its measured results so far when there are any, and a **Next** list.
- **Planned:** hidden from visitors everywhere: no row, no pin, no case-study route (it 404s), not in Previous / Next, not in the terminal (`projects`, `open`, Tab completion), not in "Work at this level", not in Inspect excerpts or the sitemap. They show only with the dev flag `NEXT_PUBLIC_SHOW_PLANNED=1` (local builds), marked "Planned".
- **Numbers:** project numbers ("01", "02", …) count only the visible projects, in content order, so there are never gaps. One function computes them for rows, pins, the case-study header, Previous / Next and the terminal's `open <n>`.
- The "Coming soon" panels on Systems levels and Security blocks name planned work as plain text on the level or block, not as project records, so naming it never exposes a hidden record.

## Content

Use clearly marked placeholders. Keep ALL content (name, bio, projects, links, certs, accessibility coordinator) in one file, `content/site.ts`, so it can be swapped without touching components.

## Tech

Map: `d3-geo` (projections, `geoInterpolate`) and `topojson-client`, with `world-atlas` 110m data from npm, self-hosted under `/public/geo` (no external fetch; the CSP stays strict). The 10m land data is used only where the map zooms in close (the Israel region), pre-cut. Lakes (not rivers) come from Natural Earth 10m lakes (public domain), downloaded once and baked into the same file, so small water bodies like the Dead Sea and the Sea of Galilee are on the map. Geo data loads lazily after first paint, so the name and menu appear instantly. Canvases draw with `requestAnimationFrame` only while animating (idle = no frames, except the slow globe turn), respect `devicePixelRatio`, and resize with the viewport. Map colors come from theme tokens (dark and light); the map and globe use white and greys only, never section accents (places, crosshair and the globe's active dot included). The one exception is the hike line on Hobbies (Hobbies → Trail map).

Next.js (App Router) + TypeScript + Tailwind. Static where possible: every page is prerendered; the only server code is the `/api/contact` route handler. Because of that route (and because security headers come from `next.config` `headers()`, which a static export ignores), the site deploys to a host that runs Next.js server functions (for example Vercel), not to plain static file hosting. The folder already has `package.json`, `.claude/`, `.agents/` and `.impeccable/`: set Next.js up inside this existing folder later and never delete those.
