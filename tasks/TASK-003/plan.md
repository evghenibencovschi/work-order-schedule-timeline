# Plan — TASK-003: Timeline Infinite Scroll

## Goal

Remove the hard "fence" at the end of the date range. When scrolling to the edge the timeline
automatically expands: new columns are added left or right without a scroll position jump
and without shifting already displayed bars.

---

## Files to Modify

| File | What changes |
|------|-------------|
| `src/app/services/timeline.service.ts` | +2 public methods: `prependColumns`, `appendColumns` |
| `src/app/pages/schedule-page/schedule-page.component.ts` | Inject `ChangeDetectorRef`, add `onScroll()`, `expanding` guard |
| `src/app/pages/schedule-page/schedule-page.component.html` | `(scroll)="onScroll()"` on `.schedule-scroll` |

No new files. Models, bars, header — unchanged.

---

## Key Architecture Decisions

1. **Expansion via new service methods** — `prependColumns` and `appendColumns` return
   a new `TimelineGeometry` object without mutating the current one. Angular detects the reference change
   and triggers `ngOnChanges` on all bar components → bars automatically recalculate positions.

2. **Synchronous scrollLeft compensation on prepend** — after `this.geometry = newGeo`
   call `ChangeDetectorRef.detectChanges()` (synchronous render), then immediately
   `el.scrollLeft += addedWidth`. Browser doesn't have time to render the intermediate state.

3. **Guard flag `expanding`** — prevents re-entrant `onScroll` calls during
   synchronous expansion.

4. **Expansion increments = initial scale range:**
   - day → 14 days
   - week → 8 weeks
   - month → 6 months

---

## Expected Result

User can scroll the timeline in any direction without restrictions.
Bars stay at their dates. Today button continues to work.
