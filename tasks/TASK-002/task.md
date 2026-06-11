# TASK-002 — Pixel-Perfect UI: Full Compliance with Sketch Design

| Field | Value |
|---|---|
| **Key** | TASK-002 |
| **Type** | Design Polish / UI Fix |
| **Date** | 2026-06-08 |
| **Affected layers** | `[src/app/components]` `[src/app/pages]` `[src/styles]` |

---

## Goal

Bring the application to full pixel-perfect compliance with the Naologic Sketch design.
The current implementation is functionally working but visually does not match the mockup:
incorrect typography, colors, spacing, layout, component display.

## Context

TASK-001 implemented Work Order Schedule Timeline functionality.
Now the UI needs to be brought into exact compliance with the design.
Full assignment from Naologic — in `tasks/TASK-002/attachments/FE-technical-test.md`.

- Sketch file: 
- Font Circular Std — `font-family: "Circular-Std"`, CDN: https://naologic-com-assets.naologic.com/fonts/circular-std/circular-std.css
- Design is evaluated at 40% of total score (pixel-perfect 25% + responsive 10% + polish 5%)
- Analyst should open Sketch and extract exact values (colors, sizes, spacing)

## Attachments

- `attachments/FE-technical-test.md` — full assignment from Naologic

---

## Scope

### Layout and structure
- Create correct layout: header with logo area, side panel, main area
- Align page structure to mockup (container spacing, panel widths)

### Typography
- Connect and apply Circular Std font correctly (all weights)
- Sizes, line-height, letter-spacing for all text elements per mockup

### Colors and status badges
- Exact hex colors for all statuses (Open, In Progress, Complete, Blocked)
- Background, border, text colors — strictly per Sketch
- Bar colors match status

### Spacing and sizes
- Padding/margin of all components per mockup
- Work center row height, left panel width, date scale height
- Badge, bar, button sizes

### Components
- Correct ng-select rendering (style, icons, dropdown)
- Fix ngb-datepicker display (style, positioning)
- Buttons (Today, Create, Save, Cancel) — exactly per mockup

---

## Out of Scope

- Changing functional logic (CRUD, validation, overlap)
- New features beyond what was implemented in TASK-001
- E2E tests

---

## Fixed Decisions

| Decision | Reason |
|---|---|
| SCSS only — no inline styles | Already decided in TASK-001 |
| CSS variables / SCSS tokens for colors and sizes | So changes apply globally |
| Circular Std via CDN already connected | Need to verify application in components |

---

## Acceptance Criteria

- [ ] Open application alongside Sketch — visually indistinguishable
- [ ] Circular Std font applied everywhere (headings, labels, buttons, bars)
- [ ] Header contains logo area as in mockup
- [ ] Status colors of bars and badges exactly match Sketch
- [ ] Spacing of left panel, date scale, and rows match mockup
- [ ] ng-select dropdown looks like in design
- [ ] ngb-datepicker renders correctly (no offsets, correct style)
- [ ] Buttons have correct size, shape, color, typography

---

## Open Questions / Risks

- Sketch file available via public link — analyst should extract exact values (colors, sizes, fonts) via Sketch Inspect or screenshots
- Possible conflicts between custom ng-select/ngb-datepicker styles and default library themes — need to resolve via `::ng-deep` or ViewEncapsulation.None
- Circular Std CDN — verify availability and all required weights (Regular, Medium, Bold)
