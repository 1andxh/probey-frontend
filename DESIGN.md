---
name: Probey
description: Uptime monitoring that keeps every check on record, shown as a departure board.
colors:
  ground: "#fafafa"
  surface: "#ffffff"
  surface-sunk: "#fcfcfc"
  ink: "#0a0a0a"
  muted: "#5f5f5f"
  faint: "#737373"
  rule: "#e6e6e6"
  rule-strong: "#d4d4d4"
  signal: "#f2600c"
  signal-text: "#c2410c"
  signal-tint: "#fff1e8"
  up: "#157f3c"
  down: "#c81e1e"
  down-band: "#fdf0ef"
typography:
  display:
    fontFamily: "Geist, 'Geist Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.4vw, 56px)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  heading:
    fontFamily: "Geist, 'Geist Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(28px, 3vw, 40px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Geist, 'Geist Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Geist, 'Geist Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  data:
    fontFamily: "'Geist Mono', 'Geist Mono Fallback', ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  pill: "99px"
  sm: "6px"
  md: "8px"
  lg: "10px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "#2b2b2b"
  button-line:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  board:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
  tag-yours:
    backgroundColor: "{colors.signal-tint}"
    textColor: "#a33f06"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
---

# Design System: Probey

## Overview

**North star: the departure board.** Checks run like trains. Each has a time, a site and an outcome, and Probey's pages are the timetable that records them. The product's promise is "every check, on record", so the record itself is the interface: rows with exact times, statuses and response times, newest at the top.

It sits in the Vercel and Cloudflare register: near-white ground, black type, hairline rules, Geist for words and Geist Mono for data, and nearly no colour. What keeps it from being a generic developer-tool template is the board. The home page's first screen is a working timetable rather than a hero, a screenshot and feature cards, and its top row is the quick check itself.

Audience: developers, indie and in small teams, who read status codes and milliseconds without explanation (see `PRODUCT.md`). The tone is calm and exact.

## Colors

- **Ground and surface.** `ground` (#fafafa) is the page; `surface` (#ffffff) is anything on it: boards, cards, inputs. `surface-sunk` (#fcfcfc) marks a strip inside a board (the quick check row, an open monitor, the board's footer).
- **Ink and greys.** `ink` for text and solid buttons. `muted` for secondary text. `faint` is the lightest grey allowed for text (4.7:1 on white); anything lighter fails WCAG AA.
- **Rules.** `rule` divides rows; `rule-strong` outlines boards, inputs and line buttons.
- **Signal.** `signal` (#f2600c) is the only accent, and it means "now" or "yours": the clock dot, the caret, the focus ring, the logo's tall bar. It is too light for text, so orange text uses `signal-text` (#c2410c, 5.2:1). Your own checks get `signal-tint` rows and the "Your check" tag.
- **Up and down.** `up` (#157f3c) and `down` (#c81e1e) are reserved for check results and never decorate. A failed check paints its whole row `down-band`, so failure is a shape on the board, not only a colour. Status always carries a word as well ("Up", "Down").

## Typography

- **Geist** for all words; **Geist Mono** for times, addresses, status codes and milliseconds, always with tabular numerals. Mono marks measured data only, never decoration.
- Both are self-hosted variable fonts in `src/assets/fonts`, with size-matched fallback faces (`Geist Fallback`, `Geist Mono Fallback`) so text barely moves when they arrive.
- Headings are weight 600 with tight tracking (-0.035em) and balanced wrapping. Column headings and labels are 13px weight 500 in `muted`.
- Times are 24-hour everywhere, from one formatter (`formatTime` in `src/lib/format.js`).

## Layout

- Content sits in a 1200px column with 32px side padding (16px at 700px and below).
- The home page's first screen is the intro over the board, and the board ends within a 1440×900 screen.
- Boards are tables with fixed row heights (48px on the home board, 40px in history tables), so arriving data never moves anything.
- At 700px and below, table rows become two-line cards (when and where, then how it went), and dashboard rows stack name, strip and figures.
- Nothing may shift as a page loads. Reserve space for errors, hints and anything that arrives later; rows waiting for data hold their places hidden.

## Elevation & Depth

One elevation: boards and the sign-in card get `0 1px 2px #0000000a, 0 12px 32px -16px #00000026`. Everything else is flat and separated by rules. The toast is the only floating element.

## Shapes

Radii: 6px for buttons and inputs, 8px for tables inside panels, 10px for boards and cards, full pills for tags and roles. Status dots are 7–8px circles. Check strips are thin bars with 1.5–2px corners; failures stand taller than passes, so they read without colour.

## Components

- **Board** (`.pb-board`, `.nd-sheet`): a white, outlined, raised panel with a head bar (title on the left, clock or "Updated" time and actions on the right), column headings, rows, and an optional footer note.
- **Check row**: time, site, interval, status (dot, word, code), response and note. Failed rows take `down-band` and red note text.
- **Buttons**: `is-solid` (ink) for the one main action per area; `is-line` (outlined) for secondary actions; `is-plain` for header links. All press to 0.97 scale; hover effects only on devices with a precise pointer.
- **Inputs**: 44px tall, `rule-strong` outline, and on focus an ink border with a translucent signal ring. Address fields use Geist Mono.
- **Check strips** (`Checks`): the last 50 checks as blocks in rows and as bars in an open monitor, with a mono tooltip.
- **Logo**: a black tile with four bars, the tallest in signal orange. The same drawing is the tab icon (`public/favicon.svg`).

Motion: ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, under 300ms for interface feedback. The one authored moment is the home board taking a new check: the rows slide down one place (420ms) as the new row fades in. Reduced motion turns this off, and sample checks stop arriving.

## Do's and Don'ts

- **Do** show the record: real times, codes and milliseconds instead of summaries and green dots.
- **Do** label sample data as sample data. Probey has no customers, testimonials or benchmarks to show; never invent them.
- **Do** keep `up` and `down` for check results only.
- **Don't** use the light `signal` orange for text; use `signal-text`.
- **Don't** add hero-plus-feature-card sections, gradients, glass or extra accent colours.
- **Don't** imply alerts, status pages or pricing; Probey has none.
- **Don't** let anything move as data arrives.
