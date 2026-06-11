# TASK-005 — Pixel-perfect Styles, Layout and UI Improvements

| Field | Value |
|---|---|
| **Key** | TASK-005 |
| **Type** | UI/Styling |
| **Date** | 2026-06-10 |
| **Affected layers** | `[src/styles]` `[src/app/components]` `[src/app/pages]` `[src/app/services]` |

---

## Goal

Bring all application screens into exact compliance with the Sketch design: colors, typography, spacing, shadows, border radii, component states. Additionally — implement a series of specific UI improvements per PNG references (see attachments).

## Context

The application is functionally complete (TASK-001–004), but visual design compliance has not been checked systematically. Design file: . Font — Circular Std (CDN: https://naologic-com-assets.naologic.com/fonts/circular-std/circular-std.css).

**Sketch MCP status:** BLOCKED — official Sketch MCP only works on macOS + Sketch.app, cannot read web-shared files. Sections 1–2 (below) are deferred; section 5 (UI improvements per PNG) is executed independently.

---

## Scope

### 1. Sketch MCP setup (prerequisite)
- Find and connect Sketch MCP server/plugin to Claude Code (from scratch)
- Verify access to design file via MCP
- Document configuration in task documentation

### 2. Extract design tokens from Sketch
- Color palette (backgrounds, text, borders, status colors)
- Typography (sizes, weight, line height, family — Circular Std)
- Spacing system (padding, margin, gap)
- Other tokens: border radii, shadows, row heights, column widths

### 3. Pixel-perfect update of all screens
Bring into compliance with design:
- **Timeline grid**: header, date header, work center rows, dividers
- **Work order bars**: sizes, colors by status, typography inside bar, dot menu
- **Left panel**: width, typography of center names, hover state
- **Today indicator**: line color, thickness
- **Create/Edit panel**: form, fields, buttons, heading, close
- **Status badges**: background color, text color, radius, padding for each of 4 statuses
- **Timescale dropdown**: size, style, position
- **Today button**: style, placement
- **Tooltip**: appearance on hover

### 4. Global styles
- Connect Circular Std from CDN (if not connected)
- CSS variables / SCSS variables for all tokens
- Update `src/styles.scss`

### 5. UI improvements per PNG references ✅ (active priority)

References: `tasks/TASK-005/attachments/Work_Order_Schedule-View_Selection.png` and `Work_Order_Schedule-Create_New_Event -Status_Dropdown.png`

#### 5.1 ng-select for all dropdowns
- Install `@ng-select/ng-select` library
- Replace all `<select>` / custom dropdowns with `<ng-select>` (Timescale, Status in Create/Edit panel)
- Style ng-select according to design (colors, font, border radii)

#### 5.2 Shadows on interactive elements
- All buttons (Create, Cancel, Today): add `box-shadow` as in PNG
- All form fields (Work Order Name input, date pickers): shadow
- All dropdowns (ng-select): shadow on control and on dropdown list

#### 5.3 `.header-col` class
- Remove `border-right`
- Add vertical content centering (`align-items: center` / `display: flex`)

#### 5.4 Ghost bar "Click to add dates"
- When hovering over an empty cell in the work-order-bars zone (where no existing bar is) — show a semi-transparent purple rectangle with text **"Click to add dates"** and cursor (pointer/hand) icon
- Bar occupies the width of the current column (or fixed width), row height
- On click — open create panel (already implemented)
- Implementation: directive or overlay component; hover state via `mouseover`/`mouseleave` on the row

#### 5.5 Remove horizontal dividers between rows
- In the work-order-bars section remove `border-bottom` / horizontal `divider` elements between work center rows

#### 5.6 Vertical dividers by columns
- In the work-order-bars section add vertical lines matching column boundaries in the timeline header
- Dividers must visually continue the header grid → table body

#### 5.7 Sections occupy full page height
- Remove height restriction (`max-height`, `height` with fixed value) from the rows container
- Grid should stretch to end of viewport; empty rows visible without clipping

---

## Out of Scope

- Changing business logic (drag-and-drop, date calculations, filtering)
- E2E tests
- Responsive layout (mobile/tablet) — not provided in design
- Sketch MCP (blocked, deferred)

---

## Fixed Decisions

| Decision | Reason |
|---|---|
| SCSS + CSS variables for tokens | Already used in project; tokens in variables simplify maintenance |
| Sketch MCP — deferred | Incompatible with Windows + web-shared files; PNG references as replacement |
| Circular Std font via CDN | Specified in assignment; verify if already connected |
| `@ng-select/ng-select` for dropdowns | Product decision; all dropdowns migrated to unified library |
| Ghost bar via hover logic in row component | Per-row state; directive or inline logic in row component |

---

## Acceptance Criteria

### Sketch (deferred — MCP blocked)
- [ ] Sketch MCP configured, Claude Code can read design file via link
- [ ] All design tokens documented in `tasks/TASK-005/attachments/tokens.md`

### UI improvements (active priority)
- [ ] Timescale and Status dropdowns implemented via `@ng-select/ng-select`
- [ ] All buttons (Create, Cancel, Today), inputs and dropdowns have `box-shadow` as in PNG
- [ ] `.header-col` has no `border-right`, content centered vertically
- [ ] On hovering over empty row cell a ghost bar "Click to add dates" with cursor icon is visible
- [ ] In work-order-bars section no horizontal dividers between rows
- [ ] In work-order-bars section vertical dividers matching header columns are present
- [ ] Grid not height-restricted — rows occupy full page height
- [ ] Status badge colors match PNG (Open / In Progress / Complete / Blocked)
- [ ] Circular Std font applied to all text elements
- [ ] `npm test` passes without regressions

---

## Open Questions / Risks

- Sketch MCP blocked on Windows — tokens will have to be extracted manually from PNG or Sketch web inspector
- Ghost bar hover zone: detect via `mouseover` on row or on specific column cell (analyst will clarify from code)
- ng-select style conflicts with global SCSS — encapsulation strategy needed

---

## Attachments

- `attachments/Work_Order_Schedule-View_Selection.png` — ghost bar "Click to add dates", vertical dividers, Timescale dropdown
- `attachments/Work_Order_Schedule-Create_New_Event -Status_Dropdown.png` — shadows on input and buttons, ng-select Status dropdown

---

## References

- Sketch design: 
- Font CDN: https://naologic-com-assets.naologic.com/fonts/circular-std/circular-std.css
