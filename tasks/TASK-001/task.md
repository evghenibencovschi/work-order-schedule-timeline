# TASK-001 — Work Order Schedule Timeline

| Field | Value |
|---|---|
| **Key** | TASK-001 |
| **Type** | Feature (Frontend Technical Test) |
| **Date** | 2026-06-08 |
| **Affected layers** | `[src/app]` `[src/app/components]` `[src/app/services]` `[src/app/models]` `[src/app/pages]` `[src/app/pipes]` `[src/styles]` |

---

## Goal

Implement an interactive **Work Order Schedule Timeline** component for a manufacturing ERP system. Planners should be able to see all work orders by work centers, and create and edit them directly on the timeline.

## Context

Technical test from Naologic. Evaluated: design implementation (40%), functionality (40%), code quality (20%). Design file in Sketch available via link in the brief (exact colors, spacing, typography). Font — Circular Std (CDN provided).

---

## Scope

### Required (Core)

#### 1. Timeline Grid
- Left panel: list of work centers (fixed, no horizontal scroll)
- Right panel: horizontally scrollable grid with work orders
- Timescale dropdown: **Day / Week / Month**
- Current day indicator (vertical line)
- Initial view centered on today (±2 weeks for Day, ±2 months for Week, ±6 months for Month)
- Row hover highlight

#### 2. Work Order Bars
- Horizontal bars positioned by dates
- Contain: order name, status badge, three-dots button (Edit/Delete menu)
- Statuses and colors:
  | Status | Color |
  |--------|------|
  | Open | Blue |
  | In Progress | Blue/Purple |
  | Complete | Green |
  | Blocked | Yellow/Orange |

#### 3. Create Panel
- Opens on click on empty timeline area (slide-in from right)
- Fields: Work Order Name (required), Status (ng-select, default Open), Start Date (ngb-datepicker, prefilled on click), End Date (ngb-datepicker, default Start+7d)
- Closes: click outside, Cancel, successful creation
- Validation: all fields required, EndDate > StartDate, no overlaps per work center

#### 4. Edit Panel
- Opens via three-dots menu → Edit
- Same component, mode `'edit'`, fields prefilled
- "Save" button instead of "Create"
- Same validation (excluding the edited order when checking overlap)

#### 5. Delete
- Delete via three-dots menu → Delete (no confirmation)

#### 6. Overlap Detection
- If orders on the same work center overlap → show error, do not save

#### 7. Sample Data (hardcoded)
- At least 5 work centers (Extrusion Line A, CNC Machine 1, Assembly Station, Quality Control, Packaging Line)
- At least 8 work orders: all 4 statuses, multiple centers with multiple orders

### Bonus (in scope)

- **localStorage persistence** — data survives page reload
- **Animations** — slide-in/out panel, hover effects on bars
- **Unit tests** (Karma + Jasmine) — components and services
- **Tooltip** on bar hover (name, status, dates)
- **"Today" button** — scrolls timeline to current date
- **Keyboard navigation** — Tab through form, Escape closes panel

---

## Out of Scope

- E2E tests (Cypress/Playwright) — not planned
- Infinite scroll (dynamic column loading) — not planned
- Server backend / API — hardcoded data only (+ localStorage)
- Drag-and-drop date editing directly on bar

---

## Fixed Decisions

| Decision | Reason |
|---|---|
| Angular 17 standalone components | Requirement from assignment, already configured in project |
| ng-select for dropdowns | Mandatory requirement from assignment |
| @ng-bootstrap/ng-bootstrap (ngb-datepicker) | Mandatory requirement from assignment |
| Reactive Forms (FormGroup/FormControl) | Mandatory requirement from assignment |
| Single panel component for Create and Edit with mode flag `'create' \| 'edit'` | Recommendation in assignment |
| TypeScript strict mode | Enabled in project tsconfig.json |
| SCSS for all styles | Already configured in project |

---

## Acceptance Criteria

- [ ] Timeline renders in three scales (Day/Week/Month), same data
- [ ] Bars are positioned precisely by dates, do not overflow boundaries
- [ ] Click on empty area → Create panel opens with prefilled date
- [ ] Three-dots menu → Edit opens panel with order data; Delete removes without errors
- [ ] Overlap validation: on date intersection on same center — visible error message, order not created/saved
- [ ] Form validation: all fields required, End > Start
- [ ] Left panel stays fixed during horizontal scroll
- [ ] Current day indicator visible on load
- [ ] Status colors, typography and spacing match Sketch design
- [ ] localStorage: data preserved after F5
- [ ] "Today" button centers view on current date
- [ ] Tooltip shown on bar hover
- [ ] Escape closes the panel
- [ ] Unit tests run (`npm test`) without failures

---

## Open Questions / Risks

- Need to verify whether `ng-select` and `@ng-bootstrap/ng-bootstrap` are installed in the project (analyst may add to plan)
- Exact color palette and spacing — clarify from Sketch file during design analysis
- localStorage strategy: entire orders array serialized as a whole vs delta updates (analyst will decide)

---

## References

- Sketch design: 
- Font CDN: https://naologic-com-assets.naologic.com/fonts/circular-std/circular-std.css
