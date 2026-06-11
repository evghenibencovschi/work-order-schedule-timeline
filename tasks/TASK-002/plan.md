# Plan — TASK-002: Pixel-Perfect UI (based on Sketch file)

## Data Source

Sketch file `FE-Take-Home-Challenge.sketch` extracted and analyzed via JSON parsing.
All values below are exact from Sketch, not assumptions.

---

## Design Tokens (exact values from Sketch)

### Layout

| Element | Value |
|---------|---------|
| Artboard | 1440 × 1024 |
| Header/navbar height | 50px |
| Left panel (Work Center column) width | 382px |
| Table date header row height | 33px (y=204 → y=237) |
| Data row height | 48px |
| Timeline bg | `#f7f9fc` |
| Left panel bg | `#ffffff` |
| Work center text padding-left | 31px (x=133 - x=102) |
| Panel (Create/Edit) width | 591px |
| Panel overlay bg | `#f7f9fc` α=0.5 |

### Typography

| Element | Font | Size | Color |
|---------|------|------|-------|
| "Work Orders" heading | CircularStd-Medium | 24px | `#030929` |
| Panel title "Work Order Details" | CircularStd-Medium | 20px | `#2f3059` |
| Panel subtitle | CircularStd-Book | 16px | `#687196` |
| Work center names | CircularStd-Regular | 14px | `#030929` |
| Table column headers | CircularStd-Regular | 14px | `#687196` |
| Bar name text | CircularStd-Book | 14px | `#030929` |
| Badge text | CircularStd-Book | 14px | status-specific |
| Timescale label | CircularStd-Book | 13px | `#687196` |
| Timescale value | CircularStd-Medium | 13px | `#3e40db` |
| Dropdown item | CircularStd-Book | 14px | `#2f3059` |
| Buttons | CircularStd-Book | 15px | — |
| Form field label | CircularStd-Regular | 14px | `#687196` |
| Form field value | CircularStd-Regular | 14px | `#030929` |

### Brand Colors

| Token | HEX |
|-------|-----|
| Brand primary (NAO logo, accents) | `#3e40db` |
| Brand blue | `#5659ff` |
| Dark text | `#030929` |
| Secondary text | `#687196` |
| Dark heading | `#2f3059` |
| Row separator | `#e6ebf0` |
| Page bg | `#f7f9fc` |
| White | `#ffffff` |
| Hover row bg (full width) | `#eef0ff` |
| Today line | `#5659ff` |
| Current month badge bg | `#d4d7ff` |
| Current month badge text | `#3e40db` |

### Statuses (Work Order Bar)

| Status | Bar BG | Bar Border | Badge BG | Badge Border | Badge Text |
|--------|--------|-----------|----------|-------------|------------|
| open | `#6570ff` α=0.1 | `#c3c7ff` | `#e4fdff` | `#cefbff` | `#00b0bf` |
| in-progress | `#edeeff` | `#dee0ff` | `#d6d8ff` | — | `#3e40db` |
| complete | `#f8fff3` | `#d1fab3` | `#e1ffcc` | — | `#08a268` |
| blocked | `#fffcf1` | `#fff5cf` | `#fceeb5` | — | `#b13600` |

### Work Order Bar (sizes)

| Element | Value |
|---------|---------|
| Bar height | 38px |
| Bar top offset from row | 5px |
| Bar border-radius | 8px |
| Bar name padding-left | 8px |
| Bar name padding-top | 10px |
| Badge height | 22px |
| Badge border-radius | 5px |
| Badge padding horizontal | 8px |

### Buttons (in panel)

| Type | BG | Border | Radius | Height | Text color |
|-----|-----|--------|--------|--------|-----------|
| Primary (Create/Save) | `#5659ff` | `#5659ff` | 7px | 32px | `#ffffff` |
| Secondary (Cancel) | `#ffffff` | `#ffffff` | 7px | 32px | `#2f3059` |

### Form Field

| Element | Value |
|---------|---------|
| Container | h=62px (label 16px + gap + input 38px) |
| Input bg | `#ffffff` |
| Input border | `#d8dceb` |
| Input border-radius | 5px |
| Input height | 38px |
| Input padding-left | 8.64px (~9px) |
| Dropdown arrow bg | `#f0f1f5` |
| Dropdown arrow icon | `#687196` |

### Timescale Selector

| Element | Value |
|---------|---------|
| Container | h=25px, radius=5, bg=#ffffff, w=146px |
| Label part "Timescale" | bg=`#f1f3f8` α=0.75, w=75px |
| Value part | bg=transparent (hover `#e6ebf0`), w=71px |
| Arrow | fill=`#5659ff` (active) / `#687196` |

### ng-select Dropdown

| Element | Value |
|---------|---------|
| Panel bg | `#ffffff` |
| Panel border | `#687196` α=0.1 |
| Panel border-radius | 5px |
| Row height | 28px |
| Row hover bg | `#f1f3f8` |
| Selected row bg | `#d8dceb` |
| Item text | CircularStd-Book 14px `#2f3059` |

---

## Key Architecture Decisions

| Decision | Rationale |
|---------|-------------|
| Bootstrap SCSS partial (not CDN) | ng-bootstrap requires Bootstrap, only dropdown + datepicker needed |
| All design tokens in `_variables.scss` → CSS variables | Single point of change |
| SCSS only — no inline styles | Established in TASK-001 |
| Timescale selector redesign: dropdown instead of buttons | Sketch shows "Timescale \| Month ▼" dropdown |
| Panel backdrop: `#f7f9fc` α=0.5 instead of dark overlay | Design doesn't darken the background — slightly frosted |
| Today line: `#5659ff` | Sketch uses brand blue, not red |

---

## Files to Create / Modify

### New files
- `src/styles/_bootstrap-partial.scss`

### Modified files
- `package.json` + `npm install bootstrap`
- `src/styles/_variables.scss` — exact tokens from Sketch
- `src/styles.scss` — bootstrap, ng-select, ngb-datepicker overrides
- `src/app/pages/schedule-page/schedule-page.component.html` — NAOLOGIC logo area, layout
- `src/app/pages/schedule-page/schedule-page.component.scss` — layout, row sizing, hover
- `src/app/components/work-order-bar/work-order-bar.component.html` — text badge
- `src/app/components/work-order-bar/work-order-bar.component.scss` — exact sizes
- `src/app/components/work-order-panel/work-order-panel.component.html` — title, subtitle
- `src/app/components/work-order-panel/work-order-panel.component.scss` — panel width, buttons
- `src/app/components/timescale-selector/timescale-selector.component.html` — dropdown style
- `src/app/components/timescale-selector/timescale-selector.component.scss`
- `src/app/components/timeline-header/timeline-header.component.scss`
