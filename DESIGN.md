---
name: Boaz King — Portfolio
description: Calm, dark slate surface; a drafting-film Inspect layer shows the real grid, code and infrastructure underneath.
colors:
  # Dark theme (default)
  bg: "#0f141b"
  surface-1: "#151b24"
  surface-2: "#1b222d"
  surface-3: "#222a37"
  text: "#e7eaef"
  text-secondary: "#b4bcc8"
  text-muted: "#8f98a6"
  border: "#262f3c"
  border-strong: "#6d7a8c"
  design-accent: "#78aef5"
  security-accent: "#e8ad4a"
  focus-ring: "#9cc4fa"
  on-accent: "#0f141b"
  map-bg: "#07080a"
  map-line: "#263137"
  map-grid: "#15171a"
  map-label: "#767c85"
  # Light theme
  light-bg: "#f4f6f8"
  light-surface-1: "#ffffff"
  light-surface-2: "#eceff3"
  light-surface-3: "#e2e6ec"
  light-text: "#121821"
  light-text-secondary: "#3a4453"
  light-text-muted: "#545e6d"
  light-border: "#d6dbe2"
  light-border-strong: "#717b8a"
  light-design-accent: "#1c5ac2"
  light-security-accent: "#8a5300"
  light-focus-ring: "#1c5ac2"
  light-on-accent: "#ffffff"
  light-map-line: "#c3cbd5"
  light-map-grid: "#e3e7ec"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 4.2vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  page-title:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.5rem + 2.4vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 1.3rem + 1.4vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  subtitle:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  lead:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  small:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.005em"
  label:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.01em"
  mono-annotation:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.01em"
  mono-code:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  mono-terminal:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
rounded:
  none: "0px"
  xs: "2px"
  sm: "4px"
  md: "6px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
  "20": "80px"
  "24": "96px"
  "32": "128px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  inspect-toggle:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "44px"
  inspect-toggle-pressed:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.text}"
  filter-button:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "44px"
  filter-button-pressed:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.text}"
  tag:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.small}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  annotation-plate:
    backgroundColor: "{colors.design-accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.mono-annotation}"
    rounded: "{rounded.none}"
    padding: "2px 6px"
  code-name-tag:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.design-accent}"
    typography: "{typography.mono-annotation}"
    rounded: "{rounded.none}"
    padding: "2px 6px"
  code-panel:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.md}"
    padding: "16px"
  terminal:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text}"
    typography: "{typography.mono-terminal}"
    rounded: "{rounded.md}"
    padding: "16px"
  skip-link:
    backgroundColor: "{colors.design-accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  nav:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    height: "64px"
---

# Design System: Boaz King — Portfolio

DESIGN.md is the source of truth for every page. It sits under BRIEF.md: if the two conflict, the brief wins and this file gets updated. If DESIGN.md conflicts with a skill (design-taste-frontend, Impeccable or any other), DESIGN.md wins.

The direction is **pinned by BRIEF.md**. It names the world (calm dark slate, blueprint blue for design and code, amber for security, one sans plus a mono kept inside Inspect, the terminal and code panels) and the first screen (name, one line, the Inspect control). So there was no direction roll. Linear and Vercel are **structural references only**: tonal surfaces with no shadows (Linear), a 4px spacing rhythm and a strict sans/mono split (Vercel). None of their colors, type, button shapes or motifs carry over.

## Overview

**Creative North Star: "Drafting Film"**

The page is a finished drawing. Inspect lays a sheet of drafting film over it: a translucent sheet carrying the architect's construction lines, dimensions and notes. With the film off, the page is quiet. Slate ground, soft off-white type, left-aligned on a 12-column grid, with lots of empty space and nothing colored. With the film on, the same page shows how it was made: its grid, its spacing, its components, its code and its infrastructure, all labeled with values that are actually in use.

The layers have their own drawing language, borrowed from technical drafting rather than browser devtools or design tools. Square anchor nodes, not dots. 45° slash ticks at dimension ends, not arrowheads. Leader lines that bend at 90°. Labels on square-cornered solid plates. Blueprint blue marks design and code. Amber marks security, and only security. Every annotation is generated from the live DOM and the token map, never typed by hand.

The empty space has a job. At ≥1024px, columns 9–12 of each content section are left open as the **margin**, which is where Inspect labels and code snippets go. (Section pages with a city map use columns 7–12 for the map instead; there labels go to the legend. See Section city maps.) This is how annotations avoid covering content on wide screens: the space is reserved for them. On narrower screens, labels move into a docked legend (see Inspect overlay spec).

**Key Characteristics:**
- Deep slate in both directions: dark by default, cool paper in light mode. No pure black, no pure white page.
- One accent per world. Each section has its own theme (see Section themes): one accent, one faint motif, one signature interaction, one transition flavor. Fonts, grid, header and spacing never change. The Inspect film keeps its own fixed colors on every page: blueprint blue for design and code, amber for security.
- One sans for all content. Mono only inside Inspect, the terminal and code panels.
- Depth from surface steps and 1px borders. A shadow only on floating layers.
- Square drafting geometry for Inspect, small 2–6px radii for the interface, nothing fully rounded.
- A three-part motion system: connected page transitions (the site is one continuous sheet), map travel (the geo layer flying between the places that sections live in), and the film drawing itself in. Everything else stays still.
- **Field coordinates:** every section is a real place. Home is a dark world map; the map and a small wireframe globe persist under every page (see Geo layer).

## Colors

The palette is a cool, low-chroma slate scale with two accents that act as signals, not decoration.

### Design accent (blueprint blue)
- **Blueprint Blue**: dark `#78aef5`, light `#1c5ac2`. Used for Design and Code layer lines, annotation plates, code-layer name tags, the terminal prompt, code keywords and the skip link. It passes as text on every surface in both themes (≥5.09:1), so labels drawn in it are readable, not just decorative.

### Security accent (amber)
- **Survey Amber**: dark `#e8ad4a`, light `#8a5300`. Used for security notes, security nodes and edges in diagrams, the security-header list in the System layer, and threat-model callouts. Light mode uses a deep amber so it can serve as text (5.05:1 or better); bright amber on white fails.

### Neutral (dark, default)
- **Deep Slate** `#0f141b` (bg): the page ground. Blue-grey, clearly not black.
- **Slate 1** `#151b24` (surface-1): project rows on hover, buttons, terminal body.
- **Slate 2** `#1b222d` (surface-2): open expandable panels, code panels, tags.
- **Slate 3** `#222a37` (surface-3): pressed toggles, legend sheet, name tags.
- **Paper White** `#e7eaef` (text): headings and body. Soft off-white, never `#fff`.
- **Pencil Grey** `#b4bcc8` (text-secondary): lead lines, metadata, nav links, footer text.
- **Graphite** `#8f98a6` (text-muted): timestamps, line numbers, placeholder markers. It passes 4.5:1 on every surface, so it can be used for real text, not only fine print.
- **Hairline** `#262f3c` (border): decorative dividers and resting card edges. Carries no information.
- **Rule Line** `#6d7a8c` (border-strong): input edges, toggle outlines, diagram strokes, card edges on hover/focus. ≥3.31:1 on every surface.
- **Focus Blue** `#9cc4fa` (focus-ring).

### Neutral (light)
- **Cool Paper** `#f4f6f8` (bg), **White** `#ffffff` (surface-1), `#eceff3` (surface-2), `#e2e6ec` (surface-3).
- **Ink** `#121821` (text), **Pencil** `#3a4453` (text-secondary), **Graphite** `#545e6d` (text-muted).
- **Hairline** `#d6dbe2` (border), **Rule Line** `#717b8a` (border-strong).
- **Focus Blue** `#1c5ac2` (focus-ring). In light mode the focus color equals the design accent. That's acceptable because the focus ring is a thick outline with an offset, never a thin line (see Accessibility).

### Implementation

Each role is a CSS custom property on `:root` (dark) and `:root[data-theme="light"]`, exposed to Tailwind under the same names (`bg-surface-2`, `text-muted`, `border-strong`). Components use roles only, never hex values. Set `color-scheme: dark` / `light` with the theme so form controls, scrollbars and the caret follow.

Translucent tints, decorative only (never text):
- `design-tint`: design-accent at 8% (dark) / 7% (light). Fills grid column bands in the UI layer.
- `security-tint`: security-accent at 10% (dark) / 8% (light). Fills security callouts behind amber text, which still passes at the listed ratios.

### Contrast table

All ratios are WCAG 2.x relative-luminance contrast, computed from the hex values above. Requirements: text 4.5:1 (large text 3:1); UI components and meaningful graphics 3:1.

**Dark theme**

| Foreground | on bg `#0f141b` | on surface-1 | on surface-2 | on surface-3 | Use | Req. |
|---|---|---|---|---|---|---|
| text `#e7eaef` | 15.33 | 14.34 | 13.26 | 11.97 | body, headings | 4.5 |
| text-secondary `#b4bcc8` | 9.65 | 9.03 | 8.35 | 7.54 | metadata, nav | 4.5 |
| text-muted `#8f98a6` | 6.35 | 5.94 | 5.49 | 4.96 | small meta | 4.5 |
| design-accent `#78aef5` | 8.07 | 7.55 | 6.98 | 6.31 | annotations as text | 4.5 |
| security-accent `#e8ad4a` | 9.25 | 8.65 | 8.00 | 7.22 | security notes as text | 4.5 |
| focus-ring `#9cc4fa` | 10.29 | 9.63 | 8.90 | 8.04 | focus outline | 3 |
| border-strong `#6d7a8c` | 4.24 | 3.96 | 3.66 | 3.31 | inputs, strokes | 3 |
| border `#262f3c` | 1.37 | 1.28 | 1.18 | 1.07 | decorative only | none |
| on-accent `#0f141b` on design-accent | 8.07 | | | | annotation plates, skip link | 4.5 |
| on-accent on security-accent | 9.25 | | | | amber plates | 4.5 |

**Light theme**

| Foreground | on bg `#f4f6f8` | on surface-1 `#fff` | on surface-2 | on surface-3 | Use | Req. |
|---|---|---|---|---|---|---|
| text `#121821` | 16.45 | 17.82 | 15.45 | 14.23 | body, headings | 4.5 |
| text-secondary `#3a4453` | 9.09 | 9.85 | 8.54 | 7.86 | metadata, nav | 4.5 |
| text-muted `#545e6d` | 6.06 | 6.56 | 5.69 | 5.24 | small meta | 4.5 |
| design-accent `#1c5ac2` | 5.89 | 6.38 | 5.53 | 5.09 | annotations as text | 4.5 |
| security-accent `#8a5300` | 5.84 | 6.33 | 5.49 | 5.05 | security notes as text | 4.5 |
| focus-ring `#1c5ac2` | 5.89 | 6.38 | 5.53 | 5.09 | focus outline | 3 |
| border-strong `#717b8a` | 3.95 | 4.28 | 3.71 | 3.42 | inputs, strokes | 3 |
| border `#d6dbe2` | 1.28 | 1.39 | 1.21 | 1.11 | decorative only | none |
| on-accent `#ffffff` on design-accent | 6.38 | | | | annotation plates, skip link | 4.5 |
| on-accent on security-accent | 6.33 | | | | amber plates | 4.5 |

**Failures from the references, and how they're fixed here**

| Reference failure | Ratio | Fix in this system |
|---|---|---|
| Linear `ink-tertiary #62666d` as muted text | 3.62 | Muted is `#8f98a6` (dark) / `#545e6d` (light): ≥4.96 / ≥5.24 on every surface. There is no "disabled grey" text token. Disabled controls use text-muted plus a dashed border and the `disabled` attribute. |
| Linear accent `#5e6ad2` as text | 4.44 | No violet anywhere. Blueprint blue `#78aef5` / `#1c5ac2` passes as text on every surface (≥6.31 / ≥5.09). |
| Vercel `mute #888888` on white | 3.54 | Same muted fix as above. |
| Vercel link `#0070f3` on `#fafafa` | 4.36 | Links are text color with an underline, not accent color. The accent is reserved for annotations. Where blue text appears on light, it is `#1c5ac2` (≥5.09). |
| Vercel amber `#f5a623` on white | 2.03 | Light-mode amber is `#8a5300` (≥5.05). Bright amber appears only on dark surfaces. |
| Both: hairlines below 3:1 | 1.1–1.5 | Split into `border` (decorative, no meaning) and `border-strong` (≥3.31 dark / ≥3.42 light) for anything a user must see. |

**`prefers-contrast: more`:** `border` takes the value of `border-strong`; `text-muted` takes `text-secondary`; tints drop to 0 (lines only); Inspect line weight goes from 1px to 2px.

**`forced-colors: active`:** all accents map to system colors: lines `CanvasText`, plates `Highlight` / `HighlightText`, focus `Highlight`. SVG strokes use `currentColor` so they follow. Meaning survives because no state depends on color alone (see Accessibility).

### Named Rules
**The One Accent Rule.** A page has exactly one accent: its section theme's `--accent`. Two scoped exceptions carry state, not decoration: signal green means "healthy / up" (Systems only) and severity red means "critical / high" (Security only), each always paired with text and an icon. The Inspect film is the tool laid over every world and always uses blueprint blue (design, code) and amber (security). No accent is used just to make something pretty: no accent-filled buttons, no accent-colored headings, no accent hovers on large areas.

**The No-Fake-Contrast Rule.** Any ratio not in the table above must be computed before it ships. Translucent overlays don't count as a background. Measure against the solid surface underneath.

## Typography

**Sans:** Atkinson Hyperlegible Next (fallback: `ui-sans-serif, system-ui, sans-serif`)
**Mono:** Atkinson Hyperlegible Mono (fallback: `ui-monospace, SFMono-Regular, Menlo, monospace`)

**Why this pair:**
- **The glyphs serve the content.** Atkinson Hyperlegible came out of the Braille Institute's low-vision research. Its letterforms are deliberately easy to tell apart: `I l 1`, `0 O`, `rn m`, and mirror pairs like `b d`. This site displays CSP strings, hashes, header names, IP ranges, port numbers and CTF flags, where telling those characters apart matters.
- **The mono matches the sans.** The mono is drawn on the same skeleton as the sans. When an Inspect label sits next to a heading, the two read as one family with two jobs. That supports the brief's sans-for-content, mono-for-Inspect split better than an unrelated technical mono would.
- **It fits the brief's priorities.** The brief makes accessibility override style. A typeface built for readers with low vision is the brief's own priority showing in the letterforms. Accessibility recruiters will recognize the choice, and nobody would mistake it for a Linear or Vercel template.
- **It's practical.** Both are open-source (OFL), on Google Fonts, and variable (200–800 weight). Self-host them through `next/font/google` with `display: "swap"` and the Latin subset, which gives 2 woff2 files and fallback metric adjustment so the swap causes no layout shift.

**Character:** plain, sturdy and slightly warm. More engineer's notebook than glossy product site. At display sizes, tight tracking (−0.03em) and weight 600 tighten its humanist curves into something exact.

### Hierarchy

| Role | Size | Weight | Line-height | Tracking | Use |
|---|---|---|---|---|---|
| display | clamp 40→64px | 600 | 1.05 | −0.03em | Home hero name only (the home `h1`) |
| page-title | clamp 32→48px | 600 | 1.1 | −0.025em | `h1` on every other page |
| headline | clamp 26→36px | 600 | 1.15 | −0.02em | `h2` section headings |
| title | 22px | 600 | 1.25 | −0.01em | `h3`: project titles, case study sub-sections |
| subtitle | 18px | 600 | 1.35 | 0 | `h4`, summary rows of expandable panels |
| lead | clamp 18→22px | 400 | 1.5 | −0.005em | Hero line, section intros |
| body | 16px | 400 | 1.6 | 0 | All running text. Measure 60–72ch. |
| small | 14px | 400 | 1.5 | 0.005em | Metadata, tags, footer, figure descriptions |
| label | 14px | 600 | 1.25 | 0.01em | Buttons, toggles, filters, nav. Sentence case. |
| mono-annotation | 12px | 500 | 1.35 | 0.01em | Inspect plates and leaders. Never smaller. |
| mono-code | 13px | 400 | 1.6 | 0 | Code panels (Code layer and case studies) |
| mono-terminal | 14px | 400 | 1.6 | 0 | Terminal input and output |

- Weights used: 400 and 600 for sans; 400 and 500 for mono. No 700 or above.
- Headings use `text-wrap: balance`; body uses `text-wrap: pretty`.
- Use `font-variant-numeric: tabular-nums` in metric tables, dates, header lists and every Inspect value, so numbers align.
- All sizes are in `rem` so browser text zoom scales everything. All line heights are unitless so text-spacing overrides (line-height 1.5, paragraph spacing 2em, letter-spacing 0.12em, word-spacing 0.16em) reflow without clipping. Text containers never set a fixed `height`, and plates and chips use `min-height`.

### Named Rules
**The Mono Boundary Rule.** Mono appears only inside the three Inspect layers, the Inspect legend, the terminal, code panels, commit hashes on About (they are code text), and geographic data: the coordinates line on Home, the location line in each section intro, and the map's degree labels (coordinates are data). Case studies may include code panels; prose never does. Inline technical terms in prose (`Content-Security-Policy`, `nginx`) use the sans on a surface-2 tint with radius xs.

**The Caps Rule.** Capitals are allowed (the Home name and menu, location lines, labels). Write the source text in normal case and apply capitals with `text-transform: uppercase`, so screen readers read words, not letters; add tracking (≥0.04em) to capitalised text. Body text and long sentences stay in sentence case for readability.

## Layout

**A left-aligned 12-column grid, with the right edge reserved as a margin for Inspect labels.**

### Breakpoints

| Name | Min width | Columns | Gutter | Side margin | Notes |
|---|---|---|---|---|---|
| base | 320px | 12 | 12px | 16px | Content spans all 12 columns. Inspect uses the legend. |
| sm | 375px | 12 | 12px | 20px | Hero display size steps up. |
| md | 768px | 12 | 24px | 32px | Two-column splits begin (text 1–7, aside 8–12). |
| lg | 1024px | 12 | 24px | 48px | Body text occupies columns 1–8; columns 9–12 become the Inspect margin. |
| xl | 1440px | 12 | 32px | auto, ≥64px | The container caps at its max width. |

- **Max content width:** 1200px (75rem) inside the side margins, aligned left in the container. The container itself is centered in the viewport, so both content edges are equal.
- **The grid is always 12 columns.** The UI layer draws the real grid at every width; it never draws a different one. On narrow screens content spans `1 / -1`.
- **Reading measure:** running text spans columns 1–8 at lg and above (≈ 760px at 1200, about 68ch at 16px) and never spans all 12.
- **Reflow:** at 320 CSS px (and at 200% zoom on a 640px window) every page is one column with no horizontal scroll. Tables that can't fit turn into stacked definition lists below md. Code panels are the only thing allowed to scroll sideways, and only inside their own body. The page itself never does.

### Spacing (4px base)

Tokens: `1`=4, `2`=8, `3`=12, `4`=16, `5`=20, `6`=24, `8`=32, `10`=40, `12`=48, `16`=64, `20`=80, `24`=96, `32`=128 (px).

- **Section spacing:** `--section-y: clamp(4rem, 2rem + 8vw, 8rem)` (64 → 128px) above each `h2` section. Sections are separated by space only, never by a divider and never by background bands.
- **Heading rhythm:** more space above a heading than below it. Above `h2`: section-y. Below `h2`: 32px (`8`). Above `h3`: 48px (`12`). Below `h3`: 12px (`3`). Paragraph gap: 16px (`4`).
- **Component internals:** controls 8–16px, panels 16–24px, project rows 32px vertical.
- **Anchors:** `scroll-padding-top: calc(var(--header-h) + 16px)`, so linked headings and focused elements are never hidden under the sticky header.

### Named Rules
**The Margin Rule.** At lg and above, nothing in body content occupies columns 9–12 except a section's optional aside (a figure or a metadata list) when Inspect is off. When Inspect is on, the margin belongs to labels and snippets, and asides pass under the film without being hidden. Labels never cover content.

**The Left Edge Rule.** Everything aligns left to column 1. No centered sections, no centered headings over left-aligned text.

## Elevation & Depth

Flat by default. Depth comes from the slate steps and 1px borders, as in Linear's surface ladder, but with no glow, edge highlights or gradients. A shadow appears only on floating layers that sit above the page.

| Level | Surface | Edge | Shadow | Role |
|---|---|---|---|---|
| 0 | bg | none | none | Page ground, sections, header (solid bg, no blur) |
| 1 | surface-1 | border | none | Buttons, project-row hover fill, terminal body |
| 2 | surface-2 | border | none | Open panels, code panels, tags, inline terms |
| 3 | surface-3 | border-strong | `overlay` | Terminal dialog, Inspect legend sheet, System sheet |

- **`overlay` shadow** (only for floating layers): dark `0 24px 48px -16px rgb(4 7 12 / 0.6), 0 2px 6px rgb(4 7 12 / 0.4)`; light `0 24px 48px -16px rgb(18 24 33 / 0.18), 0 2px 6px rgb(18 24 33 / 0.08)`. It has a vertical offset and soft blur; it is never a halo.
- **Backdrop:** the terminal dialog uses `::backdrop` at bg with 60% opacity. No blur.
- **The Inspect film is not a level.** It is drawn above level 0–2 content and below level 3, with `pointer-events: none`, so the page stays usable underneath.

### Named Rules
**The Flat-At-Rest Rule.** A surface gains a shadow only if it floats above the page and can be dismissed. Cards, rows and panels never get one.

## Shapes

- **Radii:** `none` 0 for the Inspect film (lines, plates, nodes, markers) and toggle segments, the drafting geometry. `xs` 2px for tags and inline terms. `sm` 4px for buttons, inputs, filter buttons and the skip link. `md` 6px for code panels, the terminal, the legend sheet and image frames.
- **Never fully rounded.** There are no pill buttons, pill tags, circular icon buttons or round dots. Even the Inspect anchor nodes are 5px squares. Nothing on the site uses `9999px`.
- **Borders:** 1px is the only interface weight. 1.5px for content diagram strokes. 2px for the focus ring and for Inspect lines under `prefers-contrast: more`.
- **Drafting marks (Inspect only):** 5×5px square anchor nodes; 45° slash ticks, 7px long, at dimension-line ends; leader lines with a single 90° elbow; plates with square corners and a 1px notch gap where the leader meets them.

## Components

Every component's accessible role, name and state is listed in the Accessibility section.

### Header and nav
- **Structure:** `<header>` sticky at the top, 64px tall, solid bg, a hairline `border` bottom only after scrolling 8px. It holds a wordmark link (the name in subtitle type, links home), a "← Return to map" link (small text-secondary; the arrow is `aria-hidden`; it flies back to Home's view), the primary nav, the theme toggle and the compact Inspect control. **Home has no header:** its section menu is the nav (see Home).
- **Nav links:** Work (`/work`), Security (`/security`), Systems (`/systems`), About (`/about`), Hobbies (`/hobbies`), Contact (`/contact`). These are real routes, in this order; the order also sets the direction of section transitions. Label type, **text color (white) for every link, text-muted (grey) on hover and focus**, as in Home's menu; 44px tall hit area. Current page: text color, the indicator bar, and `aria-current="page"` (a case study marks Work as current with `aria-current="true"`).
- **Active indicator:** a single 2px bar in text color under the current link (not accent: the Two Signals Rule). It has its own `view-transition-name: nav-indicator`, so on navigation it slides and resizes to the new link instead of disappearing and reappearing. On `/accessibility` no link is current and there is no bar (Home has no header).
- **Header persistence:** the header has `view-transition-name: site-header` with no animation, so it, the compact Inspect control and the theme toggle never re-animate between pages.
- **Without JavaScript:** the Menu button is hidden and the mobile nav list is shown open below the header, so every route stays reachable. The panel is closed by a class that only applies under `html.js` (not the `hidden` attribute, which Tailwind's preflight forces to `display: none !important`).
- **Below lg (1024px):** the links collapse behind a `Menu` button (six links, the Inspect mirror and the theme toggle do not fit one row below 1024px) that opens a panel directly below the header (not full screen, not a modal). Escape or a second press closes it and returns focus to the button.
- **Labels:** `<nav aria-label="Primary">`; the footer nav is `aria-label="Footer"`; the case study's on-page list is `aria-label="On this page"`.

### Skip link
- The first focusable element in `<body>`: "Skip to main content", targeting `<main id="main" tabindex="-1">`.
- Off-screen until focused (`translateY(-120%)`). On focus it appears at the top left, 16px inset, above the header (z-index above level 3), in design-accent with on-accent text, 44px tall, radius sm. It appears instantly in every motion mode.

### Theme toggle
- An icon button, 44×44, radius sm, transparent until hover (surface-1). It shows a sun icon in dark mode and a moon in light; 20px drawn icons with a 1.5px stroke.
- `<button aria-pressed="true|false">` with the accessible name "Dark theme". Pressed means dark. A tooltip-free design: the name is announced, and the visible icon changes.
- **No flash of the wrong theme:** a small inline script in `<head>`, before any stylesheet paints, reads `localStorage.theme` (in try/catch). It falls back to dark, never to `prefers-color-scheme`, since the brief says dark by default. It sets `data-theme` and `color-scheme` on `<html>`. The choice is saved on every toggle. Changing theme swaps tokens instantly with no color transition.

### Inspect control
- **Shape:** a group with the visible label "Inspect" (label type, text-secondary) followed by three joined toggle segments: **UI**, **Code**, **System**. Each segment is 44px tall, radius none on inner joins and sm on the outer corners, with a 1px border-strong outline. Each has a 16px drafting icon (grid square / angle brackets / three linked nodes) plus its text.
- **States:** off is surface-1 with text-secondary text and a **hollow 8px square** indicator. On (`aria-pressed="true"`) is surface-3 with text color and a **filled 8px square** in design-accent, or security-accent for System. The filled/hollow square carries state without relying on color. Layers toggle independently, so several can be on at once.
- **Show as list:** when any layer is on, a fourth button "Show values as list" appears after the group. It opens the Inspect legend (below), which is the readable version of everything the film draws.
- **Placement:** on Home, inline in the hero as the large "Inspect this page" control (see Home). On every other page, and in the header on home once the hero scrolls away, there is a compact version: in the header bar from lg (icons, with text labels from xl), and inside the Menu panel below lg. Names are kept as accessible names when hidden visually. Below md the full control stacks its "Inspect" label above the segments and drops the decorative icons so it fits 320px. Both instances share one state.
- **Keyboard:** Tab reaches each segment. Space/Enter toggles. Escape turns every layer off and returns focus to the segment that last changed state.

### Home

Home is the world map with the section menu over it. Theme: The Sheet. One screen tall (`100svh`, never less than its content), no header bar, no page scroll at desktop sizes.

**Layout (md and up).** All placements sit on the 12-column grid inside the side margins.
- **Name block** (top left, columns 1–5, 48px from the top): the `h1` "Boaz King" on two lines. "Boaz" in label type at 19.2px (1.2rem), tracked `0.32em`, text-secondary; "King" in display type at `clamp(4rem, 2rem + 6vw, 7.5rem)`, weight 600, line-height 0.9, tracking −0.03em, text. Both shown in capitals by `text-transform: uppercase` (Caps Rule); the source text is "Boaz King". The "?" button sits to the right of "King"'s cap height: 32×32 visible box (44×44 hit area), 1px border-strong, radius sm, the "?" in label type; accessible name "About this site".
- **Coordinates line** (under the name, 16px gap): mono-annotation at 14px, text-secondary, tabular: `Jerusalem, Israel · 31.78° N · 35.22° E`. Updates as the map moves (counts during flights). Plain text, not a live region. Then the tagline in lead type, text-secondary, max 40ch: "I design, build and secure digital products."
- **Section menu** (left, columns 1–4, 48px below the tagline): `<nav aria-label="Sections">` > `<ul>` of six links, each `[ Work ]`: `clamp(1.3125rem, 0.9rem + 1.2vw, 1.875rem)` (75% of the first build), weight 600, tracking 0.04em, uppercase by CSS, text color (white in dark theme), brackets included; the brackets are `aria-hidden` spans. 4px between items, each at least 48px tall. Hover/focus: the label and brackets turn grey (text-muted), the brackets move out 6px each side (`transform`, 120ms ease-out; none under reduced motion), and the map flies there. Focus also gets the standard ring.
- **Description card** (to the right of the hovered/focused item, columns 5–8, vertically centred on it): surface-1, 1px border-strong, radius md, 16px padding, max 320px. Contents: place line in mono-annotation text-muted (`Buccoo · 11.17° N · 60.80° W`), then the location's `description` (small, text-secondary, 2 lines max). Linked to the item with `aria-describedby` (the card text is always in the DOM; it is only visually hidden when inactive). Appears 120ms ease-out (opacity), instantly under reduced motion. WCAG 1.4.13: appears on hover and focus, stays while hovered, Escape hides it without moving focus.
- **Globe** (bottom right, 32px inset): 180px square at lg, 140px at md.
- **Tools** (bottom left, 32px inset, a `div role="group" aria-label="Site tools"`, not a footer: Home has no footer): one row, small and quiet, all 44px targets, label type at 14px, text-secondary: "Open terminal" (with the key cap hint "`"), the compact Inspect control (UI / Code / System), the theme toggle, the accessibility icon (a link to `/accessibility`, accessible name "Accessibility statement", the same icon as in the section header), "Pause globe" (`aria-pressed`, filled/hollow square), "Shortcut: on". Hidden without JavaScript. **Always reachable:** the tools row is sticky to the bottom of the viewport (`position: sticky; bottom: var(--legend-h, 0)`), so it is never scrolled away on short windows and sits above the Inspect legend when that is docked. A band of map ground (fading up, and from md fading out toward the right so it never covers the globe) keeps it legible over the menu.
- **Crosshair:** a 12px square crosshair (two 1px lines with a 4px gap at the centre) at the target point, text-secondary; the hovered section's accent while previewing.

**Layout below md.** The map shows coastlines only (no graticule labels, graticule at 30°); the globe moves to the top right (88px, 16px inset), clear of the name. The name block spans the width ("King" at `clamp(3.5rem, 2rem + 8vw, 5rem)`); the menu is full-width rows (56px). With JavaScript, each row is a `<button aria-expanded aria-controls>` named by the section; pressing it opens its card *under* the row (pushes content down, no overlap) and flies the map; the card contains the description and a primary "Enter Work" link (44px, full width). Opening one closes the others. Without JavaScript the rows are plain links. The tool cluster follows the menu in the flow (no longer pinned), so nothing covers the menu at 320px or 200% zoom.

**The "?" dialog.** Native `<dialog>` opened with `showModal()`, `aria-labelledby` its `h2` "How this site works". Anchored to the "?" button at md+ (below-right of it, max 420px), a bottom sheet below md. Level 3 (surface-3, border-strong, overlay shadow, radius md, 24px padding). Contents (no photo): the `h2`, the four sentences (body, max 52ch), then links: "Download CV (PDF)", GitHub profile, LinkedIn profile (once added), Accessibility statement. Close button (44×44, "Close"). Focus moves to the `h2` on open (it has `tabindex="-1"`) and returns to "?" on close; Escape and a backdrop click close it. **Without JavaScript** the dialog's content renders as a normal `<section>` after the menu (the "?" button is hidden), so the text and all its links are reachable.

**Motion on Home** (see Motion: Map travel for the numbers): hover/focus flights, the slow idle globe turn, and the zoom-in exit. Nothing else moves on Home.

**On Home the layers explain Home:** UI draws the grid, spacing and type redlines on the name block, coordinates line and menu; Code tags `<HomeName>`, `<HomeMenu>`, `<WorldMap>`, `<Globe>`, `<InspectControl>` and shows their real source; System opens the request flow and the real response headers of `/`, plus a **Map** block: projection (`geoEquirectangular` / `geoOrthographic`), data files with their real transfer sizes (from `PerformanceResourceTiming`), and the frame budget (16.7ms) beside the measured median draw time of the last flight. Values are read live, never typed.

**Inspect labels on Home:** the Margin Rule does not apply; plates sit in the free map space right of the menu (columns 6–12) at lg; below lg labels go to the legend as on every page. **The first draw-in is still the signature moment of the site:** the name block is the lead outline (traces at 0ms), then the coordinates line and the menu items in reading order, with the grid sweep underneath. It plays in full only the first time UI is turned on in a session. Reduced motion: drawn at once.

### Geo layer (map and globe)

One persistent client component in the root layout, **outside** every page's `<ViewTransition>`, holding two `<canvas>` elements, both `aria-hidden="true"`. They never unmount on navigation.

**Data.** One file, `/public/geo/world.json`, built by `scripts/build-geo.mjs` and committed:
- **Coastlines:** `world-atlas` **50m** `land` for the world view (110m drops most small islands), simplified to 0.05° (under 2px at the map's zoom), islands smaller than about 0.08° across left out; the globe uses its own coarse 110m set. Inside the detail box around Israel (30–40° E, 26–36° N) the **10m** land (the most detailed world-atlas has), used when the map is zoomed in on the box. Coordinates rounded to 3 decimals (≈ 100 m).
- **Lakes** (no rivers): Natural Earth 10m lakes (public domain), downloaded once by `scripts/fetch-natural-earth.mjs` into `scripts/data/` and baked by `build-geo.mjs`: lakes with `scalerank ≤ 4` and more than about 0.15° across everywhere, plus every lake inside the detail box (so the Dead Sea and the Sea of Galilee are always there), simplified and rounded like the coasts. Drawn as closed outlines in `--c-map-line`, the same 1px as the coastline, with no fill (the map is lines only). On the globe, only lakes larger than about 10,000 km² (the globe is small).
- Fetched with `fetch()` after first paint (`requestIdleCallback`, 1s timeout fallback), same origin, so `connect-src 'self'` covers it. Lines are stored delta-encoded as integers (decoded once on load by `lib/geo/decode.ts`). Target < 250 KB raw (about 80 KB gzipped). Until loaded, the canvas is blank bg: the name and menu never wait for it.

**World map canvas.** Fixed, full viewport, `z-index` below `main`, `pointer-events: none`. Style matched to the reference look the client asked for (michaelfolta.com, rebuilt from its rendered appearance only, no code or assets taken):
- **Ground:** on Home the map fills its own near-black ground `--c-map-bg` `#07080a` (dark) / bg (light). On section pages it draws lines only over the page bg.
- **Projection:** equirectangular with its standard parallel at the camera's latitude: `x = λ · cos φ₀`, `y = φ` (a custom d3 `geoProjection`), so shapes keep their proportions at the latitude in view. Camera `{ lon, lat, zoom, ax, ay }`; vertical scale `zoom · max(width, height) / 360` px per degree.
- **Zoom:** Home rests at zoom 9 (≈ 36 px per degree of latitude at 1440×900, 20 at 375×812), the point at the viewport centre. **Nothing on Home hides the point:** while a menu item is previewed, the point goes to the spot nearest the viewport centre that keeps 56px clear (the crosshair's 26px reach plus a gap) of the description card, the menu items' text, the name block, the tools row and the globe, and 40px inside the viewport. If no spot is clear (very short windows), it goes to the middle of the larger free area right of or below the card. Measured from the real boxes after the card appears, so it holds at every width and on mobile, where the card opens under its item. The card itself stays where the menu spec puts it.
- **Graticule:** 1px `--c-map-grid` `#15171a` / light `#e3e7ec`, step 5° at the resting zoom (the finest of 2°, 5°, 10°, 30° whose meridians stay ≥ 64px apart).
- **Coastlines and lakes:** 1px `--c-map-line` `#263137` / light `#c3cbd5`, 110m (10m inside the Israel box when zoomed in close); lake outlines in the same style.
- **Degree labels:** mono 10px, tracking 0.08em; meridian labels along the top (12px down, 4px right of the line), parallel labels right-aligned 10px from the right edge, just above the line. Color `--c-map-label` `#767c85` (dark, 4.76:1 on `#07080a`) / text-muted (light): the reference's darker grey fails AA, and the brief's accessibility rule wins, so this is the closest passing value. Shown at every width (Home only).
- **Places:** each section's place and a fixed scatter of world cities as 2px dots in greys from `#161718` to `#3c3c3c` (decoration).
- **Crosshair** at the target: a 3px-radius dot `#5d5d5c`, a 13px-radius ring `#3e4f57`, and four arms `#21292e` from radius 7 to 26. While a menu item is previewed, the ring brightens to text-secondary. **No section accents on the map:** places, crosshair and globe are white and greys only. The one exception is the Hobbies hike line (Off duty → Trail map).

**Globe canvas.** `geoOrthographic`, rotation `[−lon, −lat]`, graticule every 30° and land at 110m, both in `--map-line`; the sphere outline in border-strong (1px). A 4px square dot per location in text-secondary, the active one 6px in text color (white). No section accents. Home: 180px at lg, bottom right. Section pages: 72px, bottom right, 16px inset; it moves up above the Inspect legend when that is open (`bottom: calc(var(--legend-h) + 16px)`) and is hidden while the System sheet or the mission tracker overlaps it at the current width; on mobile section pages it is 56px at the top right of the content, below the header (never over the Menu button).

**Rendering.** `requestAnimationFrame` only while a flight or the idle turn is running; otherwise no frames. Canvas size = CSS size × `devicePixelRatio` (capped at 2); a `ResizeObserver` redraws on resize (debounced to one frame). Paths are drawn with `geoPath(projection, context)`. Budget: each frame's draw ≤ 4ms on a mid-range laptop; the Code/System layers show the measured value.

**Colors.** All from tokens read via `getComputedStyle` on theme change: `--map-line`, `--map-grid`, `--text-muted`, `--text-secondary`, the current `--accent`. Theme switch redraws once.

**Forced colors / `prefers-contrast: more`.** The map canvas is hidden. The globe draws once, statically, in `CanvasText` (sphere and land only), and never turns.

**Persistence across transitions.** The geo layer has no `view-transition-name` of its own: it is part of the root snapshot, whose new image is live and not animated, so the canvases keep drawing through the whole page transition and the flight plays while content slides. (A named group would freeze its box at capture and stretch the globe while it resizes.)

### Work city map (`/work` and case studies)

**Camera.** `/work` flies (the normal section travel: zoom out, fly, zoom in) to Work's city at the **city zoom** (fitted to the map rect; see Section city maps → Camera). Recomputed on resize. City zoom is in the thousands on the camera scale, so the flight's log-zoom interpolation does the "keep diving" in one move. Case studies: the camera zooms to `pinZoom` (2.5 × city zoom) on the project's `cityLocation`. Previous / Next pan and zoom across the city (a 600ms flight with no pull-out). These Work-internal moves run alongside the morph and never use the travel fade (`travelKind` stays null within Work).

**Map placement.** As every section page: see Section city maps → Layout (split at lg, strip below; case studies are full-width pages with the city faint behind).

**City layer** (drawn only once the city's bbox is at least 120px across on screen; its alpha ramps 0 → 1 as that width grows from 120px to 300px, the same for every city and viewport, and the world graticule, degree labels, coast and dots ramp out over the same range):
- Sea: the area around the city box filled `--c-map-water` (dark `#0b1014`, light `#e6edf2`), with the land (OSM coastline rings, assembled into the island outline and clipped to a box 1.5 bbox-widths wider on every side) filled in the map ground on top. Inland water: same fill, no stroke.
- Coastline: 1px `--c-map-line`.
- Parks (park, nature reserve, golf course, grass, recreation ground) and wetland (the mangrove lagoon): fill `--c-map-park` (dark `#0c110e`, light `#e9efe8`).
- Reef: 1px `--c-map-line`, dashed (3 3), no fill.
- Main roads (motorway, trunk, primary, secondary): 1px `--c-map-road` (dark `#1f262c`, light `#cfd6dd`); motorway and trunk 1.5px. Minor streets (tertiary, unclassified, residential; no service roads): 1px `--c-map-road` at 50% opacity.
- The world coastline and lakes fade out over the same range as the graticule, so the coarse world shapes never sit over the street-level ones. The crosshair is not drawn at city zoom on `/work` and case studies: the pins replace it.
- Fills are drawn by projecting each vertex (the projection is planar) and filling with the nonzero rule; the bake normalises winding (outer rings counter-clockwise, holes clockwise), so overlapping areas never cancel and holes stay holes. Never through `geoPath` polygons, whose spherical winding would invert rings. Lines use `geoPath`.
- Place names: mono 10px, tracking 0.08em, uppercase by CSS, `--c-map-label`, at their OSM label points; hidden where they would collide with a pin label.
- Data from `public/geo/work-city.json`, fetched after first paint only when the visitor is on `/work` or a case study (or hovering Work on Home), same origin.

**Pins.** Drawn on the map canvas, above the city layer:
- Project: a 22px circle, 1px text-color edge, surface-1 fill, its number (mono 11px, tabular) centred. Experience: a 16px square, same edge and fill.
- **Highlighted** (its row hovered or focused, or the open case study): fill and edge in the text color (white in dark), number in bg, and its **label** (no section accents on the map) (place name, mono 11px, text on a surface-3 plate with 1px border-strong, 4px from the pin). Only the highlighted pin shows a label.
- **Dimmed** (its project doesn't match the filters): 30% opacity, no number. Filtered-out by lens content: unchanged (lenses change what a row shows, not which projects are listed).
- **In progress:** a 2px dashed ring 4px outside the pin (the row's status badge carries the words).
- Hover on a row pans the camera by at most 30% of the map width toward the pin (a 400ms ease-out move, cancelled when the pointer leaves; reduced motion: no pan, highlight only).
- A small store (`lib/geo/pins.ts`: highlighted id, dimmed ids) is written by the list and read by the geo layer; pins redraw on change without a running animation loop.
- **Pin → list (pointer only, `/work`):** the geo layer stays `pointer-events: none` and `aria-hidden`; the page hit-tests pointer positions over the map area (not over the panel, header, sheets or any control) against the drawn pins (radius + 4px). Over a pin: the cursor becomes a pointer, the pin highlights, and its row shows its hover state (`data-pin-hot`: title underline drawn, frame border-strong). After 150ms on the same pin at lg, the row scrolls into view (centred, smooth; instant under reduced motion); below lg no scroll, since the strip would scroll away from the pointer. The map does not pan on pin hover. Click (or tap) a project pin: open its case study (the row → header morph, as clicking the row); an experience pin: open its `<details>`, scroll it into view and focus its summary. A dimmed pin still responds.

**Attribution.** "Map data © OpenStreetMap contributors" in small text-muted under the `/work` intro (a link to the OSM copyright page) and in the credits list on `/accessibility`.

**Inspect on `/work`.** As every split page: the UI and Code labels go to the legend; the film outlines and grid still draw.

### Section city maps (every section page)

The rules for the city each section page dives into (BRIEF.md: City maps on section pages). The Work city map above adds pins; everything else here applies to all six sections.

**Cities.** `content/locations.ts`: each location has `city: { name, lat, lon, bbox, zoom? }` (bbox [west, south, east, north], about 2–3 km across in dense cities, larger for villages). `site.workCity` is Work's city. Pages without a section place (`/accessibility`, `/ops-7f3a`, 404) have no city: world view, faint, full width, as before.

**Layout kinds** (one per route, decided from the path so server rendering and the camera agree; nothing shifts on load):
- **home** `/`: unchanged.
- **split** `/work`, `/security`, `/systems`, `/about`, `/hobbies`, `/contact`: at lg the page content sits in a left **panel** that ends at the edge of column 6 (the page's left margin + 6 columns + 5 gutters), with a solid `--c-bg` background from under the header to the bottom of the page; the map fills the rest (column 7's left edge to the viewport's right edge, from under the header to the viewport bottom), fixed, at full strength, no mask. Inside the panel components lay out by the panel's width (container queries), not the viewport's.
- **full** `/systems/[level]`, `/work/[slug]`: content full width as before; the city behind the whole viewport at 0.55 opacity with the margin mask (the old section look), anchored in the margin.
- **world** (no city): the old faint world map.
- **Below lg (all city pages):** a **strip** under the sticky header (in flow, no extra margin), `30svh` tall, full bleed, 1px border-strong bottom edge, `aria-hidden`; the map is drawn into it and follows it on scroll with a `transform` (no redraw). Content below. The Systems mobile depth bar sits below the strip.

**Camera in viewport space.** The camera's `zoom` scales by the viewport's larger side (`zoom · max(viewport w, h) / 360` px per degree) and its anchor `ax/ay` is a fraction of the viewport; the map canvas draws translated by its own layout offset. So when the map's box changes (travel start, arrival, strip, crossing lg), the geography never moves on screen, even mid-flight.
- **Map rect** per layout kind, from a formula (never from the DOM of the page being navigated to): split → panel edge to right edge × header to bottom; strip → full width × header to header + 30svh; full/world/home → viewport.
- **City zoom:** the zoom at which the bbox fills 90% of the map rect in both directions, times `city.zoom` (default 1); the anchor is the map rect's centre (full pages: the margin anchor). Pin zoom = 2.5 × city zoom.
- **Crosshair:** not drawn at city zoom on any city page.

**Transitions** (Motion → Map travel uses these targets):
- Home → section: the map flies from the world to the city and zooms all the way to street level in the destination's framing (700ms+), while the destination city's file loads (prefetched on hover/focus; the dive waits up to 800ms for it at the end); then the page appears.
- Section → section: zoom out from the city, fly, zoom into the next city at street level (900ms). The pull-out is fitted to the trip: at mid-flight the view just holds both places (`zoomMid ≈ 216 / distance°`), so Jerusalem ↔ Eilat shows the region and far trips show the world.
- Within a section: never pull out to the world. Case study ↔ list zooms between pin and city zoom; Systems levels keep the city.
- Reduced motion: instant swap (the usual fade and shift).

**Data.** `scripts/bake-city.mjs` bakes every location's city into `public/geo/cities/<id>.json` (Work's is the former `work-city.json`). Overpass, one query per city, run serially with retry and backoff (429, 502, 504), raw responses cached in `scripts/data/`. Coastlines: ways joined into chains and clipped exactly to the sea box; land is built by following each chain to the box edge and walking the edge counter-clockwise to the next entry (OSM keeps land on the left); closed rings are islands; no coastline means all land (no sea fill). Labels prefer `name:en`, then `name`, ordered by place rank. Budget < 250 KB each, adaptive: minor streets outside the bbox are dropped first, then the simplification tolerance doubles; the script fails only if that is not enough. Loader cached per city id.

**Attribution.** "Map data © OpenStreetMap contributors" (link to the OSM copyright page, new-tab hint), small text-muted, one line at the end of every city page's content (inside the panel on split pages). A paragraph, not a footer landmark. Also in the credits on `/accessibility`.

### Section location line

In every section page intro, under the `h1`: mono-annotation at 14px, text-muted, tabular: `About · Jerusalem, Israel · 31.78° N · 35.22° E`, the section word uppercase by CSS (exception) in the text color (no section accent: the line stays neutral like the map). Plain text. Case studies show the project's place in the Work city ("WORK · Old San Juan · 18.47° N · 66.12° W"); Systems levels show Systems' line. `/accessibility` and 404 have none.

### Project row (Selected work)
Projects are a **list of rows**, not a grid of same-size cards.
- Each row is an `<article>` in an `<ul>`, 32px vertical padding, separated by a hairline border. At lg: a screenshot frame in columns 1–5 (16:10, radius md, 1px border) and text in columns 6–8 when Inspect is off. Below md, it stacks: frame, then text.
- **Number:** each visible project has a two-digit number from its order among the visible projects in `content/site.ts` ("01"–"06"; planned projects are hidden and not counted, so there are no gaps), in title type, tabular, text-muted, before the title. It is the project's place in the sequence that Previous / Next walks through, so the number carries information (an allowed exception to "no numbering"). Screen readers hear "Project 1".
- **Text:** title (`h3`, title type) as the only link, stretched over the row with `::after` so the whole row is clickable, followed by a one-line summary (body, text-secondary), then the tag list, then role and year (small, text-muted).
- **Shared names (morph):** the row is `project-<slug>`, its number `project-num-<slug>`, its title `project-title-<slug>` and its tag list `project-tags-<slug>`. The case study header carries the same names, so the row morphs into the header. React's `<ViewTransition name>` applies the names only during a transition, so a name never exists twice on one page.
- **Placeholder frames:** until real screenshots exist, the frame shows a 45° hatch pattern in border color with "Placeholder: project screenshot" in small text-muted. Never a stock image.
- **Hover/focus:** row fill goes to surface-1, the frame edge to border-strong, and the title's underline draws in (120ms). No lift, no scale, no shadow.

### Tags
- A small inline label: surface-2, 1px border, radius xs, `2px 8px`, small type in text-secondary, with a 14px icon before the text: pen nib (Design), brackets (Development), linked nodes (Systems), shield (Security). Tags are never colored; the icon and word carry the category.
- Tags in rows are plain text in a `<ul aria-label="Tags">`. They are not buttons. Filtering happens only in the tag filter.

### Tag filter
- A row of buttons above the project list: **All**, **Design**, **Development**, **Systems**, **Security**. Each has the tag's icon and label type, is 44px tall, radius sm, 1px border-strong edge.
- Single select. The current filter is `aria-pressed="true"`: surface-3 fill, text color, plus a checkmark icon before the label (state without color). The others are bg with text-secondary.
- Wraps onto multiple lines at narrow widths. It never scrolls sideways.
- Results: rows that don't match are removed instantly, with no animation. A visually hidden `<p aria-live="polite">` and a visible small text-muted line both say, for example, "Showing 3 of 6 projects tagged Security." If a filter matches nothing (not expected with real data), it says so and offers a "Show all projects" button.

### Case study sections
- **Header:** `h1` page-title, then the lead line, then a metadata list (`<dl>`: Role, Timeline, Team, Stack) in small type, two columns at md+.
- **On this page:** an inline `<nav aria-label="On this page">` list under the header that links to the six sections. Not sticky, since the margin belongs to Inspect.
- **Sections, in order, each an `h2`:** Problem → Design decisions → How it's built → System architecture → Security → Outcome → Lessons learned → Next.
  - *Lessons learned* (optional, only with real content): the lesson as a pull quote (`blockquote`, title size, text colour, no decorative quote marks or side stripe), then a `<table>` with a caption: built-in rule, what it did, fix. Stacks below md like the other tables. After Outcome or Build log, before Next; listed in On this page.
  - *Design decisions:* each decision is an `h3` with the decision, the alternative rejected and why. Screenshots go in frames with alt text.
  - *How it's built:* prose plus a component/stack list, and at most two short code panels (≤ 12 lines each) of real code. The Code layer additionally shows the page's own source.
  - *System architecture:* one diagram (see Diagram style) with its text alternative.
  - *Security:* three `h3`s. **Threat model** is a table: asset, threat, likelihood, mitigation; it becomes stacked definition lists below md. **Protections** is a list where each item starts with a shield icon and the word "Protection". **Testing** describes the method, tools and findings. Security callouts use security-tint, a full 1px amber border, radius sm and a "Security note" text label. They never use a side stripe.
  - *Outcome:* results as a `<table>`: metric, before, after, how it was measured. Tabular numbers. Not the big-number hero-metric template. Placeholder numbers read "[Placeholder: metric]" until real.
- **Header names:** the case study header is `project-<slug>`; inside it the number (`project-num-<slug>`), `h1` (`project-title-<slug>`) and tags (`project-tags-<slug>`) carry the matching names from the project row.
- **Previous / Next project:** at the end, a `nav aria-label="Projects"` with two compact project rows (number, title, tags), linked as "Previous project: *name*" and "Next project: *name*". They wrap around (the last project's Next is the first). They carry the target project's shared names, so following them uses the same morph. No arrow glyphs.
- **Every project has a case study page.** Projects without written content render the template with visibly marked placeholders.

### Diagram style (content diagrams)
- Used for system architecture, homelab/network diagrams and the System layer.
- Inline SVG, `viewBox` scaled to the container width. **Nodes:** rectangles, radius xs, surface-1 fill, 1px border-strong edge, 14px sans labels (content diagrams use the sans; only the System layer's header values use mono). **Edges:** 1.5px text-secondary lines with solid 7px arrowheads. Solid line means request; dashed (6 4) means response or async. A legend is always shown.
- **Security nodes and edges** (TLS termination, WAF, firewall, auth): amber stroke, a shield icon inside the node, and the word in the label ("TLS 1.3 (security)"). Amber is never the only cue.
- **Groups** (VLAN, VPC, host): dashed 1px border rectangle, radius none, with the group name top left in small text-secondary.
- **Responsive:** each diagram has a horizontal layout for md+ and a vertical one below md. Labels never render below 14px, and there is no sideways scroll at 320.
- **Text alternative:** each diagram is a `<figure>` containing:
  1. an `<svg role="img" aria-labelledby="t d">` with `<title id="t">` (name) and `<desc id="d">` (one-sentence summary);
  2. a visible description in small text-secondary under it (one or two sentences on what the diagram shows, not a caption about the image);
  3. `<details><summary>Text version of the <name> diagram</summary>` with an ordered list of the same flow, one step per edge, security steps marked "(security)".

### Expandable panel (Security work, Systems)
- A native `<details>` / `<summary>`. The summary row is 56px minimum tall, full width, 1px hairline top border, with the item title (subtitle type), a one-line meta (small, text-muted: type, date, platform) and a 16px chevron on the right that rotates 180° when open.
- **Open:** the body sits on surface-2, radius sm, 24px padding. Content: summary, approach, tools, takeaway, and a link to the full write-up named by its title.
- **Hover:** the title gets an underline. Focus: the ring wraps the whole summary row.
- Panels inside a list are independent. Opening one does not close others.

### Status badge (in-progress work)
- Shown on every in-progress item: project rows, Work pins (as a small ring, see Work city map), case-study headers, write-ups, level items. Shipped items have no badge; planned items are never rendered for visitors.
- Inline-flex, 24px tall, radius xs, 1px border-strong, surface-1, small type (14px) in text-secondary: a half-filled circle icon (16px) + "In progress", then " · week 3 of 4" (or "stage 2 of 5") when `progress` is set. Tabular numbers. The words carry the meaning; the icon and the accent-colored icon fill are support.
- With the dev flag on, planned items show a dashed-border badge "Planned" (hollow circle icon).
- Screen readers read the visible text; no `aria-label` override.

### Screens gallery (case studies)
- `h2` "Screens" after the opening section. A horizontal strip (`<ul>`, scroll-snap, gap 16px) of portrait phone screens, each a `<figure>`: the image at 200px wide (160px below md) with its natural 620:1342 ratio, radius md, 1px border, then a small text-secondary caption ("Lobby"). Images load lazily with width and height set, so nothing shifts.
- The strip scrolls sideways inside the column only, is a focusable region (`tabindex="0"`, `aria-label` "Velhunt screens, scroll sideways") with the focus ring, and shows a "9 screens" count above it. No autoplay, no lightbox; reduced motion changes nothing (no motion is used).
- In a `/work` row (Design lens and Overview): the first three screens side by side inside the 16:10 frame, object-contain on surface-1; the alt text of each screen is kept.

### More projects (/work)
- Between the project list and Experience: `h2` "More projects", then a plain list, each item the name (body, text) and one line (small, text-secondary). No pins, no pages, no lens content.

### Build log (case studies of in-progress projects)
- Replaces the Outcome section and is titled "Build log" (`h2`, same place in the section order, same nav entry in the case study's section list).
- An ordered list, newest first: each entry a `<time datetime>` (mono-annotation, text-muted, "2026-12-14") above one or two lines of body text. A 1px vertical rule in border-strong joins the entries, with a 6px square tick per entry (decoration, `aria-hidden`).
- Under the list, small text-muted: "Started <date>" and, if set, the progress line ("Week 3 of 4").
- Undated logs are grouped: `h3` "Done", "In progress", "Not started" (in that order, empty groups left out), each a list in the same rule-and-tick style; the in-progress tick is the half-filled status icon, not-started ticks are hollow squares. The words carry the state.
- **Results so far** (in-progress projects with measured metrics) sits above the log: the outcome table with a "Result" column, and under it small text-muted "Last tested <date> on <device>".
- **Next** (`h2`, after the build log or outcome, in the section list): a plain bulleted list.

### Coming soon panel (Systems levels, Security blocks)
- A normal content block (not a live region; it is read in reading order like any section): surface-1, 1px dashed border-strong, radius md, 24px padding.
- Heading (`h2`, subtitle type) with a clock icon before it: "Coming soon". The icon is decorative; the word is the signal (never color alone).
- One paragraph: what will be documented here. Then "Planned for this level" (or "for this block") as a short list of project names with a one-line description each, from the level's or block's own text in `content/site.ts`.
- No placeholder text, fake metrics or empty sections around it: the parts that would need real content are left out, not stubbed.

### Code panel (Code layer and case studies)
- **Structure:** a `<figure role="region" aria-labelledby>` labeled by its caption. surface-2, 1px border, radius md. **Header row:** a `<figcaption>` with the source path or a short title (`components/ProjectRow.tsx:12–24`) in mono-annotation text-muted, and a "Copy code" button (label type, 44px target). The button's accessible name includes what it copies ("Copy code: ProjectRow.tsx"). After copying, a polite live region announces "Copied", and the button text reads "Copied" for 2 seconds.
- **Body:** a `<pre>` in mono-code, 16px padding, `white-space: pre`. It scrolls horizontally **inside the panel only** (`overflow-x: auto`); the page never scrolls. When it overflows, it gets `tabindex="0"` so keyboard users can scroll it, with the standard focus ring. Line numbers in text-muted are `aria-hidden` and not copied. At most 12 lines; longer snippets are trimmed at a meaningful boundary with "Lines 12–24 of 88" shown.
- **Highlighting,** within the two-signal palette: keywords and JSX tags in design-accent, strings in text, comments in text-muted, security-relevant tokens (header names, `nonce`, `integrity`) in security-accent. Everything else in text.
- **Content is real:** snippets are read from the source files at build time, never retyped.

### Terminal

One global **site terminal** on every page, mounted in the root layout. The Security challenge is a mode inside it.

**Opening and closing**
- Opens with the backquote key, detected by physical key (`event.code === "Backquote"`, never `event.key`), so it works on Hebrew, Arabic, Russian and other layouts. Ignored when focus is in an `input`, `textarea`, `select` or `contenteditable` element, during IME composition, when Ctrl/Alt/Meta is held, or when the terminal is already open. Ctrl+K is not used (browser search in Chrome and Edge on Windows).
- Also opens from the "Open terminal" buttons: in Home's tools (bottom left), and the terminal icon button in the section header. There is no footer.
- The shortcut can be turned off with the toggle "Keyboard shortcut for terminal" in Home's tools and in the terminal's title bar (`aria-pressed`, saved in `localStorage`) (WCAG 2.1.4).
- Closes with Escape, the Close button, a backdrop click, or `exit` (outside challenge mode). Focus returns to whatever opened it.
- **Open state:** restored only after navigations the terminal itself started (`cd`, `open`, `systems`, `sudo hire boaz`). On reload, Back/Forward or a normal link click it starts closed. The flag is a one-shot value in memory, set by the command and consumed on the next page; nothing about the open state is stored.

**Container:** native `<dialog>` opened with `showModal()`, `aria-labelledby` its title "Site terminal". Width `min(720px, 100% − 32px)`, max height 70svh, anchored bottom center (a bottom sheet below md), surface-1, border-strong, radius md, overlay shadow. Title bar: "Site terminal" (label type, sans), the current mode in small text-muted ("Site" / "Challenge: guest@target" / "Challenge: boaz@ops"), and a 44×44 Close button. No traffic-light dots.

**Body:** mono-terminal. Output is `<div role="log" aria-live="polite" aria-relevant="additions">`; each command's echo and result are appended as one block, so screen readers hear the result once. First open of the session prints "Type 'help' to see commands, or 'ctf' to try breaking in."

**Input row:** prompt (`boaz@portfolio:~$`, or the challenge prompt) in the accent, `aria-hidden`; an `<input>` with `<label>` "Terminal command" (visually hidden), `autocomplete="off"`, `autocapitalize="off"`, `spellcheck="false"`. The SSH passphrase prompt swaps in an `<input type="password">` labeled "SSH passphrase".

**Site commands** (all data from `content/site.ts`):

| Group | Command | Result | On-page equivalent |
|---|---|---|---|
| Info | `help` | Commands grouped as Info / Navigate / Site / Fun (and Challenge while in `ctf` mode) | The command list on `/accessibility` |
| Info | `whoami` | One-paragraph intro + current status (HEAD from the About log) | `/about` HEAD |
| Info | `about` | Short bio + link "Open About" | Nav: About |
| Info | `cv` | "Download CV (PDF)" link + one-line summary | CV links in footer, `/about`, `/security` |
| Info | `github`, `linkedin` | Prints the profile link and opens it in a new tab (`window.open(url, "_blank", "noopener,noreferrer")`, triggered by the Enter key press) | Key card on `/contact`, footer |
| Info | `contact` | Email (plain text), PGP fingerprint, profile links. `contact --copy email` copies the email and prints "Copied" | Key card on `/contact` |
| Info | `projects` | Numbered list: number, title (link), tags, one-line outcome | `/work` |
| Navigate | `open <n\|slug>` | Opens that case study with the morph | Project rows |
| Navigate | `cd <page>` | `work`, `security`, `systems`, `about`, `hobbies`, `contact`, `~` (home); the map flies with the page transition; `cd ..` goes up one level (a case study → `/work`, a Systems level → its parent level or `/systems`, a section → home) | Nav links, stack gauge |
| Navigate | `ls` | The pages as a directory listing (`work/  security/  systems/  about/  hobbies/  contact/  accessibility`), each a link | Nav |
| Info | `hobbies` | Each hobby with its number of achievements and the newest one's title, each a link to `/hobbies#<id>` | `/hobbies` |
| Navigate | `systems <level>` | Jumps to that Systems level (zoom transition) | Depth gauge |
| Site | `theme dark\|light` | Switches theme | Theme toggle |
| Site | `inspect on\|off\|ui\|code\|system` | `on` turns on UI; `off` turns all off; a layer name toggles that layer | Inspect control |
| Site | `ctf` | Starts or resumes the challenge mode | "Start engagement" on `/security` |
| Site | `history`, `clear`, `exit` | History list; clears output; closes the terminal (in challenge mode, `exit` leaves the mode and keeps progress) | — |
| Fun | `sudo hire boaz` | "Permission granted. Opening a secure channel…" then navigates to `/contact` | Nav: Contact |

**Navigation from the terminal:** commands that navigate close the dialog first (no closing animation competes with the page transition), then call `router.push(href, { transitionTypes })` with the same types a link would use. When the new page has mounted, the terminal reopens with focus in its input and prints the new location ("Now at /security"); the page title is announced as on every navigation. The new page's `h1` is the focus target if the visitor closes the terminal right away, because the trigger it would return to no longer exists.

**Challenge mode** (`ctf`): the prompt becomes `guest@target:~$`, then `boaz@ops:~$` after a successful `ssh`. In this mode `ls`, `cat`, `cd`, `pwd`, `whoami`, `help` and `exit` operate on the simulated machine (see The vault), plus `decode`, `ssh`, `sudo -l`, `sudo <cmd>`, `hint`, `progress`, `skip`. Site commands that don't clash (`theme`, `inspect`, `cv`, `contact`, `projects`, `open`, `systems`, `github`, `linkedin`, `history`, `clear`) keep working, so a player can switch on Inspect without leaving the mode. `decode` also works outside the mode.

**Parsing, completion, history**
- A pure parser: trim, split on whitespace (respecting simple quotes), look the first word up in an allowlist map of command handlers. No `eval`, no `new Function`, no dynamic import from input. Output is rendered as React text nodes; links are built only from `content/site.ts` entries, never from input. External links get `rel="noopener noreferrer"` and `target="_blank"`.
- Tab completes commands, page names, project slugs and numbers, Systems levels, and (in challenge mode) file names. One match completes; several matches print them in a line.
- Up/Down walk history; history is kept in `sessionStorage` (last 50 commands).
- Unknown command: "command not found: X. Try 'help'." If a command is within edit distance 2, add "Did you mean 'projects'?".

### Footer

**There is no footer on any page.** What the footer carried moved:
- **Accessibility statement:** a link in the header on every inner page (an accessibility icon with the accessible name "Accessibility statement", 44×44; in the Menu panel below lg as text), and in Home's "?" dialog.
- **CV (PDF):** Home's "?" dialog, the terminal `cv` command, `/about` and `/security`.
- **Open terminal:** a header button on inner pages (terminal icon, accessible name "Open terminal") and Home's tools.
- **Shortcut toggle:** inside the terminal's title bar ("Shortcut: on/off", `aria-pressed`) and in Home's tools.

The rest of this section is the retired footer spec, kept for reference.

- **Home: no footer.** The Accessibility statement, CV, GitHub and LinkedIn links are in the "?" dialog (and its no-JS section); the tools sit bottom left (see Home). The earlier full footer is retired.
- **Slim footer, every other page.** A hairline top border. One line (wrapping onto two or three below md), 24px vertical padding, items separated by 24px gaps, no name, no summary, no nav list beyond this:
  - "Accessibility statement" link (`/accessibility`; on that page it is still shown, with `aria-current="page"`),
  - "CV (PDF)" link (download),
  - "Open terminal" button,
  - terminal shortcut toggle.
  The links sit in a `<nav aria-label="Footer">`; the two buttons follow it.
- **Open terminal:** a text-style button (44px target) with the terminal icon. It dispatches `terminal:open`; the terminal returns focus to it on close. Hidden without JavaScript.
- **Terminal shortcut toggle:** a `<button aria-pressed>` with the accessible name "Keyboard shortcut for terminal" and the visible text "Shortcut: on" / "Shortcut: off" (filled or hollow square, as on other toggles). Saved in `localStorage` (the accepted exception) and read by the terminal before it handles the backquote key. Hidden without JavaScript.

### Contact
- The email is plain text inside a `mailto:` link, with a "Copy email" button that confirms in an `aria-live` region ("Email copied"). The profiles are GitHub, LinkedIn, TryHackMe and HackTheBox, each shown only once added. The PGP key is optional: a fingerprint in grouped 4-character blocks (sans, tabular) with a link to the `.asc` file.
- If a form is ever added, it follows Accessibility, Forms below.

### Accessibility statement page (`/accessibility`)
- **Read mode:** one column (columns 1–8 at lg). `h1` "Accessibility statement", then `h2` sections in this order:
  - Standard (WCAG 2.2 AA / IS 5568)
  - What we made accessible
  - Keyboard shortcuts (the terminal shortcut and how to turn it off, the Systems stack keys, Escape for Inspect) and the full terminal command list with each command's on-page equivalent
  - The map (what the map and globe show, that they are decoration, the "Pause globe" control, that every place, pin and coordinate is also in the page text, and that the map is hidden under forced colors and increased contrast)
  - Known limitations
  - Tested with (a table of assistive technology or tool × browser × date; only tests that really ran)
  - Accessibility coordinator (a `<dl>` of name and email, plus phone only when one is given, all from `content/site.ts`)
  - Report a problem (what to include, expected response time)
  - Last updated (`<time>`).
- Same tokens, no Inspect margin columns needed. Inspect still works on this page.

## Section themes

Each subject is its own world inside one system. **Never changes between themes:** fonts, the 12-column grid, the header, the spacing scale, radii, type scale, surface and text colors, focus ring, the Inspect film. **Each theme changes only four things:** its accent color, a faint background motif, one signature interactive element, and the flavor of its page transition.

### Mechanism
- Each page's content wrapper carries `data-section="home | design | development | systems | security | about | hobbies | contact"`, server-rendered, so themes work without JavaScript. The root layout mirrors the current section onto `<html data-section>` on navigation, so the header (nav indicator) can use it too.
- Theme tokens are CSS custom properties scoped by that attribute: `--accent`, `--accent-tint` (accent at 8–10% for fills behind accent text), `--motif` (the motif's line color), plus scoped state colors where a theme has them (`--signal-up`, `--severity`).
- `--accent` is registered with `@property { syntax: "<color>"; inherits: true }`, so it can animate. During a page transition the old snapshot carries the old accent and the new snapshot the new one, so the accent crossfades as the user crosses into the new space; the nav indicator (its own transition group) shifts color while it slides. When `/work` changes filter in place, `--accent` transitions over 300ms ease-out (instant under reduced motion).
- **Case studies take the theme of their primary tag** (the first tag in `content/site.ts`).
- **`/work`** keeps one look (The Sheet) whatever the lens or filter: lenses are neutral (no section accent).

### Motif rules (all themes)
- Decorative only: `aria-hidden`, CSS backgrounds, inline SVG or a 2D canvas, never an image file. Motifs may animate (Security's background, for example): slow, low contrast, transform/opacity or canvas only, stopped under reduced motion, paused while the tab is hidden, and with a visible pause control if they run longer than 5 seconds (WCAG 2.2.2). Never flashing.
- Low contrast: motif lines use `--motif`, at most 1.3:1 against the page background, and fade to nothing behind the reading column (columns 1–8) wherever body text sits, via a mask that keeps them in the outer margins and empty space.
- Removed entirely under `prefers-contrast: more` and `forced-colors: active`.

### Signature rules (all themes)
- Works with keyboard alone, has a visible focus state (the standard ring), and has a reduced-motion version that shows the same information without animation.
- Never the only way to reach information: everything it reveals is also available as text.

### The themes

| Theme | Where | Accent (dark / light) | Motif | Signature | Transition flavor (enter) |
|---|---|---|---|---|---|
| **The Sheet** | `/`, `/work` unfiltered, `/accessibility` | Neutral: `#e7eaef` / `#121821` (the text color) | None (on Home the map is the ground) | On Home each menu item takes its section's accent on hover and focus while the map flies to that section's place | Home → section: map zoom-in with the Home UI fading out (see Map travel) |
| **Drafting table** | Design work: `/work` filtered to Design, case studies whose primary tag is Design | Blueprint blue `#78aef5` / `#1c5ac2` | Faint fine grid like cutting-mat graph paper: 8px minor lines, 40px major lines, `--motif` | Hovering or focusing a project row draws its measurement redlines: the UI layer scoped to that row only (outline, size plate, padding dimensions) | Content drops into registration: `translate(−6px, −6px) → 0`, opacity 0 → 1, 320ms ease-out, while four 12px registration crosshairs at the content corners fade in and out (decoration) |
| **The editor** | Development: `/work` filtered to Development, case studies whose primary tag is Development | Cyan-teal `#4fc6bd` / `#0a7069` | Faint line numbers down the left page margin of long pages (md and up; the margin is too narrow below md) | Case study code panels show the real component, and a "View source" toggle (`aria-pressed`) on each section reveals the JSX behind the section you are reading, in a code panel under its heading | Lines in: the new content is revealed top to bottom in steps of one line height (`clip-path` with `steps()`), 360ms total. Whole lines, never characters: no typewriter |
| **The network** | `/systems`, case studies whose primary tag is Systems | Steel blue-grey `#9db2c7` / `#45607a`. Signal green `#74c69d` / `#196b42` **only** for healthy / up states, always with a check icon and the word "Up" | A faint static topology map (nodes and links) in the outer margins | Interactive architecture diagram: each node is a focusable button; hover or focus highlights its links and shows a spec card (OS, role, ports). Optional slow packet along one route (6px square, 4s per pass), paused on hover and focus, with a visible "Pause animation" button (WCAG 2.2.2), removed under reduced motion | Connects in along the diagram lines: content reveals from the left edge (`clip-path: inset(0 100% 0 0) → inset(0)`), 380ms ease-out |
| **The vault** | `/security`, case studies whose primary tag is Security | Amber `#e8ad4a` / `#8a5300`. Muted severity red `#ec8a83` / `#b02f27` **only** for Critical / High labels, always text + icon | Faint redaction bars in the outer margins, and a document-classification line at the top of the page ("Classification: Public · Portfolio record · Updated <date>") in small text-muted type | Write-ups start with key details redacted by solid bars. A "Declassify" button (`aria-pressed`) per write-up reveals them. The bars are `aria-hidden` overlays on the real text, so screen readers always get the full text. Severity: text + icon + color | Unlock: a single 1px accent scan line passes top to bottom while the content clips in behind it, 360ms ease-out |
| **The workbench** | `/about` | Warm off-white `#e6dccb` / `#5f5140`, used as the highlight | None: the calmest page, so the person stands out | "git log of me" (see below). Below it, "How I work" is a horizontal sequence of the six steps. It fills step by step as the reader scrolls it into view or tabs through it: each reached step gets a filled square and the accent rule under it. This is the one scroll-linked element on the site, and it changes state rather than moving anything | The default directional slide |
| **Off duty** | `/hobbies` | Rose `#f095b4` / `#a8335e` | A faint field-notebook dot grid (2px squares every 24px, `--motif`) in the outer margins, not tied to any one hobby | Achievements with a place become pins on the map; selecting the achievement in the list, or its pin, flies the map there; a hike draws its trail; choosing a hobby fits the map to all its pins (see Off duty below) | The default directional slide |
| **The handshake** | `/contact` | Blueprint blue `#78aef5` / `#1c5ac2` | None | The three-step handshake form, beside a "key card" (see below) | The default directional slide |

**How flavor and direction combine.** The exit is always the directional slide (old content leaves along the grid axis in nav order, 240ms), so pages still feel like neighbours on one sheet. The destination theme decides the enter. The project morph (`morph`, `morph-back`) overrides both, whatever the themes.

### The workbench: git log of me

`/about` reads as a commit history, newest first, in the split panel (columns 1–6 at lg, full width below, under the Jerusalem strip).
- **HEAD** (first entry): a surface-1 panel, 1px border-strong, radius md. "HEAD → now" (label type) then what Boaz is doing now and what he is looking for (job, freelance, collaboration), as `h2` "Now" plus body text and a short list of what he's open to, then "Languages" (small, text-muted label) and the spoken languages on one line.
- **Commits:** an `<ol>` (newest first). Each `<li>` has an `h3` containing a `<button aria-expanded aria-controls>`: short hash (mono, 7 characters, text-muted, tabular), date (`<time>`, small, text-muted), then the one-line message (title type). Hashes and dates are fixed in `content/site.ts`; they are labels, not real commits.
- **Expanded commit:** the story (2–4 sentences, body), an optional photo (16:10 frame, radius md, alt text; placeholder frame until real), and an optional link named by its destination (new-tab hint), and the skills it added as diff lines in a list (no list when it added none): each line is `+ Docker` in mono with a visually hidden "added" (`<span class="sr-only">added</span>`), and the accent on the "+". Expands with the panel height animation (200ms); under reduced motion instantly.
- **Branch lines:** a decorative SVG (`aria-hidden`) in a 32px rail left of the list: a 1.5px border-strong line through square commit nodes (8px, accent fill for HEAD). Where the path forked, a branch leaves and rejoins as a merge; the merge commit says it in text: its `merge` line ("Merge: hands-on IT into Computer Science", small, text-muted, above the message) and its own message. The rail is hidden below md (the list still reads in order).
- **Diff: then ↔ now:** a toggle button (`aria-pressed`) above the log. When on, a comparison of `skillsThen` and `skillsNow`: two columns at md+ ("Then" / "Now", each an `h3` and a list), stacked below md. Lines only in Now are marked with "+" and sr-only "added"; lines only in Then with "−" and sr-only "removed"; shared lines are plain. A one-line summary sits above ("12 added, 2 removed").
- **Below the log:** certifications (hidden while there are none), then "How I work" (the six-step sequence; in the narrow panel it wraps to rows, still in order), then the toolbox (one `h3` per area and a plain list, no logos), then the CV link.
- **Inspect:** the HEAD panel, the log, the diff, certifications, How I work and the toolbox each carry `data-inspect`, so the Code layer names and excerpts them.

### Lenses (`/work`)

- **Lens switch:** a native radio group (`fieldset` + `legend` "Lens", five `input type="radio"` styled as a segmented control: Overview, Design, Code, Systems, Security; 44px, radius sm outer corners, border-strong). Arrow keys move between options (native). Overview is the default and is the project row as designed. The selected segment: surface-3 fill, text color, and a filled square in the text color (no accent; shape and fill, not color, mark it). Under the legend, a one-line description (small, text-muted, linked with `aria-describedby`): "A lens changes what each project shows (its overview, design, code, systems or security), not which projects are listed."
- **Filters** stay as designed and are a separate control below the lens switch. One polite live region announces both: "Showing 3 of 5 projects tagged Security, Systems lens."
- **Per-row lens content** replaces the row's frame area (columns 1–5 at lg; above the text below md):
  - Overview: the project's image (16:10) when there is one; until then its code lens (snippet or stack), else its security lens, else its systems diagram, so rows keep the frame height.
  - Design: the main screen or wireframe image (16:10, alt text). Without one, its text note ("Screenshots coming", "UI not designed yet") in the same dashed frame as Missing.
  - Code: one short code panel (≤ 8 lines) or, if there is no snippet, the stack as a list.
  - Systems: a mini architecture diagram (the content diagram style, vertical layout, title + text version).
  - Security: "Threat model" (one line) and "Main protection" (one line, shield icon, amber accent), as a definition list.
  - Missing: "Not part of this project" in small text-muted, keeping the frame's height so the list doesn't jump.
- **Transition:** each row's lens area is its own `<ViewTransition>`; switching lens runs in a transition typed `lens`, so the areas crossfade (old out 150ms, new in 200ms from 80ms, ease-out; total ≤ 300ms) and rows that change height morph. The accent does not change with the lens. Reduced motion: instant swap.
- **URL:** the lens is mirrored to `?lens=design|code|systems|security` with `router.replace` (no history entry per click). The page is still prerendered: the server renders Overview; the client reads the parameter on hydration and applies it (lens controls are hidden without JavaScript, so a no-JS visitor sees Overview).
- **Into the case study:** a row's link carries the lens (`/work/<slug>?lens=security`). The row still morphs into the case study header; when the morph finishes, the page scrolls to the matching section (Design → Design decisions, Code → How it's built, Systems → System architecture, Security → Security; smooth, or instant under reduced motion) and focus goes to that section's `h2` instead of the `h1`.

### The handshake: contact form (`/contact`)

Layout: the split panel at lg (Helsinki on the right), the strip below. At every width the key card comes first (so the email is visible without scrolling past a form), then the form, stacked. `/contact/sent` and `/contact/error` use the same layout. The key card and the form carry `data-inspect`.

- **Step indicator:** `<ol aria-label="Form steps">` with three items, each "1 ClientHello: Who are you", "2 Negotiate: What's this about", "3 Key exchange: Your message". The protocol word is small text-muted; the plain words carry the meaning. Current step: `aria-current="step"`, accent square filled; done steps get a check icon and sr-only "completed".
- **Steps** (one `<form method="post" action="/api/contact">`; each step is a `fieldset` with a `legend`):
  1. Name (`autocomplete="name"`, required, ≤ 100 characters), Email (`type="email"`, `autocomplete="email"`, required, ≤ 254).
  2. Topic: four large radio cards (full-width rows, 56px, border-strong, radius sm; selected = 2px accent border + filled square + "Selected" sr-only): Job opportunity / Freelance project / Collaboration / Just saying hi.
  3. Message: textarea, required, 20–5000 characters, with a live character count (polite, announced only near the limit).
- **Navigation:** "Back" (secondary) and "Next: Negotiate" / "Next: Key exchange" / "Send message" (primary: surface text color on bg, per Buttons). Back keeps every value. Next validates the current step only.
- **Errors:** under the field, small text in the text color with an error icon; the field gets a 2px border-strong outline. Never red alone. The message says how to fix it ("Enter an email address like name@example.com"). Linked via `aria-describedby`; `aria-invalid="true"`; focus moves to the first invalid field.
- **Honeypot:** one extra text field ("Leave this field empty") positioned off-screen, `tabindex="-1"`, `autocomplete="off"`, inside an `aria-hidden` wrapper. Filled → the server answers 200 as if sent and discards it.
- **Without JavaScript:** all three fieldsets show as one normal form (no step indicator, no Back/Next), posting to `/api/contact`; the route answers with a 303 redirect to `/contact/sent` or `/contact/error` (both static, `noindex`, with the email address on the error page).
- **Success:** the form is replaced by a status panel (`role="status"`) with a small handshake diagram (client ↔ server, three arrows drawn in order: SYN-like "Hello", "Agreed", "Key exchanged", 150ms each, ease-plot) and the text "Connection established. Message received. I'll reply within a few days." (`contact.replyTime`). Focus moves to the panel heading. Reduced motion: the diagram is static.
- **Not configured** (no `RESEND_API_KEY` / `CONTACT_TO_EMAIL`): the server answers 503 `not_configured` and the form shows "The contact form isn't connected yet. Email me at <address>." with the address as a link. Other failures show a generic message plus the email address.
- **Key card:** surface-1, 1px border-strong, radius md: the email as plain selectable text, PGP fingerprint in grouped 4-character blocks (tabular) with a link to the public key file only once one exists (`pgp.href` set; hidden while it is a placeholder), then GitHub, LinkedIn, TryHackMe, HackTheBox. A row shows only when it has a real value (no PGP row without a key; profiles only once added). Each row has a copy button ("Copy email address", "Copy PGP fingerprint", "Copy GitHub URL"...) that announces "Copied" in a polite live region.

**`/api/contact` (the only server code).** POST only; accepts JSON (the enhanced form) or form-encoded (the no-JS form). Order: parse → honeypot (filled: answer as if sent, discard) → rate limit → zod → configuration → send. One zod schema (`lib/contact/schema.ts`) with trimmed, length-limited fields and a fixed topic enum, shared by the client's step validation and the server, so limits and messages match. Rate limit: 5 requests per IP per 10 minutes, kept in memory (best effort: it resets per server instance; a shared store such as Upstash is the upgrade if abuse appears); the IP is the first `x-forwarded-for` entry, then `x-real-ip`. Sends with the `resend` package (server-side) using `RESEND_API_KEY`, to `CONTACT_TO_EMAIL`, from `CONTACT_FROM_EMAIL` (default Resend's onboarding sender), with the visitor's email as `replyTo` and the message as plain text only. JSON requests get the JSON answers below; form posts get a 303 redirect to `/contact/sent` or `/contact/error`. Responses are JSON with generic messages (`{ ok: true }`, `{ error: "invalid", fields: [...] }`, `{ error: "rate_limited" }`, `{ error: "not_configured" }`, `{ error: "failed" }`); field errors name the field and the rule, never echo input. Logs record outcome and status only, never names, emails or bodies. CSP: unchanged (`connect-src 'self'` already covers `/api/contact`; Resend is called from the server).

### Off duty: Hobbies (`/hobbies`)

Theme: Off duty (rose accent in the page; on the map only as the hike line, see Trail map below). No dot-grid motif in the split layout: the map is the ground, as on Home. Content: `hobbies` in `content/site.ts` (see BRIEF). The split panel at lg with Eilat on the right; the strip below lg.

- **Intro:** `h1` "Hobbies", the location line (`Hobbies · Eilat, Israel · 29.56° N · 34.95° E`), one lead sentence.
- **Hobby filter:** `div role="group" aria-label="Show hobbies"` with toggle buttons: "All" plus one per hobby (filter-button style, `aria-pressed`, filled/hollow square, 44px). Single select. A visible small text-muted line and a polite live region say "Showing 2 achievements in Hiking" / "Showing all 3 hobbies, 5 achievements". Choosing a hobby fits the map to all its located achievements (`fitExtent` into the pin area); "All" returns to Eilat.
- **Hobby section:** each hobby is a `<section aria-labelledby>` with an `h2` (headline), "Since 2015" (small, text-muted, when `since` is set) and the description (body, max 60ch).
- **Achievements:** a `<ul>` sorted newest first (dates in `content/site.ts`; sorted at build). Each `<li>` has an `h3` containing a `<button aria-expanded aria-controls>`: title (title type), then the date (`<time>`, small, text-muted) and, when located, a place line (small, text-muted, map-pin icon + "Mount Hermon · 33.42° N · 35.86° E"). Below the button, always visible: the stats as a `<dl>` in a row (label small text-muted, value label type, `tabular-nums`). Expanded: the full description (body), an optional photo (16:10 frame, radius md, alt; placeholder frame until real) and an optional link named by its destination. Panel height animation 200ms; instant under reduced motion.
- **Selecting a located achievement** (expanding it, or clicking its pin) flies the map to its location and highlights its pin; a hike draws its trail (Trail map below). Focusing or hovering its button only prefetches its trail file, so tabbing through the list never moves the map. The place line already carries the coordinates as text, so nothing extra is announced.
- **The map on Hobbies (the exception to "the city stays"):** the hobbies happen anywhere, so the camera follows the selection. A place inside Eilat's box stays at street level; a place outside it gets a regional view (about 1.5° across the map area, so the detailed coast and lakes around it show), never street zoom over an empty canvas. Choosing a hobby fits all its located achievements into the map area (at most street level); "All" returns to Eilat. The selection lives in a small store the camera framing reads, so a resize keeps it. Flights use the section-to-section motion (fitted pull-out); reduced motion jumps.
- **Pins (every width, in the map area or the strip):** drawn on the map canvas after the city, in the Work pins' neutral style: a 14px square, 1px text-color edge, surface-1 fill; highlighted (its achievement selected, hovered or focused, or its pin hovered): text-color fill and a label plate with the place name. Dimmed (another hobby chosen): 30%. Pins draw at any zoom (they are not part of the city layer). Pointer only, hit-tested like Work's: hovering a pin highlights it and its achievement (and at lg brings it into view after 150ms); clicking expands the achievement, scrolls it into view and moves focus to its button. The list is the keyboard and screen-reader route.
- **Reduced motion:** the map fades and shifts (see Map travel); panels open instantly.

**Trail map (hikes).** BRIEF.md: Hobbies → Trail map has the behaviour; this is how it looks.
- **Hike card:** the place line reads "Eilat → Timna Park · 29.49° N · 34.90° E" (start → finish names, then the start's coordinates); a hike spanning years shows its `period` ("2025–2026") as plain text instead of the `<time>`. Stats stay the `<dl>` row (Time, Pack, With; or Completed: 5 times, Fastest: 16:08 h). Expanded: the description when there is one, "About 46 km on the trail" (small, text-muted, from the baked file), then "Completions" (label type) and an `<ol>` of each completion ("26 h · Solo"); the fastest gets the word "Fastest" in a small border-strong tag (text, not color).
- **Camera:** the trail's bbox is fitted into the map area (split column or strip) with 15% padding plus 24px on each side, never closer than Eilat's street level; the flight is the section-to-section motion (900ms, fitted pull-out). Hike to hike flies directly.
- **Line:** after the flight, the line is traced from start to finish over 1200ms (`cubic-bezier(0.65, 0, 0.35, 1)`, by path length). 2.5px at lg, 4px in the strip, round caps and joins, `--c-accent` of Hobbies at full strength (forced colors: `Highlight`), over a 2px-wider halo in the map background so it reads on streets and coast. While a trail shows, everything else on the map draws at 60% (the "dimmed map"). The selected hike's own pin is hidden (the start marker replaces it); other pins stay.
- **Markers:** start: an 8px circle, 2px accent ring, bg fill; finish: an 8px accent-filled square. They appear with the line's first point and last point. No labels on the map for a hike (the names are in the card).
- **Planned (Next up):** "Show on map" (a toggle button, `aria-pressed`, filter-button style) beside the Next up line. The full INT as a 1.5px dashed line (6px dash, 4px gap) in text-secondary, no accent, no trace (it appears with a 300ms fade), and one map label "PLANNED" (place-name style) near its middle. Selecting a hike turns it off.
- **Reduced motion:** the map jumps (fade and shift) to the fitted view and the full line appears at once.
- **Frames:** only during the flight and the trace; a static trail redraws only on resize, theme change or pin changes.

### The vault: Break in to get my CV

The Security theme's signature on `/security`, above the write-ups. Theme: The vault (amber accent, severity red for Critical / High only, redaction-bar motif and classification line).

**Recruiter path first.** "Skip the challenge, download CV (PDF)" is a plain underlined link (with a document icon and "PDF, <size>") placed directly under the `/security` `h1`, before the target brief, so nobody has to read the game to get the file. The CV link is also on `/about`, in Home's "?" dialog and in the terminal (`cv`); there is no footer. The write-ups below the challenge never depend on it.

**Target brief.** A surface-1 panel, 1px border-strong, radius md, styled as a declassified document: the classification line at the top ("Classification: Public · Simulated engagement"), then a definition list (Objective: retrieve the file cv.pdf from this site · Authorization: authorized engagement · Environment: simulated, client-side, nothing real is attacked) in body type, then "Start engagement" (secondary button, 44px; "Resume engagement" once started, "Open the terminal" once done). Once the engagement has started, the **challenge controls** sit beside it (see Mission tracker). The document feel comes from the layout and the classification line, not from a typewriter font.

**Mission tracker.** A fixed, collapsible panel (`aside aria-label="Mission tracker"`) that appears once the engagement starts and persists across pages:
- Position: bottom-left, 16px inset, above the Inspect legend when that is open (`bottom: calc(var(--legend-h) + 16px)`). Level 3 surface (surface-3, border-strong, overlay shadow), radius md, width 320px (full width minus 32px below md).
- Collapsed: 48px bar, "Mission · Stage 3 of 6: Traffic" plus an expand button (`aria-expanded`).
- Expanded: an ordered list of the six stages. Each stage shows its state as icon + word: **Locked** (lock icon, text-muted), **Current** (filled square, accent, "Current"), **Done** (check, text-secondary, "Done"). The current stage shows its one-line objective and the hint control.
- Hints: one button, "Show hint 1 of 3" → "Show hint 2 of 3" → "Show answer". Revealed hints stay listed under the stage. Hints used are counted.
- Timer: off by default. A "Show timer" toggle (`aria-pressed`) in the tracker starts it; it shows elapsed time as `mm:ss` (tabular) and stops at the end. It never runs unless turned on, and it is never announced every second (only "Timer on" / "Timer off").
- Updates (stage done, next stage unlocked) are announced in a polite live region: "Stage 2 done. Stage 3 unlocked: Traffic."
- **Challenge controls:** "Restart" and "End challenge", two tertiary buttons (44px, text-secondary, underline on hover) at the bottom of the expanded tracker and beside the brief's main button on `/security`. Shown only once the engagement has started (also after completion or skip). Each asks first, inline, in place of the two buttons: "Restart from stage 1? Hints and timer start over." with [Restart] [Cancel], or "End the engagement? Your progress is cleared." with [End challenge] [Cancel]; focus moves to the confirm button, Cancel and Escape return focus to the button that asked. No modal.
  - **Restart:** progress goes back to stage 1 (still started), hints cleared, the timer restarts from 0 if it was on; the machine is reset (`guest@target:~`). An open terminal in challenge mode prints "Engagement restarted. You are guest on target." Focus returns to the Restart button. Announced: "Engagement restarted. Stage 1: Recon."
  - **End challenge:** progress is cleared, the machine is reset, the tracker disappears, the brief shows "Start engagement" again, and an open terminal leaves challenge mode ("Engagement ended. Type 'ctf' to start again."). Focus moves to "Start engagement" on `/security`, elsewhere to the page `h1`. Announced: "Engagement ended. Progress cleared." (the tracker's live region stays mounted for this).
  - Different from the terminal's `exit`, which only leaves challenge mode and keeps progress.
- Progress (current stage, hints used, timer on/off and start time) is kept in `sessionStorage` only.

**Stages and their in-site alternatives.** No step requires desktop DevTools:

| Stage | Technique | DevTools path | In-site path |
|---|---|---|---|
| 1 Recon | Source review | View Source / Elements: an HTML comment on `/security` | Inspect → Code layer shows the comment as a code panel while stage 1 is current |
| 2 Enumeration | robots.txt enumeration | Open `/robots.txt` | The comment links the path; `/robots.txt` is a normal link the player can open |
| 3 Traffic | Header inspection | Network panel on `/ops-7f3a` | Inspect → System layer lists every response header of the current page, including `X-Ops-Hint` |
| 4 Decode | Base64 decoding | Any decoder | Terminal `decode <base64>` |
| 5 Access | Credential reuse | — | Terminal `ssh boaz@ops` with the decoded passphrase |
| 6 Privilege escalation | sudo misconfiguration | — | Terminal `sudo -l`, then the allowed command |

**`/ops-7f3a`.** A static, `noindex` page in The vault theme: a fake "Internal ops console" sign-in card (username, passphrase, "Sign in"). The form has no `action` and its button explains in a polite message that this is a simulated login and points the player to the terminal ("This console is offline. Operators connect over SSH."). Nothing is submitted anywhere. The response header `X-Ops-Hint` is set only on this route in `next.config`.

**Terminal sequence and completion.** "ACCESS GRANTED" is a static block in the terminal (amber border, check icon), followed by output lines appearing one at a time at 80ms intervals; under reduced motion all lines appear at once. Nothing flashes. Then:
- the CV opens in a new tab (`/files/cv.pdf`), with a visible "Download CV (PDF)" link in the output as the reliable path;
- a **completion card** on `/security` (and in the terminal output): time (if the timer was on), hints used, "What you just did" (six lines: technique and how I defend against it), and "Contact me" (primary button to `/contact`).

**Terminal additions** (the terminal itself is specified under Components): commands `help`, `ls`, `cat`, `cd`, `pwd`, `whoami`, `decode`, `ssh`, `sudo -l`, `sudo <cmd>`, `hint`, `progress`, `clear`, `exit`, `skip`, plus the site commands. Tab completes commands and file names; Up / Down walk history. Unknown or wrong commands answer in character and point to the next step ("Permission denied. Maybe check what you are allowed to run: sudo -l"). The passphrase prompt shows no characters and is a labeled input ("SSH passphrase").

**Hygiene.** No real secrets: the passphrase is a game string in the client bundle by design. All output is rendered as React text nodes (no `innerHTML`, no `eval`, no `new Function`). The CSP does not change. Challenge pages (`/ops-7f3a`) are `noindex`; `robots.txt` disallows only the challenge path. `/.well-known/security.txt` is valid RFC 9116 (Contact, Expires, Preferred-Languages, Canonical) with one comment line as the easter egg. The public `cv.pdf` is checked for and stripped of author, producer, creator tool and XMP edit history before it ships.

**Challenge engine** (the interface the challenge UI talks to; `lib/challenge/machine.ts`). The terminal's challenge mode and the mission tracker never touch game data directly; they call a `Machine`:

```ts
interface Machine {
  // Session state
  user(): string;                       // "guest", then "boaz", then "root" (via sudo)
  host(): string;                       // "target", then "ops"
  cwd(): string;
  prompt(): string;                     // e.g. "guest@target:~$"
  // Filesystem (absolute or cwd-relative paths; no real I/O)
  list(path?: string): Entry[] | Err;   // Entry = { name, kind: "file" | "dir", mode: "rw-r--r--", owner }
  read(path: string): string | Err;     // permission-checked against the current user
  stat(path: string): Entry | Err;
  chdir(path: string): void | Err;
  // Users and privilege
  sudoRules(): SudoRule[];              // what `sudo -l` prints for the current user
  // Commands: the only entry point for anything the player types in challenge mode
  exec(argv: string[], io: Io): Promise<Result>;
  // Back to the start: first user, first host, home directory (Restart and End challenge)
  reset(): void;
}
type Io = { print(node: ReactNode): void; askSecret(label: string): Promise<string> };  // askSecret = the labeled password input
type Result = { code: number; event?: StageEvent };   // StageEvent advances the mission tracker
```
- The game's simulated machine (`lib/challenge/sim.ts`) implements it with a tiny in-memory filesystem (`/home/guest/notes.txt`, `/home/boaz/…`, `/root/cv.pdf`), two users, one sudo rule and the commands in Terminal additions. The Linux OS simulator project can later ship another `Machine` (real-ish scheduler, VFS, permissions) and be swapped in by changing one import; the terminal UI, the tracker, the hints and the completion card stay as they are.
- Rules for any implementation: output is React text nodes only; no `eval`, `new Function` or `innerHTML`; no network; state lives in memory plus the tracker's `sessionStorage` progress.

**Write-ups.** A list of write-up cards (one `article` each, `h3` title), each in classified-report style: the classification line ("Classification: Public · Write-up · <date>"), the target and scope as a definition list, then findings. Key details start redacted (solid bars over the real text, `aria-hidden` overlays; screen readers always read the full text); a "Declassify" toggle (`aria-pressed`) per write-up removes the bars with the Vault's scan-line unlock. Findings show **severity as icon + word** (Critical / High in muted severity red, Medium / Low in text-secondary, Informational in text-muted; the word always present). In-progress write-ups carry the status badge and show only their finished parts. Planned ones are not rendered. A write-up with a full page links to it by title.

**Detection coverage (MITRE ATT&CK).** `h2` "Detection coverage".
- **Coming soon** (`coverageStatus: 'coming-soon'`, the current state): the Coming soon panel only ("Which ATT&CK techniques my detection lab catches", planned: the detection lab with Wazuh / Sigma rules, named as plain text).
- **Live:** a summary line first (body, tabular: "12 of 40 techniques detected · 6 partial"), then a `<table>` with a `<caption>` ("Detection coverage by ATT&CK tactic"). Columns are tactics (`<th scope="col">`, small type, e.g. "Initial Access TA0001"); each cell below is one technique of that tactic (rows have no meaning of their own, so there are no row headers; empty cells are `<td>` with no content). A cell shows the technique name and ID (mono-annotation) and its state as **icon + word**: Detected (check, accent), Partial (half-filled circle, text-secondary), Not yet (hollow circle, text-muted). Under the ID, a Detected cell shows "level <n>" (the highest custom rule level, tabular) and a Partial cell names the built-in rule ("built-in 60154"). A cell with a link makes the technique name a link ("<name>: detection rule on GitHub", opens in a new tab with the usual hint). The data is generated from the SOC lab's Navigator layer by `scripts/sync-coverage.mjs` (BRIEF.md: Security page). The table sits in a container with `overflow-x: auto`, `tabindex="0"`, `role="region"` and `aria-labelledby` the caption, so it scrolls inside itself (the page never scrolls sideways) and keyboard users can scroll it. Min cell width 160px. Placeholder data is labeled [PLACEHOLDER] in the caption.

**Practice.** `h2` "Practice". A row of stat blocks (stacked below md), one per platform: platform name (subtitle), rank or level, rooms or machines completed, "as of <date>" (small, text-muted), and a link "<platform> profile" (new tab). Numbers tabular. Data from `content/site.ts` (`practice`).

**Certifications.** Hidden while the list is empty. `h2` "Certifications". A list: name (subtitle), issuer, status as icon + word (Earned: check; In progress: half-filled circle, plus the status badge's progress if given), date (`<time>`).

### The network: Descend the stack

The Systems theme's signature is a descent through six levels of the stack, each its own route. Theme: The network (steel accent, signal green for "Up" only, topology motif in the outer margins).

**Routes and order.** `/systems` (overview, depth 0) → `internet` (1) → `edge` (2) → `network` (3) → `host` (4) → `containers` (5) → `os` (6), all under `/systems/`. In nav order they all count as Systems; between themselves, depth decides the transition.

**Coming-soon levels** (`levelStatus: 'coming-soon'`; none at the moment, kept for future levels). Same layout, gauge, bottom controls, keyboard shortcuts and zoom transitions as a live level; the content column holds only:
1. `h1` (page-title) and the description line ("Level 4 · Host: the machines everything runs on", lead type, text-secondary).
2. The **outline diagram**: the level's diagram shapes as 1px border-strong outlines on bg, no labels, no buttons, no details (an `svg role="img"` titled "Outline of the <level> diagram, not yet documented"). The way-down shape is drawn with the accent dashed border and carries `level-frame-<next>`, so the zoom still grows out of it. Below md the outline is a vertical stack of 5 bars.
3. The **Coming soon panel** (see Components), naming the planned projects for the level.
- No details panel (columns 9–12 stay empty, so Inspect labels may use them again), no "Work at this level", no info blocks, and no "[stack] No work at level" warning for a coming-soon level.
- In the gauge, coming-soon ticks are hollow squares with "Coming soon" in small text-muted after the level name (the current tick is still filled, as "You are here"). The overview (`/systems`) lists each level with its description and either "Live" (check icon) or "Coming soon" (clock icon).

**Level page layout (lg and up).** Level pages use a wide layout and are the one place the Inspect margin is given up:
- Columns 1–2: the **depth gauge**, sticky under the header (`top: header + 24px`). A 1px vertical rule in border-strong with 6 square ticks (10px), each a link with its level name (small type) beside it; the current tick is filled with the accent and marked with a "You are here" text label for screen readers via `aria-current="page"`. The overview (depth 0) is a link above the ticks ("Overview").
- Columns 3–8: the level `h1` (page-title), a one-line description, the **diagram**, then "Work at this level", then the three info blocks.
- Columns 9–12: the **node details panel**, sticky beside the diagram.
- With Inspect on, labels on level pages go to the legend (as below lg), since columns 9–12 hold the details panel.

**Below lg.** The gauge becomes a compact bar directly under the header (48px, sticky): "Level 3 of 6 · Network" plus six 24px tick links in a row. The diagram becomes a vertical stack of nodes (one column of full-width node buttons with their links drawn as short vertical connectors). The details panel follows the diagram in the flow.

**Diagram.** Inline SVG plus real `<button>` elements (the SVG draws links and frames; the buttons are the nodes, so focus, names and states are native). The buttons sit in a grid inside a 1px border-strong frame (3 columns at lg, 2 at md, 1 below md; the way-down node last, full width); the SVG behind them draws each stated link between the buttons, measured after layout and on resize, and leaves out a line that would pass under another node at that width. Under the frame, a small "Connections" list names every link and its label ("Player's phone or browser → Velhunt game server: HTTPS and Socket.IO"), so labels never squeeze into the gaps. The frame carries `level-frame-<level>` and the way-down node `level-frame-<next>` for the zoom.
- Node button: surface-1, 1px border-strong, radius xs, 44px min height, label (subtitle) and role (small, text-secondary). States, each with text and an icon:
  - **Selected:** `aria-pressed="true"`, accent border 2px, filled square icon.
  - **Way down:** accent dashed border, chevron-down icon, visible label "Go deeper: <next level>". Selecting it navigates (it is a link, not a toggle).
  - **Healthy:** check icon and the word "Up" in signal green, only for nodes with real health data (none yet).
  - **Has related work:** a briefcase icon and the text "Has related work" (small).
- Hover or focus on a node highlights its links (accent, 1.5px → 2px) and dims unrelated links to border color.
- Selecting a node fills the **details panel**: `<section role="region" aria-labelledby>` titled with the node name; role, specs, ports, config notes, and related work items. Focus moves to the panel heading (`tabindex="-1"`); Escape returns focus to the node button.
- **Text alternative:** under each diagram, `<details>` "Text version of the <level> diagram": every node with the same details as the panel, then every connection ("Router to Firewall: trunk, VLAN 10/20").

**Work at this level.** Between the diagram and the info blocks, `h2` "Work at this level".
- **Featured** (`primaryLevel` is this level): a large row (title in title type, one-line outcome, tags, period). A project links to its case study with the project morph (shared names as in Project row). An experience entry is a native `<details>`: summary shows role, organisation and period; open shows the summary, "What I did" (list) and tools.
- **Also at this level:** a compact `<ul>`, each item with an `h3` (title), period and tags. Projects link; experience items are `<details>`.
- No work at a level: the whole section is omitted (no empty state), and `next build` logs `[stack] No work at level: <level>`.

**Next at this level.** After Work at this level: one line, small text-muted, clock icon + "Next at this level:" and the planned work as plain text.

**Info blocks.** Three blocks in a row at md+ (stacked below), spanning the diagram and panel columns (3–12) at lg so each has room: "What lives here", "How I secure it" (shield icon, amber accent border on the block, "Security" in text), "Tools I use" (plain list).

**Bottom controls.** "Go up: <parent>" and "Go deeper: <next>" as two buttons (link styled as secondary buttons, 44px) at the end of each level. The OS level ends with "Back to surface" (to `/systems`, zoom-out) and the link "See how I attack and defend this stack" (to `/security`).

**Keyboard shortcuts.** ArrowDown / PageDown go deeper along the way-down node; ArrowUp / PageUp go up a level. They are active only while focus is inside the stack UI (the gauge, the diagram, the details panel, the bottom controls) and never in an input, textarea, select or contenteditable. Everywhere else the keys keep their normal job of scrolling the page, so keyboard users can still read long levels. A hint line under the diagram says so ("With focus in the diagram: ↓ deeper, ↑ up"), and the accessibility page documents it. Using these keys this way is an accessibility decision: hijacking arrow and Page keys page-wide would take scrolling away from keyboard users.

**Case study stack strip.** Under the case study meta: `nav aria-label="Stack depth"` with the levels the project touches as small linked ticks (square + level name), in depth order. Following one uses the zoom-in transition.

**Trace a request** (on `/systems/internet`). Two toggle buttons (`aria-pressed`, one pressed at a time): "A page of this site" and "A Velhunt location update"; choosing one shows its vertical schematic on this page (no route changes) and restarts at step 1. The site trace is headed "Live path: this site" (a small filled-circle icon and the words; not color alone). Stops, each tagged with its level: 1 DNS lookup (Internet), 2 Vercel edge, TLS handshake (Edge), 3 Security headers attached (Edge), 4 Next.js route, prerendered page from the edge cache (Edge), 5 Response to the browser. A 6px square packet steps through them.
- A stop at a **live** level shows its one line and, when that level has a featured item, "I worked here: <title>" with a link. "I worked here" appears on the first stop of each run of stops at the same level, not on every stop. A stop at a **coming-soon** level shows the level name and "Coming soon" (clock icon) instead, so with every level coming soon the trace is mostly "Coming soon" stops: honest, and it fills in as levels go live.
- One line under the schematic: "This site runs on Vercel, so the homelab levels (Network, Host, Containers, OS) aren't on its path."
- Advances every 3.5s. Visible controls: Pause / Play, Previous step, Next step (44px). Pauses on hover and while focus is inside the trace. The current step is announced in a polite live region ("Step 3 of 6: firewall check").
- The packet moves with `transform: translateY` (240ms ease-out per step).
- Reduced motion: no auto-advance and no packet movement; an ordered list of the six steps with the current one marked, and Previous / Next.

**Zoom transition** (types `zoom-in`, `zoom-out`, `zoom-jump`)

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| Way-down node → next level's diagram frame (`level-frame-<next>`) | Lead | 0ms | 450ms | Grows from the node's box to the frame's box, ease-out; old snapshot fades out over 180ms, new fades in from 120ms to 360ms | — |
| Old level content | Support | 0ms | 300ms | `scale(1 → 0.96)`, opacity 1 → 0: falls away behind | Together |
| New level content | Support | 150ms | 300ms | Opacity 0 → 1 | Overlaps: arrives as the frame lands |
| Gauge current tick | Support | 0ms | 300ms | The highlighted tick slides to the new level (`view-transition-name: depth-tick`) | Together |
| Header, gauge rule | Static | — | — | — | — |

- `zoom-out` is the exact reverse: the current diagram frame shrinks back into its node on the parent level, the old content fades, the parent rises from `scale(1.04 → 1)`.
- `zoom-jump` (two or more levels, via the gauge or a case study strip): no shared element; old content `scale(1 → 1.06)` and fades over 200ms (deeper) or `scale(1 → 0.94)` (up), new content from the opposite scale to 1 over 300ms. One continuous move, never level by level.
- Reduced motion: an instant swap with a 120ms crossfade only.

### Theme contrast table

WCAG 2.x contrast of each accent against every surface. Requirements: text 4.5:1, UI and graphics 3:1. Every accent passes as text on every surface in both themes.

| Accent | Dark: bg / s1 / s2 / s3 | Min | Light: bg / s1 / s2 / s3 | Min |
|---|---|---|---|---|
| Neutral (The Sheet) | 15.33 / 14.34 / 13.26 / 11.97 | 11.97 | 16.45 / 17.82 / 15.45 / 14.23 | 14.23 |
| Blueprint blue (Drafting table, Handshake) | 8.07 / 7.55 / 6.98 / 6.31 | 6.31 | 5.89 / 6.38 / 5.53 / 5.09 | 5.09 |
| Cyan-teal (The editor) | 8.93 / 8.36 / 7.72 / 6.98 | 6.98 | 5.48 / 5.94 / 5.15 / 4.74 | 4.74 |
| Steel (The network) | 8.47 / 7.93 / 7.33 / 6.62 | 6.62 | 6.04 / 6.55 / 5.68 / 5.23 | 5.23 |
| Signal green (Systems, "Up" only) | 9.07 / 8.49 / 7.85 / 7.09 | 7.09 | 6.01 / 6.52 / 5.65 / 5.20 | 5.20 |
| Amber (The vault) | 9.25 / 8.65 / 8.00 / 7.22 | 7.22 | 5.84 / 6.33 / 5.49 / 5.05 | 5.05 |
| Severity red (Security, Critical / High only) | 7.51 / 7.03 / 6.49 / 5.86 | 5.86 | 5.91 / 6.40 / 5.55 / 5.11 | 5.11 |
| Warm (The workbench) | 13.61 / 12.74 / 11.78 / 10.63 | 10.63 | 7.08 / 7.67 / 6.65 / 6.12 | 6.12 |
| Rose (Off duty) `#f095b4` / `#a8335e` | 8.50 / 7.96 / 7.36 / 6.64 | 6.64 | 5.87 / 6.36 / 5.52 / 5.08 | 5.08 |
| map-line `#263137` / `#c3cbd5` (decorative; on map-bg `#07080a`) | 1.50 | — | 1.51 / 1.64 / 1.42 / 1.31 | — |
| map-grid `#15171a` / `#e3e7ec` (decorative; on map-bg) | 1.12 | — | 1.15 / 1.24 / 1.08 / 1.01 | — |
| map-label `#767c85` on map-bg `#07080a` (degree labels, Home) | 4.76 | 4.76 | text-muted, as below | 5.24 |
| Degree labels and coordinates: text-muted | 6.35 / 5.94 / 5.49 / 4.96 | 4.96 | 6.06 / 6.56 / 5.69 / 5.24 | 5.24 |

**Off duty accent.** Rose was chosen over a sunset orange (`#f2a06b` / `#9c4310`, min 6.89 / 5.20) because orange sits next to the vault's amber in both themes, and over coral, which reads as the severity red. Rose is the only pink on the site and stays clear of violet (hue ≈ 340°).

Map lines are decorative: on Home they are at most 1.75:1; on full-width and world pages the canvas is at 0.55 opacity, so at most ≈1.3:1, the motif limit. On split pages the city sits beside the content (never under text) at full strength; its place names use `--c-map-label`, which passes AA. Degree labels and the coordinates line are informative text and use text-muted, which passes 4.5:1 everywhere.

Light-mode signal green was first drafted as `#1f7a4c`, which fails on surface-3 (4.25:1). It is `#196b42` instead.

### Section-theme don'ts
- No theme may break the global Do's and Don'ts: no neon-green hacker look (signal green is soft, scoped to "Up", and never a background or glow), no glow, no gradients, no stock photos, no shader effects. Animated motifs follow the motif rules.
- No theme changes fonts, grid, header, spacing, radii, surfaces or text colors.
- No motif behind body text at readable strength; no motif under `prefers-contrast: more` or forced colors.
- No color-only meaning: severity, "Up", redaction and filled steps always have text or an icon too.

## Inspect overlay spec

The three layers are named **UI**, **Code** and **System** everywhere: the toggle labels, their accessible names ("UI layer"), the terminal (`inspect ui`), the legend and this file. (The UI layer was called the Design layer in earlier drafts; "Design" now only names the discipline and its tag.)

General rules for all three layers:
- **Persistence:** which layers are on survives navigation (the state lives in the root layout) and reloads within the tab (`sessionStorage`). A layer restored after navigation is drawn in its final state, without the draw-in.
- **The grid is the sheet:** the UI layer's 12 columns are a fixed, viewport-sized layer with `view-transition-name: film-grid` and no transition animation, so the lines stay exactly in place while pages slide or morph underneath. Outlines, dimensions and plates belong to the page: they are cleared before a navigation is captured and redrawn on the new page.
- The film is one `<div aria-hidden="true">` positioned over `main`, `pointer-events: none`, rendered only while at least one layer is on. When off it doesn't exist in the DOM, so screen readers hear nothing.
- Values come from `getComputedStyle` on the live elements, mapped back to token names through a build-time token map, for example `space-8 · 32px`, `headline · 36/41 · 600`. If a computed value has no matching token, the plate says so ("32px · no token") rather than hiding the mismatch.
- The film redraws on resize and theme change (debounced 150ms) and covers the full page height. Elements outside the viewport are drawn in their final state.
- Everything the film shows is also listed in the **Inspect legend** (below).
- **Every page is covered:** Home, Work and case studies, Security, Systems and its levels, About, Hobbies, Contact (with `/contact/sent` and `/contact/error`) and Accessibility. Each page marks its section roots with `data-inspect="Name"` and `data-source`, so the Code layer names them and shows a real excerpt; `scripts/check-inspect.mjs` runs every layer on each of them.

### UI layer (blueprint blue, solid lines)
- **Grid:** the 12 real columns as design-tint bands across `main`'s full height. Column edges are 1px dashed (2 4) design-accent, so they pass the 3:1 graphics requirement without a solid fill. At the top of the viewport, a plate reads `12 col · gutter 24px · margin 48px` with the live values.
- **Component outlines:** 1px solid design-accent rectangles on component roots (header, nav, hero, section, project row, panel, footer). Each outline's top-left corner has a 5px square node. A leader runs to a plate with the component's role and size: `ProjectRow · 760×184`.
- **Spacing:** dimension lines drawn in the actual gaps (section padding, heading margins, row gaps): 1px design-accent with 7px 45° slash ticks at both ends. The plate sits inside the gap when the gap is ≥ 24px. Smaller gaps get a leader out to the margin columns.
- **Type:** each heading level and the body paragraph gets one plate in the margin, connected by an elbow leader to the text's baseline start: `h2 · headline · 36/41 · 600 · −0.02em`.
- **Plates:** design-accent fill, on-accent text, mono-annotation, `2px 6px`, radius none, `min-height` (not height) so text spacing can expand them.

### Code layer (blueprint blue, dashed lines)
- **Outlines:** 1px dashed (4 2) design-accent on the same component roots. Dashed versus solid tells it apart from the UI layer when both are on.
- **Name tags:** at each outline's top-left, outside the box: a code-name-tag plate (surface-3 fill, 1px design-accent border, design-accent text): `<ProjectRow>`, `<InspectControl>`.
- **Snippets:** one code panel per section, placed in the margin (columns 9–12) next to the section's `h2`. It shows the real source of that section's main component. At most one snippet per section, so the margin never fills up.

### System layer (amber for security, neutral for infrastructure)
- The System layer doesn't attach to page elements. It opens a **System sheet**: a level-3 non-modal panel docked to the right (columns 8–12 at lg, a bottom sheet below lg), `<aside aria-labelledby>` "How this site is served".
- **Contents:**
  1. **Request flow:** the content diagram style showing visitor → DNS → CDN edge (TLS 1.3 termination: security) → static host → response. Security steps are amber with a shield.
  2. **Response headers:** read live from `fetch(location.href, { method: "HEAD" })`. It's a definition list of header name (mono-annotation, text) and value (mono-annotation, text-secondary, wrapping), with a status per header: "Present" with a check icon, or "Missing" with a cross icon and amber text. Headers covered: `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, frame protection.
  3. **TLS/CDN facts:** protocol, CDN provider and cache status. They are read from response headers where available. Unknown values show "Not exposed to the browser", never a guess.
- In local development the sheet says "Development server: production headers differ" with a link to the header config, so it never presents development values as production.

### Mobile and narrow widths (< 1024px, including 200% zoom)
- There are no margin columns, so labels never sit on the canvas. The film draws only the lines, outlines and dashed grid edges, plus **markers**: 20×20 square design-accent plates with an index number, placed in the spacing above an outline's top-left corner. They never overlap text.
- All labels, values and snippets move into the **Inspect legend**, docked at the bottom. It's a level-3 sheet, 48px tall when collapsed ("Inspect values · 14 items", with an expand button), up to 45svh when expanded, scrolling internally. Entries are numbered to match the markers.
- While the legend is open, `main` gets bottom padding equal to its height, so no content becomes unreachable.

### Inspect legend (all widths)
- It's the accessible, readable form of the film: an `<aside aria-label="Inspect values">` with one `h2` per active layer and a list (`<ol>`) of entries: element, property, token and value. Code entries contain their code panel.
- It is always available. At lg it opens from "Show values as list"; below lg it is the default label surface.

## Motion

A motion system with **three parts**: (1) connected page transitions, which make the site one continuous sheet, (2) map travel, the geo layer flying between places, and (3) the film drawing itself in. Everything else stays still. Nothing animates because the page scrolled.

### Page transitions

Built on the View Transitions API through React's `<ViewTransition>` (stable in Next.js 16.4 / React 19.3, so no experimental flag exists or is needed). `<Link transitionTypes>` tags each navigation with its type. Rules:
- 250–450ms, `ease-out`, transform and opacity only on page content. The browser's shared-element group animation also interpolates the snapshot box size; that happens in the transition overlay, not in the document, so nothing re-lays out.
- Never block clicks: `::view-transition { pointer-events: none }`, so input goes to the new page underneath. A new navigation skips the running transition.
- Root (`::view-transition-old/new(root)`) has no animation. The header (`site-header`) and the fixed UI-layer grid (`film-grid`) have no animation either, so they stay put.
- Browsers without View Transitions navigate instantly. Nothing waits for an animation to finish.

The navigation type decides the animation:

| Type | When | Result |
|---|---|---|
| `nav-forward` | Target is to the right in nav order (Home < Work < Security < Systems < About < Hobbies < Contact < Accessibility) | Content slides left |
| `nav-back` | Target is to the left in nav order | Content slides right |
| `morph` | A project row (on `/work` or a Systems level), or Previous / Next opens a case study | Row morphs into the header |
| `morph-back` | A case study goes back to the list or Home | Header morphs back into the row |
| `zoom-in` / `zoom-out` / `zoom-jump` | Moving between Systems stack levels, or from a case study's stack strip to a level | See Descend the stack |
| `map-enter` | Home → any page | Home UI fades out while the map zooms in on the point; then the page fades in (see Map travel) |
| `map-exit` | Any page → Home | The page fades out while the map pulls back to the resting view; the Home UI fades in |

Types are attached with `<Link transitionTypes>` (Next 16.4 passes them to `React.addTransitionType`). Every navigation also carries `to-<theme>` so the destination theme can choose the enter animation; React joins the classes of all matching types. Back and Forward (popstate) carry no types, so a popstate listener computes the same type from the previous and next URL and sets `html[data-nav]` and `html[data-enter]`; ViewTransitions without a matching type use their `default` class, which the CSS keys off those attributes. React also completes updates made *during* a trusted popstate event synchronously, with no view transition (so scroll restoration and native back gestures work), so the listener stops the real event in the capture phase and replays it to Next.js on the next task, where React runs it as a normal transition. Under reduced motion, or without View Transitions, the event passes straight through and Back is an instant swap.

Back and Forward buttons get their type from the same nav-order comparison, so the motion always matches the direction of travel.

**Section → section** (`nav-forward`; `nav-back` mirrors the x values)

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| New page content | Lead | 0ms | 360ms | `translateX(48px → 0)`, opacity 0 → 1 | — |
| Old page content | Support | 0ms | 240ms | `translateX(0 → −48px)`, opacity 1 → 0 | Together with new (crossfade; the exit is shorter) |
| Nav indicator | Support | 0ms | 300ms | Slides and resizes to the new link | Together |
| Header, Inspect control, grid | Static | — | — | — | Stay fixed |

48px is two gutters: enough to read as a sideways step along the sheet, small enough to stay calm.

**Project → case study** (`morph`)

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| Row → case header (`project-<slug>`) | Lead | 0ms | 420ms | Moves and grows from the row's box to the header's box; old snapshot fades out over the first 200ms, new fades in from 80ms to 320ms | — |
| Number, title, tags | Lead (parts) | 0ms | 420ms | Each morphs to its place in the header | Together with the row |
| Rest of the list (old page) | Decoration | 0ms | 250ms | Opacity 1 → 0, `translateY(0 → 24px)`: falls away | Together |
| Rest of the case study (new page) | Support | 160ms | 280ms | Opacity 0 → 1 | Overlaps: starts as the header lands |

`morph-back` is the exact reverse: the header shrinks back into its row, the case study fades out over 250ms, and the list rises back in (`translateY(24px → 0)`, opacity 0 → 1, 280ms from 160ms).

**What doesn't move:** the header and Inspect control (persistent chrome); the geo layer's elements as elements (the canvases keep drawing live through the transition; only their content travels); the grid lines (they are the sheet); headings inside the new page (one entrance per container: the page carries them); the footer (part of the page snapshot).

### Map travel

The camera is `{ lon, lat, zoom }`. A flight from A to B:
- **Centre** follows the great circle: `geoInterpolate(A, B)(e(t))`. The globe's rotation follows the same interpolator, so both stay in step.
- **Zoom** scales with distance `d` (great-circle angle): `zoom(t) = lerp(zA, zB, e(t)) / (1 + k · sin(π · e(t)))`, with `k = clamp(d / 40°, 0, 3)`: long journeys pull out (up to 4× wider at mid-flight) and come back in; short ones (Jerusalem ↔ Eilat, d ≈ 2.2°) barely pull out and instead end at a regional zoom where the 300km hop crosses about a third of the screen. When A equals B (About and Contact from Home's resting view), the flight is a zoom from the regional view to city level, so the movement is always visible.
- **Timing:** 700ms, `ease-in-out` (`cubic-bezier(0.65, 0, 0.35, 1)`). The coordinates line counts with the same curve, updated every frame, rounded to 2 decimals.
- **Interruptible:** a new target starts a new flight from the current camera, with the remaining time of the old one discarded. Flights are never queued. Hover targets are debounced by 60ms so sweeping the pointer down the menu doesn't start six flights.
- **Hover drift back:** leaving a menu item (pointer leave and focus leaving the menu) flies back to the resting point after 150ms, unless another item takes over.

| Flight | Lead | Duration | Relationship |
|---|---|---|---|
| Home hover / focus preview | Map centre + zoom; globe rotation; coordinates count | 700ms | Together; the card fades in at 120ms |
| Home → section (`map-enter`, **zoom in**) | The Home UI fades out (200ms) while the map flies from the world to the section's city and zooms to street level in the destination's framing (see Section city maps → Transitions); then the page is navigated to and fades in | ≈ 1.1s | Sequential |
| Section → section (**travel**) | 1. The page fades out (200ms) and the map comes up to full strength (Home look, no mask). 2. The map zooms out (fitted to the trip: regional for short hops), flies to the new city and zooms in to street level in the destination's framing (900ms). 3. The new page is navigated to; it fades in (320ms); the map is already in place. | ≈ 1.4s | Sequential: the URL changes at step 3. Used by the header nav, `cd`, "Return to map" and Back/Forward between different places. Same place (Work ↔ a case study): the normal morph, no travel. |
| Section → Home (`map-exit`) | Map flies back to the resting view, opacity 0.55 → 1 | 600ms | The page fades out over 240ms; the Home UI fades in from 200ms over 320ms |
| Idle globe turn (Home only) | Globe rotates 6°/s west to east | Continuous | Pauses while the pointer or focus is in the menu; "Pause globe" stops it; not on section pages |

Flights run on the canvas, outside the view transition. Travel and zoom-in sequences hold the navigation until the map arrives (the brief asks for zoom out → fly → zoom in → page); a new click during a sequence starts a new one from wherever the map is. Under reduced motion there is no sequence: the page crossfades at once and the map fades and shifts.

### Tokens

| Token | Value | Use |
|---|---|---|
| `dur-instant` | 0ms | Theme swap, filter results, skip link, everything under reduced motion |
| `dur-fast` | 120ms | Hover/press color, underline draw, plate reveal |
| `dur-base` | 200ms | Chevron rotate, menu panel, terminal open |
| `dur-slow` | 320ms | System sheet reveal |
| `dur-draw` | 480ms | One outline trace in the film |
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances and state changes |
| `ease-plot` | `cubic-bezier(0.45, 0, 0.15, 1)` | Line drawing (a pen that starts deliberately and settles) |
| `ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exits |

### The draw-in (signature)
Total budget: ≤ 1000ms from press to fully drawn. Only elements in the viewport animate; everything else appears already drawn.

**UI layer:**
1. **0ms, grid.** Column edges extend downward from the top of the viewport (`scaleY 0 → 1`, origin top, 400ms ease-plot), staggered 16ms per column from 1 to 12, a left-to-right sweep. Bands fade in under them (0 → 1, 200ms).
2. **120ms, outlines.** Each outline traces from its top-left node clockwise (SVG `stroke-dashoffset`, 480ms ease-plot), staggered 40ms in reading order. At most 8 stagger steps; the rest start with the 8th.
3. **360ms, dimensions.** Each dimension line grows from its first tick to its second (240ms ease-plot); the second tick appears when the line arrives.
4. **On arrival, plates.** Each plate opens left to right as its line finishes (`clip-path: inset(0 100% 0 0) → inset(0)`, 120ms ease-out). Text appears whole: no typewriter effect, no scrambled characters.

**Code layer:** dashed outlines trace (360ms ease-plot, 40ms stagger). Name tags clip-reveal from their corner (120ms). Margin snippets reveal top to bottom (`clip-path`, 280ms ease-out), the code fully visible at once inside the reveal. Total ≤ 700ms.

**System layer:** the sheet reveals from the Inspect control's side (`clip-path`, 320ms ease-out). Diagram nodes appear in request order (opacity 120ms each, 90ms apart), each edge drawing toward the next node (200ms ease-plot). When the path is complete, one 6px square **packet** travels it once from visitor to host and back (1200ms ease-in-out), then disappears. It plays once per open; there's no loop and no blinking. The header list appears with the sheet, not row by row.

**Turning a layer off:** the film fades out (opacity 1 → 0, 140ms ease-in). It is never reverse-drawn.
**Switching layers:** the outgoing layer clears while the incoming one draws. They don't wait for each other.

### Everything else
- **Hover/press:** color, fill and border changes at 120ms ease-out. Underlines draw left to right (`background-size` on a 1px underline, 120ms). Buttons darken one surface step on press. No lift, scale, tilt or glow.
- **Expandable panel:** the chevron rotates 200ms. The body opens with `interpolate-size: allow-keywords` height animation at 200ms where supported, and instantly elsewhere.
- **Menu panel / terminal:** opacity 0 → 1 with `translateY(8px → 0)`, 200ms ease-out. Closing is opacity only, 140ms ease-in.
- **Theme change, filters, skip link:** instant.
- **Nothing flashes.** No element changes luminance more than once per second, so the 3-per-second flash threshold is never approached.

### Reduced motion (`prefers-reduced-motion: reduce`)
Every animation has a reduced form, and every reduced form is the instant end state. Nothing stays hidden.

| Animation | Reduced version |
|---|---|
| UI draw-in (grid, outlines, dimensions, plates) | Film appears fully drawn at once |
| Code draw-in (dashes, tags, snippets) | Appears fully drawn at once |
| System sheet reveal and diagram build | Sheet and full diagram appear at once |
| Packet trace | Not played. A static route highlight shows the path. |
| Layer off / switch | Instant |
| Hover underline draw | Underline present at once on hover/focus |
| Hover color/fill/border | Instant |
| Chevron rotate / panel height | Instant |
| Menu panel / terminal open and close | Instant |
| Smooth scrolling to anchors | `scroll-behavior: auto` |
| Page slide (section → section) | 120ms crossfade |
| Project morph and its reverse | 120ms crossfade |
| Map flights (hover, navigation, pins) | Fade and shift: the map fades out (120ms), moves, and fades in while sliding 12px in the direction of travel (200ms, ease-out); the globe fades the same way |
| Coordinates count-up | The new values appear at once |
| Home → section zoom, section → Home | 120ms crossfade; the map fades and shifts |
| Idle globe turn and animated motifs | Not running; the globe faces the current point, motifs are still |
| Menu bracket movement, description card fade | Instant |
| Nav indicator slide | Moves instantly |
| Theme crossfade | Instant |
| Stack zoom in / out / jump | Instant swap with a 120ms crossfade |
| Trace a request | No auto-advance, no packet movement: a stepped list with Previous / Next |
| Systems packet on the diagram | Removed |
| Challenge "ACCESS GRANTED" sequence | All lines at once, static message |

## Accessibility

Target: WCAG 2.2 AA, which also satisfies IS 5568. Where accessibility and appearance conflict, accessibility wins and this file is changed to match.

### Focus
- **Ring:** `outline: 2px solid var(--focus-ring); outline-offset: 2px` on `:focus-visible` for every interactive element. Dark `#9cc4fa` (≥8.04:1 on all surfaces) / light `#1c5ac2` (≥5.09:1). The ring is never removed or replaced by color change alone. Inside the dialog and sheets, the offset gap is that surface's color.
- **On accent fills:** the skip link is the only focusable element with a blue fill, so its ring uses the `text` color instead (15.33:1 dark / 16.45:1 light against the page behind it) so it doesn't merge with the fill. Inspect plates are never focusable.
- **Never hidden:** `scroll-padding-top` keeps focused elements clear of the sticky header (WCAG 2.4.11). Sheets and the legend pad `main` so they never cover focused content.
- **Forced colors:** the ring uses `Highlight`.

### Targets
- Minimum 24×24px for every target (WCAG 2.5.8). The design standard is 44×44px for nav links, toggles, filters, Inspect segments, the theme toggle, terminal controls, copy buttons and summary rows (56px tall).
- Inline links in running text are exempt by spec but sit on a 1.6 line height with a 6px underline offset.

### Announcements by component

| Component | Element / role | Accessible name | State / announcement |
|---|---|---|---|
| Skip link | `a` | "Skip to main content" | Moves focus to `main` |
| Primary nav | `nav` | "Primary" | `aria-current="page"` or `"true"` on the current link |
| Menu button (< md) | `button` | "Menu" | `aria-expanded`, `aria-controls` the panel |
| Theme toggle | `button` | "Dark theme" | `aria-pressed` true = dark |
| Inspect group | `div role="group"` | "Inspect" (`aria-labelledby` visible label) | n/a |
| Inspect segment | `button` | "UI layer" / "Code layer" / "System layer" | `aria-pressed`. On change, the polite status region says "UI layer on, 14 values listed" |
| Show values as list | `button` | "Show Inspect values as a list" | `aria-expanded`, `aria-controls` legend |
| Inspect film | `div` | n/a | `aria-hidden="true"` (removed from DOM when off) |
| Inspect legend | `aside` | "Inspect values" | Headings per layer, `ol` of entries |
| System sheet | `aside` | "How this site is served" | Header statuses as text ("Present" / "Missing") |
| Tag filter | `div role="group"` | "Filter projects by discipline" | Each `button` has `aria-pressed`; result count in `aria-live="polite"` |
| Project row | `article` | Title link text = project name | Tags as `ul aria-label="Tags"` |
| Expandable panel | `details` / `summary` | Summary text | Native expanded/collapsed |
| Diagram | `figure` > `svg role="img"` | `<title>` + `<desc>` | Text version in `details` |
| Code panel | `figure role="region"` | `figcaption` (file path or title) | Copy button named "Copy code: <file>"; polite live region announces "Copied"; scrollable `pre` is focusable |
| Terminal | `dialog` (modal) | "Site terminal" (`aria-labelledby` title) | Output `role="log" aria-live="polite"`; input labeled "Terminal command"; passphrase input labeled "SSH passphrase" |
| Terminal opener | `button` | "Open terminal" | Returns focus here on close |
| Shortcut toggle | `button` | "Keyboard shortcut for terminal" | `aria-pressed` |
| Copy email | `button` | "Copy email address" | "Email copied" (polite) |
| Case study pager | `nav` | "Case studies" | Links named "Previous case study: X" |
| Home menu | `nav` | "Sections" | List of six links (with JS below md: buttons with `aria-expanded`); each `aria-describedby` its description card |
| Coordinates line | `p` | n/a | Plain text, never a live region |
| "?" button | `button` | "About this site" | Opens the dialog; `aria-haspopup="dialog"` |
| "?" dialog | `dialog` (modal) | "How this site works" (`aria-labelledby` its `h2`) | Focus to the `h2` on open, back to "?" on close |
| Pause globe | `button` | "Pause globe" | `aria-pressed` |
| Map and globe canvases | `canvas` | n/a | `aria-hidden="true"` |
| Hobby filter | `div role="group"` | "Show hobbies" | Each `button` `aria-pressed`; count in `aria-live="polite"` |
| Achievement | `h3` > `button` | The achievement title | `aria-expanded`, `aria-controls` the story panel |
| Return to map | `a` | "Return to map" | Arrow `aria-hidden` |

### Navigation
- After every route change, focus moves to the new page's `h1` (`tabindex="-1"`, `focus({ preventScroll: true })`), and the new page title is announced. Implementation: Next.js's built-in route announcer (an `aria-live` region that reads `document.title` on every client navigation; it is `assertive`, not polite) does the announcing. A second, polite region would make every title be read twice, so none is added.
- New pages scroll to the top; Back and Forward restore the previous scroll position (Next.js router behaviour, kept).
- Back/Forward and direct URL loads all work. Every page is server-rendered and works with JavaScript off. Controls that need JavaScript (Inspect, theme toggle, Menu button, filters, copy buttons, terminal buttons) are hidden until JavaScript runs: the inline head script adds `class="js"` to `<html>` before first paint, so there is no layout shift.
- The skip link is the first focusable element on every page.

### Structure
- `<html lang="en">`. One `h1` per page, with no skipped heading levels. Landmarks: `header`, `nav` (labeled when more than one), `main`, `footer`; sheets as labeled `aside`.
- Each page has a unique title: "Boaz King: Designs, builds and secures digital products" (home), "*Project name*: case study · Boaz King", "Accessibility statement · Boaz King".
- Native elements first (`button`, `a`, `details`, `dialog`). ARIA is added only where native semantics don't exist (the group labels, the live regions).
- Links describe their destination. There is no "read more"; write-up links use the write-up title.

### Color is never the only signal
- Tags have an icon and a word. Pressed toggles have a filled square and `aria-pressed`. Security items carry a shield icon plus the word "Security". Header status shows a check/cross icon plus "Present"/"Missing". Diagram line meaning is solid versus dashed plus a legend. Links are underlined. Code-layer outlines are dashed versus solid in the UI layer.

### Media
- Informative images have alt text that describes what they show. Decorative images use `alt=""`. Placeholder frames carry their visible "Placeholder" text.
- Video, if any, has captions, never autoplays with sound, and has visible controls.

### Forms (the contact form; full spec under Section themes: The handshake)
- Visible `<label>` above each field. Errors appear below the field in text with an icon, are tied by `aria-describedby`, and say how to fix it ("Enter an email address like name@example.com"). The form is checked on submit, not on each keypress. No CAPTCHA puzzles. Inputs are 44px tall with a border-strong edge, radius sm and a 16px font (prevents iOS zoom).

### Named Rules
**The List Twin Rule.** Anything drawn (film annotations, diagrams, the request flow) has a readable list twin a keyboard or screen reader user can reach. A picture with no list version doesn't ship.

**The No Overlay Plugin Rule.** No accessibility overlay or widget is installed. The site is built accessible.

## Do's and Don'ts

### Do:
- **Do** use only the role tokens in this file, and for accents only the scoped `--accent` of the current section theme. Any new color is computed against every surface and added to a contrast table before use.
- **Do** keep running text in columns 1–8 at lg+, and keep the margin free for the film.
- **Do** generate every Inspect value from the live page and source. A plate that doesn't match the page is a bug.
- **Do** mark every placeholder visibly ("Placeholder: …"), with content in `content/site.ts`.
- **Do** give every drawn thing a text twin (List Twin Rule).
- **Do** theme the browser surfaces: `::selection` (design-tint at 35% with text color), caret, `accent-color`, scrollbar colors (`scrollbar-color: border-strong bg`), underline offset.

### Don't:
- **Don't** use the neon-green "hacker" look: green-on-black, matrix rain, glitch text.
- **Don't** use purple or violet anywhere, including gradients, tints or hover states.
- **Don't** add glow: no colored halos, `box-shadow` without offset, glowing borders or neon text shadows.
- **Don't** use mesh gradients, gradient text or any decorative gradient.
- **Don't** use stock photos. Use real screenshots or a hatched placeholder frame.
- **Don't** add shader, WebGL or canvas-noise effects. Animated backgrounds are allowed (the geo layer, section motifs such as Security's) under the motif rules: decorative, low contrast, still under reduced motion, pausable past 5 seconds.
- **Don't** use mono outside Inspect, the legend, the terminal and code panels.
- **Don't** use emoji, in content or as icons.
- **Don't** convey meaning with color alone.
- **Don't** use fully rounded buttons, pills or circular icon buttons.
- **Don't** build grids of same-size icon + heading + text cards, nest cards, or put side stripes (a colored bar down one edge) on any box.
- **Don't** fade sections up on scroll, add parallax or scroll-jack. The authored motion is the page transitions, map travel and the draw-in.
- **Don't** number sections. The exceptions are How I work (research → design → build → secure → test) and project numbers (the order Previous / Next walks), where the number carries information.
- **Don't** use logo walls in the Toolbox. Tools are grouped text lists.
- **Don't** let the brand show through Linear's or Vercel's clothes: no lavender accent, black pill CTAs, Geist, mesh hero or near-black `#010102` ground.
