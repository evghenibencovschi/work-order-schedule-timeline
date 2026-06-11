# Plan — TASK-005: UI Improvements per PNG References

## Goal

Implement 7 UI improvements per PNG references in `attachments/`. Sketch MCP deferred — working only on items 5.1–5.7 from the brief.

---

## Key Findings from Code Analysis

| Finding | Conclusion |
|---|---|
| `@ng-select/ng-select` v12.0.7 already installed | No install needed |
| `work-order-panel` already uses `ng-select` for Status and Work Center | Panel doesn't need changes |
| `timescale-selector` uses `NgbDropdown` | **Migration to ng-select needed** |
| `work-order-bar` dot menu (Edit/Delete) — `NgbDropdown` | Context menu, not data-select → keep as is |
| `.schedule-row { border-bottom: 1px solid $color-border }` | Remove for item 5.5 |
| `.header-col { border-right: 1px solid $color-border }` | Remove for item 5.3 |
| No vertical dividers in `.timeline-row-area` | Add for item 5.6 |
| Ghost bar not implemented | Implement from scratch for item 5.4 |
| `.schedule-scroll { flex: 1; overflow-y: auto }` | Change to flex-column for item 5.7 |

---

## Files to Create / Modify

### Modified

| File | Changes |
|---|---|
| `src/app/components/timescale-selector/timescale-selector.component.ts` | Replace NgbDropdown with ng-select + FormsModule |
| `src/app/components/timescale-selector/timescale-selector.component.html` | New template with ng-select |
| `src/app/components/timescale-selector/timescale-selector.component.scss` | Styles for ng-select + shadows |
| `src/app/components/work-order-panel/work-order-panel.component.scss` | Shadows on buttons and inputs |
| `src/app/components/timeline-header/timeline-header.component.scss` | Remove border-right from .header-col |
| `src/app/pages/schedule-page/schedule-page.component.ts` | colWidthPx(); ghost bar state + handlers |
| `src/app/pages/schedule-page/schedule-page.component.html` | col-dividers, ghost bar, filler |
| `src/app/pages/schedule-page/schedule-page.component.scss` | Remove border-bottom; col-dividers; ghost bar; filler |
| `src/styles.scss` | Shadow on ng-select container globally |

### Created

No new files.

---

## Architecture Decisions

### Item 5.1 — ng-select in TimescaleSelectorComponent

Current `NgbDropdown` with custom toggle (`div.timescale-toggle`) → replace with:
```html
<div class="timescale-control">
  <span class="ts-label">Timescale</span>
  <ng-select [items]="options" bindLabel="label" bindValue="value"
             [(ngModel)]="value" (ngModelChange)="select($event)"
             [clearable]="false" [searchable]="false">
  </ng-select>
</div>
<button class="today-btn" (click)="today.emit()">Today</button>
```
Add `FormsModule` to imports. Remove `NgbDropdown*` imports.

### Item 5.2 — Shadows

Unified approach: `box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10)` on:
- `.btn-primary`, `.btn-secondary` (panel SCSS)
- `.today-btn` (timescale SCSS)
- `.form-input` (panel SCSS, default state — not only focus)
- `.ng-select-container` (styles.scss globally)

### Item 5.3 — `.header-col`

In `timeline-header.component.scss`: remove line `border-right: 1px solid $color-border`.
Vertical centering (`display: flex; align-items: center`) — already present.

### Item 5.4 — Ghost bar

Add to `SchedulePageComponent`:
```typescript
hoveredCenterId: string | null = null;
ghostBar: { left: number; width: number } | null = null;

colWidthPx(col: TimelineColumn): number { /* day/week/month */ }
findColumnAt(offsetX: number): TimelineColumn | null { /* linear scan */ }
onRowMouseMove(event: MouseEvent, centerId: string): void { /* skip .bar */ }
onRowMouseLeave(): void { /* clear state */ }
```
In template — `<div class="ghost-bar">` inside `.timeline-row-area`, with `*ngIf` by `hoveredCenterId`.
In SCSS — semi-transparent blue rectangle, `pointer-events: none`, with `.ghost-label` inside.

### Item 5.5 — Horizontal dividers

In `schedule-page.component.scss`: remove `border-bottom: 1px solid $color-border` from `.schedule-row`.

### Items 5.6 + 5.7 — Vertical dividers + full height

Combined via single structural change:

1. `.schedule-scroll` → add `display: flex; flex-direction: column`
2. Wrap existing rows in `.schedule-content` (optional) or use filler-row directly
3. After `*ngFor` rows add:
```html
<div class="schedule-filler">
  <div class="sticky-left filler-left"></div>
  <div class="timeline-filler-area" [style.width.px]="geometry.totalWidth">
    <ng-container *ngFor="let col of geometry.columns">
      <div class="col-divider" [style.width.px]="colWidthPx(col)"></div>
    </ng-container>
  </div>
</div>
```
4. Inside `.timeline-row-area` of each row — same `col-divider` divs
5. `.schedule-filler { flex: 1; display: flex; min-width: max-content }`

This creates one expanding area below rows, filling remaining viewport height.

---

## Implementation Order

```
Module 1 → Module 2 → Module 3 → Module 4 → Module 5 → Module 6
(ng-select)  (shadows)  (header)   (no-hline)  (vcols+height) (ghost)
```

Modules 3–4 are independent, can run in parallel.
Modules 5 and 6 depend on changes in schedule-page.

---

## Risks

| Risk | Probability | Mitigation |
|---|---|---|
| ng-select styles conflict with ngb-select theme | Medium | Use `::ng-deep` or `encapsulation: None` only in timescale.scss |
| Ghost bar shows on click on bar | Low | Check `target.closest('.bar')` in mousemove |
| Filler + overflow-y: auto → min-height: 100% doesn't work | Medium | Use `flex: 1` on filler instead of min-height |
| Vertical dividers don't align with header on scroll | Low | Both use the same `geometry.columns` and `colWidthPx` |
