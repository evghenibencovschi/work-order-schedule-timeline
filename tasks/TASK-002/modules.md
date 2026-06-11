# Micro-modules TASK-002: Pixel-Perfect UI

**Total modules:** 7
**Total estimate:** 8h 15m

> All values taken from Sketch JSON — exact, not assumptions.

---

### Module 1: Bootstrap + ngb-datepicker base [45m] `[src/styles]`

**Goal:** `ngb-datepicker` opens as a styled popup; `ngbDropdownMenu` renders correctly.

**Files to create/modify:**
- `package.json` — add `bootstrap ^5.3`
- `src/styles/_bootstrap-partial.scss` — create with minimal imports
- `src/styles.scss` — add bootstrap-partial import first

**Implementation steps:**
1. `npm install bootstrap --save`
2. Create `src/styles/_bootstrap-partial.scss`:
   ```scss
   @import 'node_modules/bootstrap/scss/functions';
   @import 'node_modules/bootstrap/scss/variables';
   @import 'node_modules/bootstrap/scss/mixins';
   @import 'node_modules/bootstrap/scss/reboot';
   @import 'node_modules/bootstrap/scss/dropdown';
   ```
3. In `styles.scss` add first: `@import 'styles/bootstrap-partial';`
4. `ng serve` — compiles without errors

**Verification:**
1. Open app, create panel → click Start Date
2. Expected: popup with calendar (not empty tag)
3. Click `···` on bar → "Edit / Delete" dropdown visible

**Dependencies:** none

---

### Module 2: Design Tokens (exact values from Sketch) [30m] `[src/styles]`

**Goal:** All variables updated to exact Sketch values; CSS variables synchronized.

**Files to create/modify:**
- `src/styles/_variables.scss` — full rewrite

**Implementation steps:**

Replace entire file with:
```scss
// ── Status Colors (exact from Sketch) ────────────────────────────────
$status-open-bar-bg:        rgba(101, 112, 255, 0.1); // #6570ff α=0.1
$status-open-bar-border:    #c3c7ff;
$status-open-badge-bg:      #e4fdff;
$status-open-badge-border:  #cefbff;
$status-open-badge-text:    #00b0bf;

$status-in-progress-bar-bg:     #edeeff;
$status-in-progress-bar-border: #dee0ff;
$status-in-progress-badge-bg:   #d6d8ff;
$status-in-progress-badge-text: #3e40db;

$status-complete-bar-bg:     #f8fff3;
$status-complete-bar-border: #d1fab3;
$status-complete-badge-bg:   #e1ffcc;
$status-complete-badge-text: #08a268;

$status-blocked-bar-bg:     #fffcf1;
$status-blocked-bar-border: #fff5cf;
$status-blocked-badge-bg:   #fceeb5;
$status-blocked-badge-text: #b13600;

// ── Layout (exact from Sketch) ───────────────────────────────────────
$navbar-height:       50px;     // top header with logo
$center-col-width:    382px;    // left panel (Work Center column)
$table-header-height: 33px;     // date row (y=204→237)
$row-height:          48px;     // data rows
$panel-width:         591px;    // create/edit slide-in panel

// ── Bar (exact from Sketch) ──────────────────────────────────────────
$bar-height:          38px;
$bar-top-offset:      5px;
$bar-border-radius:   8px;
$badge-height:        22px;
$badge-border-radius: 5px;

// ── Colors (exact from Sketch) ───────────────────────────────────────
$color-brand-primary:   #3e40db;   // NAO logo, primary accent
$color-brand-blue:      #5659ff;   // today line, active arrow
$color-dark:            #030929;   // dark text
$color-heading:         #2f3059;   // panel title, secondary heading
$color-secondary:       #687196;   // labels, placeholders
$color-border:          #e6ebf0;   // row separators, dividers
$color-bg-page:         #f7f9fc;   // timeline bg, page bg
$color-bg-white:        #ffffff;
$color-bg-hover:        #eef0ff;   // hovered row (full width)
$color-current-month-bg:  #d4d7ff;
$color-current-month-text: #3e40db;

$color-accent:  #5659ff;
$color-error:   #ef4444;

// ── Buttons (exact from Sketch) ──────────────────────────────────────
$btn-primary-bg:     #5659ff;
$btn-primary-text:   #ffffff;
$btn-radius:         7px;
$btn-height:         32px;
$btn-secondary-text: #2f3059;

// ── Form Field (exact from Sketch) ───────────────────────────────────
$field-input-bg:        #ffffff;
$field-input-border:    #d8dceb;
$field-input-radius:    5px;
$field-input-height:    38px;

// ── Typography ───────────────────────────────────────────────────────
$font-base: "Circular-Std", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

// ── Legacy CSS-vars mapping (keep for backwards compat with styles.scss) ─
$status-open-bg:            $status-open-bar-bg;
$status-open-border:        $status-open-bar-border;
$status-open-dot:           $status-open-badge-text;

$status-in-progress-bg:     $status-in-progress-bar-bg;
$status-in-progress-border: $status-in-progress-bar-border;
$status-in-progress-dot:    $status-in-progress-badge-text;

$status-complete-bg:        $status-complete-bar-bg;
$status-complete-border:    $status-complete-bar-border;
$status-complete-dot:       $status-complete-badge-text;

$status-blocked-bg:         $status-blocked-bar-bg;
$status-blocked-border:     $status-blocked-bar-border;
$status-blocked-dot:        $status-blocked-badge-text;
```

Update `styles.scss` — add new CSS variables to `:root`:
```scss
--color-brand: #{$color-brand-primary};
--color-today: #{$color-brand-blue};
--color-bg-page: #{$color-bg-page};
--color-bg-hover: #{$color-bg-hover};
--color-border: #{$color-border};
--color-dark: #{$color-dark};
--color-heading: #{$color-heading};
--color-secondary: #{$color-secondary};
--btn-primary-bg: #{$btn-primary-bg};
```

**Verification:**
1. `ng serve` without errors
2. Open DevTools → `:root` contains `--color-brand: #3e40db`
3. Row cells 48px height, left column 382px

**Dependencies:** Module 1

---

### Module 3: Layout — Header, Logo, Work Orders title + current period indicator [1h 15m] `[src/app/pages]`

**Goal:** Page shows: (1) navbar h=50px with NAOLOGIC logo; (2) "Work Orders" h2 (24px CircularStd-Medium #030929); (3) Timescale dropdown in correct position; (4) left panel 382px, rows 48px; (5) indicator line correct in all three modes, styled per Sketch.

**Files to create/modify:**
- `src/app/pages/schedule-page/schedule-page.component.html`
- `src/app/pages/schedule-page/schedule-page.component.scss`

**Implementation steps:**

1. Update HTML page structure:
```html
<div class="schedule-page">

  <!-- Navbar: h=50px, logo left -->
  <header class="schedule-navbar">
    <div class="navbar-logo">
      <!-- NAO LOGIC text-logo, fill=#3e40db -->
      <svg width="80" height="10" viewBox="0 0 80 10" fill="none">
        <!-- SVG logo — placeholder text until SVG obtained -->
      </svg>
      <span class="navbar-brand">NAOLOGIC</span>
    </div>
  </header>

  <!-- Page header: "Work Orders" title + Timescale -->
  <div class="schedule-page-header">
    <h1 class="page-title">Work Orders</h1>
    <div class="header-controls">
      <app-timescale-selector
        [value]="scale"
        (scaleChange)="onScaleChange($event)"
        (today)="scrollToToday()">
      </app-timescale-selector>
    </div>
  </div>

  <!-- Timeline scroll container -->
  <div class="schedule-scroll" #scrollContainer>
    <div class="schedule-header-row">
      <div class="center-col sticky-left header-cell">Work Center</div>
      <div class="timeline-header-area" [style.width.px]="geometry.totalWidth">
        <div class="today-line" [style.left.px]="todayLineLeft"></div>
        <app-timeline-header [geometry]="geometry" [scale]="scale"></app-timeline-header>
      </div>
    </div>

    <ng-container *ngIf="workOrders$ | async as orders">
      <div class="schedule-row"
           *ngFor="let center of workCenters">
        <div class="center-col sticky-left">{{ center.data.name }}</div>
        <div class="timeline-row-area"
             [style.width.px]="geometry.totalWidth"
             (click)="onTimelineClick($event, center.docId)">
          <div class="today-line" [style.left.px]="todayLineLeft"></div>
          <app-work-order-bar
            *ngFor="let order of ordersForCenter(orders, center.docId)"
            [order]="order"
            [geometry]="geometry"
            (edit)="onBarEdit($event)"
            (delete)="onBarDelete($event)">
          </app-work-order-bar>
        </div>
      </div>
    </ng-container>
  </div>

  <div class="panel-backdrop" *ngIf="panelOpen" (click)="closePanel()"></div>
  <app-work-order-panel
    *ngIf="panelOpen"
    [mode]="panelMode"
    [context]="panelContext"
    [editOrder]="editingOrder"
    (save)="onPanelSave($event)"
    (cancel)="closePanel()">
  </app-work-order-panel>

</div>
```

2. Update SCSS (key changes):
   - `.schedule-navbar`: `height: $navbar-height` (50px), `bg: #ffffff`, flex, logo left
   - `.schedule-page-header`: padding, flex, `h1` → CircularStd-Medium 24px `#030929`
   - `.schedule-scroll`: remove toolbar padding (title moved out)
   - `$center-col-width` → 382px
   - `$row-height` → 48px
   - `.schedule-header-row`: `height: $table-header-height` (33px)
   - `.center-col`: `padding-left: 31px`, font CircularStd-Regular 14px
   - `.header-cell`: **no uppercase**, CircularStd-Regular 14px `#687196`
   - Row separator: `1px solid $color-border` (`#e6ebf0`)
   - `.schedule-row:hover` → `bg: $color-bg-hover` (`#eef0ff`) full width
   - `.today-line`: `background: $color-brand-blue` (`#5659ff`), `width: 1px`, opacity 1
   - `.panel-backdrop`: `background: rgba(247, 249, 252, 0.5)` (not dark overlay)

3. Fix `todayLineLeft` getter in `schedule-page.component.ts` — snap to column start for week/month:

```ts
get todayLineLeft(): number {
  const today = new Date();

  if (this.scale === 'day') {
    // Day: exact today position
    const days = this.timelineService.daysDiff(this.geometry.timelineStart, today);
    return Math.max(0, Math.min(days * this.geometry.pxPerDay, this.geometry.totalWidth));
  }

  // Week / Month: snap to start of current column (not today within column)
  const currentCol = this.geometry.columns.find(col => col.isToday);
  if (!currentCol) return 0;
  const days = this.timelineService.daysDiff(this.geometry.timelineStart, currentCol.start);
  return Math.max(0, days * this.geometry.pxPerDay);
}
```

**Why this matters:**
- `month` view: today = June 9 → without fix line at June 9, should be at June 1
- `week` view: today = Wednesday → without fix line in middle of week, should be at Monday

**Dependencies:** Module 2

---

### Module 4: Work Order Bars — exact sizes and text badge [1h 30m] `[src/app/components/work-order-bar]`

**Goal:** Bars visually match Sketch: height=38px, text badge on right, correct colors for all statuses.

**Files to create/modify:**
- `src/app/components/work-order-bar/work-order-bar.component.html`
- `src/app/components/work-order-bar/work-order-bar.component.scss`

**Implementation steps:**

1. Update HTML — replace dot with text badge, badge to right of name:
```html
<div class="bar status-{{ order.data.status }}"
     [style.left.px]="pos.left"
     [style.width.px]="pos.width"
     [ngbTooltip]="tipTpl"
     placement="top auto"
     container="body">
  <span class="bar-name">{{ order.data.name }}</span>
  <span class="bar-badge">{{ statusLabel }}</span>
  <div ngbDropdown container="body" (click)="$event.stopPropagation()">
    <button ngbDropdownToggle class="bar-menu-btn" title="Options">
      <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    </button>
    <div ngbDropdownMenu>
      <button ngbDropdownItem (click)="edit.emit(order)">Edit</button>
      <button ngbDropdownItem (click)="delete.emit(order.docId)">Delete</button>
    </div>
  </div>
</div>

<ng-template #tipTpl>
  <div class="wo-tooltip">
    <span class="tip-name">{{ order.data.name }}</span>
    <span class="tip-status">{{ statusLabel }}</span>
    <span class="tip-dates">{{ dateRange }}</span>
  </div>
</ng-template>
```

2. Update SCSS:
```scss
:host { display: contents; }

.bar {
  position: absolute;
  top: $bar-top-offset;       // 5px
  height: $bar-height;         // 38px
  min-width: 4px;
  border-radius: $bar-border-radius; // 8px
  display: flex;
  align-items: center;
  padding: 0 8px;
  gap: 8px;
  cursor: pointer;
  overflow: hidden;
  border-width: 1px;
  border-style: solid;

  &.status-open {
    background: $status-open-bar-bg;
    border-color: $status-open-bar-border;
  }
  &.status-in-progress {
    background: $status-in-progress-bar-bg;
    border-color: $status-in-progress-bar-border;
  }
  &.status-complete {
    background: $status-complete-bar-bg;
    border-color: $status-complete-bar-border;
  }
  &.status-blocked {
    background: $status-blocked-bar-bg;
    border-color: $status-blocked-bar-border;
  }
}

.bar-name {
  flex: 1;
  font-family: $font-base;
  font-size: 14px;
  font-weight: 400; // CircularStd-Book
  color: $color-dark; // #030929
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-badge {
  flex-shrink: 0;
  height: $badge-height;        // 22px
  border-radius: $badge-border-radius; // 5px
  padding: 0 8px;
  display: flex;
  align-items: center;
  font-family: $font-base;
  font-size: 14px;
  font-weight: 400; // CircularStd-Book
  white-space: nowrap;

  .status-open & {
    background: $status-open-badge-bg;
    border: 1px solid $status-open-badge-border;
    color: $status-open-badge-text;
  }
  .status-in-progress & {
    background: $status-in-progress-badge-bg;
    color: $status-in-progress-badge-text;
  }
  .status-complete & {
    background: $status-complete-badge-bg;
    color: $status-complete-badge-text;
  }
  .status-blocked & {
    background: $status-blocked-badge-bg;
    color: $status-blocked-badge-text;
  }
}

.bar-menu-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 24px;
  height: 24px;
  padding: 0;
  background: #f1f3f8;
  border: none;
  border-radius: 5px;
  cursor: pointer;

  &::after { display: none; }
  &:hover { background: #e6ebf0; }
}

.dot {
  display: block;
  width: 1.5px;
  height: 1.5px;
  border-radius: 50%;
  background: #2f3059;
}
```

**Note:** Sketch shows CSS class `status-in-progress` with a hyphen (type `in-progress`), ensure TypeScript model and template are consistent.

**Verification:**
1. Open app — each bar has text badge on right (Open / In Progress / Complete / Blocked)
2. Bar height ≈ 38px (DevTools)
3. Bar top offset 5px from row top (row 48px, bar 38px — margin (48-38)/2 = 5px)
4. Status colors match table above
5. `···` button — grey square 24×24, 3 dots

**Dependencies:** Module 2

---

### Module 5: Timescale Selector redesign → dropdown [1h] `[src/app/components/timescale-selector]`

**Goal:** Timescale selector looks like "Timescale | Month ▼" — label + value dropdown, h=25px, as in Sketch.

**Files to create/modify:**
- `src/app/components/timescale-selector/timescale-selector.component.html`
- `src/app/components/timescale-selector/timescale-selector.component.scss`

**Implementation steps:**

1. Update HTML:
```html
<button class="today-btn" (click)="today.emit()">Today</button>

<div class="timescale-dropdown" ngbDropdown>
  <div ngbDropdownToggle class="timescale-toggle">
    <span class="ts-label">Timescale</span>
    <span class="ts-value">{{ currentLabel }}</span>
    <svg class="ts-arrow" width="8" height="5" viewBox="0 0 8 5">
      <path d="M0 0L4 5L8 0" fill="#5659ff"/>
    </svg>
  </div>
  <div ngbDropdownMenu class="timescale-menu">
    <button ngbDropdownItem
            *ngFor="let opt of options"
            [class.active]="opt.value === value"
            (click)="select(opt.value)">
      {{ opt.label }}
    </button>
  </div>
</div>
```

Add to TS: getter `get currentLabel()` — returns label of current `value`.

2. Update SCSS:
```scss
.today-btn {
  padding: 4px 12px;
  height: 25px;
  font-family: $font-base;
  font-size: 13px;
  color: $color-secondary;
  background: #f1f3f8;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  &:hover { background: #e6ebf0; }
}

.timescale-toggle {
  display: flex;
  align-items: center;
  height: 25px;
  border: 1px solid $color-border;
  border-radius: 5px;
  background: #ffffff;
  cursor: pointer;
  user-select: none;
  overflow: hidden;
}

.ts-label {
  padding: 0 8px;
  height: 100%;
  display: flex;
  align-items: center;
  font-size: 13px;
  background: rgba(241, 243, 248, 0.75);
  color: $color-secondary;
  font-weight: 400; // CircularStd-Book
  border-right: 1px solid $color-border;
}

.ts-value {
  padding: 0 8px;
  height: 100%;
  display: flex;
  align-items: center;
  font-size: 13px;
  color: $color-brand-primary;
  font-weight: 500; // CircularStd-Medium
}

.ts-arrow {
  margin-right: 6px;
  flex-shrink: 0;
}

.timescale-menu {
  .active { color: $color-brand-primary; font-weight: 500; }
}
```

**Verification:**
1. Timescale selector shows `Timescale | Month ▼` (or Day/Week depending on state)
2. Click → dropdown with 3 options
3. Selecting option changes timeline view (verify Day/Week/Month)
4. "Today" button to the left of dropdown

**Dependencies:** Module 2

---

### Module 6: Create/Edit Panel — exact sizes and styles [1h] `[src/app/components/work-order-panel]`

**Goal:** Panel: width 591px, correct title/subtitle, Primary/Secondary buttons per Sketch, form fields per Sketch.

**Files to create/modify:**
- `src/app/components/work-order-panel/work-order-panel.component.html`
- `src/app/components/work-order-panel/work-order-panel.component.scss`

**Implementation steps:**

1. Update HTML:
```html
<div class="panel-inner">
  <div class="panel-header">
    <div class="panel-header-text">
      <h2 class="panel-title">Work Order Details</h2>
      <p class="panel-subtitle">Specify the dates, name and status for the work order.</p>
    </div>
    <div class="panel-header-actions">
      <button type="button" class="btn-secondary" (click)="cancel.emit()">Cancel</button>
      <button type="button" class="btn-primary" (click)="onSubmit()">
        {{ mode === 'create' ? 'Create' : 'Save' }}
      </button>
    </div>
  </div>

  <div class="panel-divider"></div>

  <form [formGroup]="form" (ngSubmit)="onSubmit()" class="panel-form" novalidate>
    <!-- form fields same, update styles -->
    ...
  </form>
</div>
```

2. Update SCSS:
```scss
:host {
  position: fixed;
  top: 0; right: 0;
  width: $panel-width;   // 591px
  height: 100vh;
  z-index: 200;
  box-shadow: -4px 0 24px rgba(0,0,0,0.08);
}

.panel-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  overflow-y: auto;
}

.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 24px;
}

.panel-title {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 500;        // CircularStd-Medium
  color: $color-heading;   // #2f3059
  font-family: $font-base;
}

.panel-subtitle {
  margin: 0;
  font-size: 16px;
  font-weight: 400;         // CircularStd-Book
  color: $color-secondary;  // #687196
  font-family: $font-base;
}

.panel-header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
}

.btn-primary {
  height: $btn-height;   // 32px
  padding: 0 16px;
  background: $btn-primary-bg;  // #5659ff
  color: $btn-primary-text;
  border: 1px solid $btn-primary-bg;
  border-radius: $btn-radius;   // 7px
  font-family: $font-base;
  font-size: 15px;
  font-weight: 400; // CircularStd-Book
  cursor: pointer;
  &:hover { filter: brightness(0.92); }
}

.btn-secondary {
  height: $btn-height;
  padding: 0 16px;
  background: #ffffff;
  color: $btn-secondary-text;  // #2f3059
  border: 1px solid $color-border;
  border-radius: $btn-radius;
  font-family: $font-base;
  font-size: 15px;
  font-weight: 400;
  cursor: pointer;
  &:hover { background: #f7f9fc; }
}

.panel-divider {
  height: 1px;
  background: $color-border;  // #e6ebf0
  flex-shrink: 0;
}

// Form fields
.form-input, .ng-select .ng-select-container {
  height: $field-input-height;  // 38px
  border: 1px solid $field-input-border;  // #d8dceb
  border-radius: $field-input-radius;     // 5px
}
```

3. Update `.panel-backdrop` in `schedule-page.component.scss`:
   ```scss
   .panel-backdrop {
     position: fixed; inset: 0;
     background: rgba(247, 249, 252, 0.5);  // #f7f9fc α=0.5, not dark
     z-index: 199;
   }
   ```

**Verification:**
1. Open Create panel: width ~591px (DevTools)
2. Title: "Work Order Details" (20px, dark blue)
3. Subtitle text under title (16px, grey)
4. Create/Cancel buttons in header right (h=32px)
5. Backdrop — slightly lighter than background, not darkened

**Dependencies:** Module 2

---

### Module 7: Timeline header (badge + styles), ng-select, ngb-datepicker [1h 45m] `[src/app/components]` `[src/styles]`

**Goal:** Timeline date header: (1) correct height 33px and typography; (2) "Current month / week / Today" badge above current column (Sketch: bg=#d4d7ff, text=#3e40db, radius=5); ng-select and ngb-datepicker styled per Sketch.

**Files to create/modify:**
- `src/app/components/timeline-header/timeline-header.component.html` — add badge
- `src/app/components/timeline-header/timeline-header.component.ts` — add `indicatorLabel` getter
- `src/app/components/timeline-header/timeline-header.component.scss`
- `src/styles.scss` — ng-select overrides, ngb-datepicker overrides

**Implementation steps:**

1. Update `timeline-header.component.html` — add current period badge:
```html
<div class="timeline-header">
  <div class="header-col"
       *ngFor="let col of geometry.columns"
       [class.is-current]="col.isToday"
       [style.width.px]="colWidthPx(col)">
    <!-- Badge "Current month / week / Today" above date label -->
    <span class="col-current-badge" *ngIf="col.isToday">{{ indicatorLabel }}</span>
    <span class="col-label">{{ col | timelineDate: scale }}</span>
  </div>
</div>
```

Add to `timeline-header.component.ts`:
```ts
get indicatorLabel(): string {
  switch (this.scale) {
    case 'day':   return 'Today';
    case 'week':  return 'Current week';
    case 'month': return 'Current month';
  }
}
```

2. Timeline header SCSS:
```scss
.timeline-header {
  display: flex;
  height: 100%;  // will be $table-header-height = 33px
}

.header-col {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0 8px;
  border-right: 1px solid #e6ebf0;
  overflow: hidden;

  &.is-today {
    background: #d4d7ff; // current month bg
  }
}

.col-current-badge {
  position: absolute;
  top: 3px;
  left: 8px;
  height: 22px;
  padding: 0 8px;
  background: #d4d7ff;
  color: #3e40db;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 400;
  white-space: nowrap;
  display: flex;
  align-items: center;
  pointer-events: none;
  z-index: 1;
}

// Current period column — relative for badge
.header-col.is-current { position: relative; }

.col-label {
  font-family: "Circular-Std", sans-serif;
  font-size: 14px;
  font-weight: 400;   // CircularStd-Regular
  color: #687196;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  // NOT uppercase — Sketch shows normal case "Aug 2024"
}
```

2. ng-select overrides in `styles.scss` (after default theme):
```scss
// ── ng-select (Sketch-exact) ─────────────────────────────────────────
.ng-select .ng-select-container {
  height: 38px !important;
  min-height: 38px !important;
  border: 1px solid #d8dceb !important;
  border-radius: 5px !important;
  font-family: "Circular-Std", sans-serif;
  font-size: 14px;
  color: #030929;
}
.ng-select.ng-select-focused .ng-select-container {
  border-color: #5659ff !important;
  box-shadow: 0 0 0 3px rgba(86, 89, 255, 0.12) !important;
}
.ng-select .ng-dropdown-panel {
  border: 1px solid rgba(104, 113, 150, 0.1) !important;
  border-radius: 5px !important;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08) !important;
}
.ng-select .ng-option {
  height: 28px;
  padding: 4px 12px !important;
  font-family: "Circular-Std", sans-serif;
  font-size: 14px !important;
  color: #2f3059 !important;
}
.ng-select .ng-option.ng-option-selected { background: #d8dceb !important; }
.ng-select .ng-option.ng-option-marked   { background: #f1f3f8 !important; }
```

3. ngb-datepicker overrides:
```scss
// ── ngb-datepicker ───────────────────────────────────────────────────
ngb-datepicker {
  border: 1px solid #d8dceb !important;
  border-radius: 8px !important;
  box-shadow: 0 8px 24px rgba(0,0,0,0.10) !important;
  font-family: "Circular-Std", sans-serif !important;
}
.ngb-dp-header {
  background: #f7f9fc;
  border-bottom: 1px solid #e6ebf0;
  padding: 8px;
  border-radius: 8px 8px 0 0;
}
.ngb-dp-day .btn-light {
  border-radius: 5px;
  font-size: 13px;
  color: #030929;
}
.ngb-dp-day .btn-primary {
  background: #5659ff !important;
  border-color: #5659ff !important;
}
.ngb-dp-weekday {
  font-size: 12px;
  color: #687196;
}
```

**Verification:**
1. Timeline header: "Aug 2024" in normal case, 14px, grey (#687196), height 33px
2. Current month — cell with bg `#d4d7ff`
3. ng-select in form: dropdown 28px rows, correct colors on hover/select
4. ngb-datepicker popup: white with border-radius and shadow, selected date blue

**Dependencies:** Modules 1–6

---

## Summary

| # | Module | Estimate |
|---|--------|--------|
| 1 | Bootstrap + ngb base | 45m |
| 2 | Design tokens | 30m |
| 3 | Layout — Header, Logo, Work Orders title + indicator | 1h 15m |
| 4 | Work Order Bars | 1h 30m |
| 5 | Timescale Selector redesign | 1h |
| 6 | Create/Edit Panel | 1h |
| 7 | Timeline header (badge) + ng-select + ngb-datepicker | 1h 45m |
| | **Total** | **8h 15m** |
