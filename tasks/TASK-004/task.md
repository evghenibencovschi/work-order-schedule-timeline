# TASK-004 — Work Order Bars Rendering Virtualization

| Field | Value |
|---|---|
| **Key** | TASK-004 |
| **Type** | Performance / Optimization |
| **Date** | 2026-06-10 |
| **Affected layers** | `[src/app/components]` `[src/app/services]` `[src/app/models]` |

---

## Goal

Optimize Work Order Bars rendering on the timeline so that with a large number of
orders (10k+) the UI remains smooth. Instead of rendering all bars — render
only those that fall within the current visible date range plus a buffer on each side.

## Context

The current implementation renders all bars via `*ngFor` across the entire orders array.
With 10k+ elements this gives:
- Heavy initial render (thousands of DOM nodes)
- Lag during scroll (layout/paint on every frame)
- Memory leaks during extended use

Horizontal dimension virtualization is needed: window of visible dates + buffer.

---

## Scope

### Filtering Algorithm

- Calculate the current **visible date range** (leftDate … rightDate) based on scroll position and container width
- Add a **buffer** on each side = 2× width of the visible range
  - Total render window = `[leftDate - 2×range, rightDate + 2×range]`
- From the entire orders array keep only those where:
  `bar.startDate <= windowEnd && bar.endDate >= windowStart`
- Filtering algorithm — **O(log n)** or better (interval tree / binary search on sorted array), not linear scan

### Reactivity

- On scroll, recalculate visible window (debounce/throttle, not on every pixel)
- On timescale change — recalculate immediately
- On order add/delete — incrementally update the structure (don't rebuild from scratch)

### DOM

- Bars outside the window — not in DOM (not `display:none`, but completely absent)
- Bars inside the window positioned the same way as now (absolutely by dates)
- Transition between windows must be invisible to user (no flickering when adding to buffer)

### Compatibility with TASK-003

- Virtualization must work correctly with dynamic range expansion (TASK-003)
- When adding new columns left/right — render window is recalculated

---

## Out of Scope

- Vertical dimension virtualization (work center rows) — separate task
- Server pagination / API
- Changing bar UI/design

---

## Fixed Decisions

| Decision | Reason |
|---|---|
| Buffer = 2× visible range on each side | Requirement from assignment |
| Filtering by dates, not pixels | Independence from scale/zoom |
| Algorithm better than O(n) | Requirement from assignment (optimality) |

---

## Acceptance Criteria

- [ ] With 10,000 orders (hardcoded in test data) timeline opens and scrolls without lag
- [ ] In DOM at any moment no more than ~(visible + 4× buffer) bars, rest absent
- [ ] Bars appear and disappear correctly during scroll without flickering
- [ ] Scale change (Day/Week/Month) immediately recalculates render window
- [ ] Order creation/deletion updates structure incrementally, doesn't trigger full recalculation
- [ ] "Today" button works correctly (scroll → window recalculation)

---

## Open Questions / Risks

- How are bars currently positioned — CSS `left`/`width` in pixels or via grid columns?
  This determines whether Angular CDK Virtual Scroll can be used or custom implementation is needed.
- Suitable data structure: interval tree (Segment Tree / Interval Tree) vs
  sorted array with binary search — analyst decides based on implementation complexity and real n.
- Is `trackBy` needed for `*ngFor` of bars (most likely yes — analyst will clarify current state).
- Dependency on TASK-003: if both tasks are implemented in parallel — interface coordination needed.
