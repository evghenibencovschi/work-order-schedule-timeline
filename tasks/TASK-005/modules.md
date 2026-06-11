# Micro-modules TASK-005: UI Improvements per PNG References

**Total modules:** 6
**Total estimate:** 5h 15m

---

### Module 1: TimescaleSelector → ng-select [1h] `[src/app/components]`

**Goal:** Timescale scale-selection dropdown migrated to `ng-select`. NgbDropdown removed from component.

**Files to modify:**
- `src/app/components/timescale-selector/timescale-selector.component.ts` — replace NgbDropdown imports with FormsModule + NgSelectModule; `select()` logic stays
- `src/app/components/timescale-selector/timescale-selector.component.html` — remove ngbDropdown template; add `<span class="ts-label">Timescale</span>` + `<ng-select [(ngModel)]="value" (ngModelChange)="select($event)" [items]="options" bindLabel="label" bindValue="value" [clearable]="false" [searchable]="false">`
- `src/app/components/timescale-selector/timescale-selector.component.scss` — remove `.timescale-menu`, `.timescale-toggle`, `.ts-arrow`, `.ts-value` styles; add `.timescale-control` (display: flex, border, border-radius), `.ts-label` (grey text on left), overrides for `.ng-select` inside control

**Implementation steps:**
1. In `.ts`: remove `NgbDropdown, NgbDropdownItem, NgbDropdownMenu, NgbDropdownToggle` from imports; add `FormsModule, NgSelectModule`; remove `get currentLabel()`
2. In `.html`: replace entire `<div ngbDropdown>` block with `<div class="timescale-control">` with span+ng-select; keep Today button
3. In `.scss`: rewrite styles for new structure

**Verification:**
1. `npm start`, open http://localhost:4200
2. Click Timescale — ng-select dropdown opens with Day / Week / Month
3. Select Month — timeline rebuilds, control shows "Month"
4. `npm test` — tests don't fail

**Dependencies:** none

---

### Module 2: Shadows on buttons, inputs, dropdowns [30m] `[src/styles]` `[src/app/components]`

**Goal:** All buttons, input fields and ng-select controls have a light box-shadow as in PNG.

**Files to modify:**
- `src/app/components/work-order-panel/work-order-panel.component.scss` — add `box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10)` to `.btn-primary`, `.btn-secondary`, `.form-input` (default state, not only focus)
- `src/app/components/timescale-selector/timescale-selector.component.scss` — add `box-shadow` to `.today-btn` and `.timescale-control`
- `src/styles.scss` — in `.ng-select .ng-select-container` section add `box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10) !important`

**Implementation steps:**
1. In `work-order-panel.component.scss`: add shadow to `.btn-primary`, `.btn-secondary`, `.form-input`
2. In `timescale-selector.component.scss`: add shadow to `.today-btn` and `.timescale-control`
3. In `styles.scss`: add shadow to `.ng-select .ng-select-container`

**Verification:**
1. Open http://localhost:4200
2. Open create panel — "Work Order Name" input, Create/Cancel buttons have visible shadow
3. Top left — Timescale dropdown and Today button have shadow
4. Shadow visually matches PNG reference

**Dependencies:** Module 1 (timescale-selector must use ng-select)

---

### Module 3: Remove border-right from .header-col [15m] `[src/app/components]`

**Goal:** Timeline column headers have no right border; content centered vertically (already present).

**Files to modify:**
- `src/app/components/timeline-header/timeline-header.component.scss` — remove line `border-right: 1px solid $color-border` from `.header-col`

**Implementation steps:**
1. In `.header-col`: remove `border-right: 1px solid $color-border`
2. Ensure `display: flex; align-items: center` remains (vertical centering)

**Verification:**
1. Open http://localhost:4200
2. Timeline header has no vertical lines between months/weeks
3. Column text vertically centered

**Dependencies:** none

---

### Module 4: Remove horizontal dividers between rows [15m] `[src/app/pages]`

**Goal:** No horizontal lines between work center rows in the work-order-bars zone.

**Files to modify:**
- `src/app/pages/schedule-page/schedule-page.component.scss` — remove `border-bottom: 1px solid $color-border` from `.schedule-row`

**Implementation steps:**
1. In `.schedule-row`: remove line `border-bottom: 1px solid $color-border`

**Verification:**
1. Open http://localhost:4200
2. Between rows Genesis Hardware, Konsulting Inc etc. no horizontal dividers
3. Border between header-row and first data row remains (it's on `.schedule-header-row`)

**Dependencies:** none

---

### Module 5: Vertical dividers + full page height [1h 30m] `[src/app/pages]`

**Goal:** Vertical lines visible by columns in the work-order-bars zone; empty space below rows fills full page with same lines.

**Files to modify:**
- `src/app/pages/schedule-page/schedule-page.component.ts` — add method `colWidthPx(col: TimelineColumn): number` (same logic as in `TimelineHeaderComponent.colWidthPx`)
- `src/app/pages/schedule-page/schedule-page.component.html`:
  1. Inside `.timeline-row-area` of each row add `<ng-container *ngFor="let col of geometry.columns"><div class="col-divider" [style.width.px]="colWidthPx(col)"></div></ng-container>`
  2. After `</ng-container>` (row *ngFor) add filler:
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
- `src/app/pages/schedule-page/schedule-page.component.scss`:
  - `.schedule-scroll` → add `display: flex; flex-direction: column`
  - `.timeline-row-area` → add `display: flex; align-items: stretch` (for col-dividers)
  - New classes:
    ```scss
    .col-divider {
      flex-shrink: 0;
      height: 100%;
      border-right: 1px solid $color-border;
    }
    .schedule-filler {
      flex: 1;
      display: flex;
      min-width: max-content;
      min-height: 60px; // visible even when few rows
    }
    .filler-left {
      // same as .sticky-left but no content
    }
    .timeline-filler-area {
      display: flex;
      flex-shrink: 0;
      position: relative;
    }
    ```

**Implementation steps:**
1. Add `colWidthPx()` to `.ts`; import `TimelineColumn` if not imported
2. In `.html`: add col-divider divs in `.timeline-row-area`; add `.schedule-filler` at end
3. In `.scss`: `display: flex; flex-direction: column` on `.schedule-scroll`; new classes

**Verification:**
1. Open http://localhost:4200
2. In each row vertical dividers visible, aligned with header columns
3. With few rows — empty area below also shows vertical dividers to viewport end
4. On horizontal scroll — dividers in rows and filler move in sync with header
5. `npm test` — no regressions

**Dependencies:** Module 4 (preferred but not blocking)

---

### Module 6: Ghost bar "Click to add dates" [1h 30m] `[src/app/pages]`

**Goal:** On hovering over empty work center row cell — show semi-transparent bar with "Click to add dates" text and cursor icon; on click — open create panel (already works).

**Files to modify:**
- `src/app/pages/schedule-page/schedule-page.component.ts`:
  ```typescript
  hoveredCenterId: string | null = null;
  ghostBar: { left: number; width: number } | null = null;

  onRowMouseMove(event: MouseEvent, centerId: string): void {
    if ((event.target as HTMLElement).closest('.bar')) {
      this.ghostBar = null;
      return;
    }
    const container = event.currentTarget as HTMLElement;
    const offsetX = event.clientX - container.getBoundingClientRect().left;
    const col = this.findColumnAt(offsetX);
    this.hoveredCenterId = centerId;
    if (col) {
      const colLeft = this.timelineService.daysDiff(this.geometry.timelineStart, col.start)
        * this.geometry.pxPerDay;
      this.ghostBar = { left: colLeft, width: this.colWidthPx(col) };
    }
  }

  onRowMouseLeave(): void {
    this.hoveredCenterId = null;
    this.ghostBar = null;
  }

  private findColumnAt(offsetX: number): TimelineColumn | null {
    let x = 0;
    for (const col of this.geometry.columns) {
      const w = this.colWidthPx(col);
      if (offsetX >= x && offsetX < x + w) return col;
      x += w;
    }
    return null;
  }
  ```
  (`colWidthPx` already added in Module 5)

- `src/app/pages/schedule-page/schedule-page.component.html`:
  Inside `.timeline-row-area` add after today-line:
  ```html
  <div *ngIf="hoveredCenterId === center.docId && ghostBar"
       class="ghost-bar"
       [style.left.px]="ghostBar!.left"
       [style.width.px]="ghostBar!.width">
    <span class="ghost-icon">☞</span>
    <span class="ghost-label">Click to add dates</span>
  </div>
  ```
  On `.timeline-row-area` add:
  ```html
  (mousemove)="onRowMouseMove($event, center.docId)"
  (mouseleave)="onRowMouseLeave()"
  ```

- `src/app/pages/schedule-page/schedule-page.component.scss`:
  ```scss
  .ghost-bar {
    position: absolute;
    top: $bar-top-offset;      // 5px
    height: $bar-height;       // 38px
    background: rgba($color-brand-blue, 0.10);
    border: 1.5px dashed rgba($color-brand-blue, 0.35);
    border-radius: $bar-border-radius;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    pointer-events: none;
    z-index: 1;
  }
  .ghost-icon {
    font-size: 16px;
    color: $color-brand-blue;
    opacity: 0.7;
  }
  .ghost-label {
    font-family: $font-base;
    font-size: 12px;
    color: $color-brand-blue;
    white-space: nowrap;
    opacity: 0.8;
  }
  ```
  Add `cursor: pointer` to `.timeline-row-area`.

**Implementation steps:**
1. In `.ts`: add state and methods; import `TimelineColumn` if not imported
2. In `.html`: add ghost-bar element and event handlers
3. In `.scss`: add ghost-bar styles and cursor: pointer on .timeline-row-area

**Verification:**
1. Open http://localhost:4200
2. Hover over empty work center row — semi-transparent blue bar "Click to add dates" appears
3. Bar occupies one column (current month/week/day under cursor)
4. When hovering over existing work-order bar — ghost bar doesn't show
5. Click on empty cell — create panel opens (already worked)
6. `npm test` — no regressions

**Dependencies:** Module 5 (colWidthPx already added)
