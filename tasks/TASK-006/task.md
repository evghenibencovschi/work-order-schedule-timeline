# TASK-006 — UI Polish: Logo, Header, Scroll, Dropdowns, Datepicker, Layout

| Field | Value |
|---|---|
| **Key** | TASK-006 |
| **Type** | UI/Styling |
| **Date** | 2026-06-10 |
| **Affected layers** | `[src/app/components]` `[src/app/pages]` `[src/styles]` `[src/assets]` |

---

## Goal

A series of targeted UI fixes: add logo, eliminate visual artifacts (border under header, grey inputs), improve date readability in timeline header, lock horizontal scroll, clean up the status dropdown, adapt layout to Desktop HD (1440px) with centered frame and 102px internal padding.

---

## Context

The app is a work order scheduler (Gantt-like view). TASK-005 closed the main UI improvements (ghost bar, ng-select for Timescale, shadows, dividers). TASK-006 is the next batch of targeted fixes from a visual review.

The logo will be provided by the user and placed in `tasks/TASK-006/attachments/`.

---

## Scope

### 1. Logo
- Copy logo file from `tasks/TASK-006/attachments/` to `src/assets/`
- Add logo to the page header

### 2. Remove border under page header
- Find and remove `border-bottom` (or equivalent) from the page header component/element

### 3. Date format in header — `timescale: day` mode
- Replace current column format with `MMM D (ddd)` → example: `Jun 10 (Wed)`

### 4. Date format in header — `timescale: week` mode
- Replace current format (start of week only) with a range: `Jun 9 - Jun 15`
  (start of week — end of week separated by a dash)

### 5. Horizontal scroll doesn't affect Work Center section
- Work Center section is already visually fixed, but receives horizontal scroll events
- Fix: scroll should only apply to the timeline zone, Work Center stays static

### 6. Status dropdown in order panel — unification
- Bring to the same appearance as the Timescale dropdown (ng-select or custom dropdown from TASK-005)
- Selected status is shown inside the input as a badge (same style as badge on work order bar)

### 7. ngb-datepicker inputs — remove grey background
- Date inputs appear grey unlike other form fields
- Bring style in line with other form inputs (background, border, shadow)

### 8. Layout — Desktop HD (1440px), centering and internal padding
- App container should have 1440px width and center on the user's screen (`margin: 0 auto`)
- Inside the frame all content (header, titles, Gantt chart) starts with 102px padding from left and right frame edges
- If screen wider than 1440px — frame centered, side areas empty or with background
- If screen narrower than 1440px — behavior at analyst's discretion (open question)

---

## Out of Scope

- Business logic changes (drag-and-drop, date calculations, filtering)
- Responsive layout for screens narrower than 1440px (not explicitly required)
- E2E tests

---

## Fixed Decisions

| Decision | Reason |
|---|---|
| Layout 1440px + margin auto | Design created in Sketch Desktop HD frame 1440px; frame centered on screen |
| Internal content padding 102px | All elements (header, titles, gantt) start 102px from frame edge |
| Status badge inside dropdown input | Visual consistency with badges on work order bars |
| Logo in `src/assets/` | Standard location for static assets in Angular project |

---

## Acceptance Criteria

- [ ] Logo displayed in page header
- [ ] No visual border under page header
- [ ] In `day` mode: header columns show format `Jun 10 (Wed)`
- [ ] In `week` mode: header columns show range `Jun 9 - Jun 15`
- [ ] Timeline horizontal scroll doesn't move Work Center section
- [ ] Status dropdown styled like Timescale; selected status — badge inside input
- [ ] Datepicker inputs visually identical to other form inputs (no grey background)
- [ ] 1440px container centered on screen; content starts with 102px padding
- [ ] `npm test` passes without regressions

---

## Open Questions / Risks

- Layout behavior on screens narrower than 1440px — analyst to clarify (overflow-x: hidden vs scroll vs unchanged?)
- End-of-week format in `week` mode: handle month crossover (`Jun 30 - Jul 6`)?
- Logo will be provided by user — wait for file before implementing item 1
- Conflict between 102px padding and current Work Center panel width — analyst will check in code

---

## Attachments

- `attachments/` — logo will be added by user before development starts
