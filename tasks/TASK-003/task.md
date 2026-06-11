# TASK-003 — Timeline Infinite Scroll (Dynamic Date Range Expansion)

| Field | Value |
|---|---|
| **Key** | TASK-003 |
| **Type** | Feature / UX Enhancement |
| **Date** | 2026-06-10 |
| **Affected layers** | `[src/app/components]` `[src/app/services]` |

---

## Goal

Remove the restriction on the viewable date range in the timeline.
Currently when scrolling to the edge of the columns there is nowhere further to scroll — the grid ends.
When reaching the edge (left or right) the range should automatically expand
and the user should be able to continue scrolling without visible boundaries.

## Context

TASK-001 implemented a timeline with a fixed date range:
- Day view: ±2 weeks from today
- Week view: ±2 months from today
- Month view: ±6 months from today

This creates a hard "fence" — the user cannot view dates beyond the range.
Goal: make the range dynamic, expanding as the user scrolls.

---

## Scope

- Detect the user approaching the left or right edge of horizontal scroll
- When reaching (or approaching) the edge — add new date columns in the needed direction
- Same behavior for all three scales (Day / Week / Month)
- Work order bars must remain correctly positioned after expansion
- Scroll position must not "jump" when adding columns on the left

---

## Out of Scope

- Changing functional logic (CRUD, validation, overlap)
- Lazy-loading from server (data remains local)
- Changing timeline UI/design

---

## Acceptance Criteria

- [ ] In Day mode: can scroll several weeks/months forward and backward without hitting a "fence"
- [ ] In Week mode: can scroll several months forward and backward
- [ ] In Month mode: can scroll several years forward and backward
- [ ] Work order bars remain at correct positions after range expansion
- [ ] Scroll does not "jump" when adding columns on the left (position preserved)
- [ ] "Today" button still works — returns to current date

---

## Open Questions / Risks

- When exactly to trigger expansion: on reaching the edge (scroll = max) or in advance (threshold)?
- How many units to add at a time (e.g. +2 weeks for Day, +2 months for Week)?
- How are bars positioned currently — via CSS left/width or Grid columns?
  (affects approach to adding columns on left without shifting scroll position)
- Is an upper limit needed (e.g. max ±5 years) to protect against infinite DOM growth?
