# Discovery — TASK-005

**Date:** 2026-06-10
**Analysis status:** STOPPED at Step 2 (blockers). Requires customer decision.

---

## 1. Blocker: Sketch MCP incompatible with current environment

### What was found

The task requires "set up Sketch MCP from scratch" as a prerequisite (without it, exact
tokens are unavailable). Investigation revealed:

**Official Sketch MCP Server** (https://www.sketch.com/docs/mcp-server/):
- Requires **Sketch.app for macOS version 2025.2.4+** (NOT from Mac App Store).
- This is a **local-only** server: works with a document **open in the desktop app**
  (`get_selection_as_image`, `run_code` via SketchAPI — like a plugin).
- **Cannot read web-shared files via link** (`sketch.com/s/...`).
- Connection: `claude mcp add --transport http sketch http://localhost:31126/mcp`.

**Our environment:**
- OS — **Windows 11** (platform `win32`). Sketch.app doesn't exist for Windows.
- `claude mcp list` → `No MCP servers configured`.
- `WebFetch` on the design link returns only app-shell (word "Sketch") —
  file is rendered by a JS viewer, data cannot be extracted statically.

### Conclusion

**Acceptance criterion #1 ("Sketch MCP configured, Claude Code reads design file via
link") is not achievable in the current environment.** The "Windows + public Sketch
link" combination is not supported by the official MCP. Consequently the dependent
criteria are also unreachable: #2 (document tokens from Sketch) — no source for exact values.

---

## 2. Important context: significant portion of styles ALREADY done (TASK-001/002)

Code analysis revealed that pixel-perfect work has largely been done in previous tasks
(commits `TASK-001::M11`, `TASK-002::M1/M2/M7`):

| Brief item | Current state in code |
|---|---|
| Circular Std via CDN | ✅ Connected in `src/index.html` (line 9) |
| SCSS color/spacing tokens | ✅ `src/styles/_variables.scss` — marked "exact from Sketch" |
| CSS variables (`:root`) | ✅ `src/styles.scss` (lines 5–40) |
| Status badges (4 statuses) | ✅ bg/border/text set for open/in_progress/complete/blocked |
| Work order bars | ✅ `work-order-bar.component.scss` — height 38px, radius 8px, dot-menu |
| Create/Edit panel | ✅ `work-order-panel.component.scss` — width 591px, fields, buttons |
| Timeline grid | ✅ `schedule-page.component.scss` — row 48px, col 382px, header 33px |
| Today indicator | ✅ `.today-line` width 3px, `#d4d7ff` |
| Timescale dropdown / Today | ✅ `timescale-selector.component.scss` |
| Tooltip | ✅ `.wo-tooltip` in `styles.scss` |
| ng-select / datepicker | ✅ Sketch-styled in `styles.scss` |

**This means:** the actual scope of TASK-005 is NOT "style from scratch", but **compare
existing with reference and fix discrepancies**. But without access to the reference
(Sketch) comparison is impossible — nothing to compare against.

---

## 3. Clarifying questions for the customer (needed to unblock)

To continue, one of these options for obtaining reference values is needed:

**Question 1 — how to access the design?**
- (A) Is there access to a macOS machine with Sketch.app 2025.2.4+ where the file can be
  opened and MCP run locally? (then analysis/implementation done in that environment)
- (B) Can **screenshots/PNG of all screens be exported from Sketch** and placed in
  `tasks/TASK-005/attachments/`? (then comparison is visual from images, no MCP needed —
  criterion #1 can be reformulated)
- (C) Can **design tokens be exported manually** (JSON/Style Guide export from Sketch)
  to `attachments/tokens.md`? (then compare numbers directly)

**Question 2 — what is the goal, given styles are largely ready?**
- Full re-comparison of all screens, or
- A targeted list of discrepancies the customer has already spotted visually?

**Question 3 — criterion "MCP configured"**
- If macOS is unavailable, is the customer willing to replace criterion #1 with
  "reference obtained via exported assets (screenshots/tokens)" —
  i.e., exclude MCP from scope on Windows?

---

## 4. Possible paths (customer's choice)

| Path | What's needed from customer | What happens next |
|---|---|---|
| **Path A — macOS + MCP** | Access to Mac with Sketch.app, file open | Set up MCP per docs, pull tokens, compare |
| **Path B — screenshots** | PNG export of screens to `attachments/` | Visual pixel-comparison, no MCP |
| **Path C — manual tokens** | `tokens.md` / Style Guide export | Numeric token comparison, no MCP |
| **Path D — defer** | — | Document as not achievable on Windows, close |

**Analyst recommendation:** Path B or C. They don't depend on platform, provide a
reference for comparison, and allow the core value of the task (pixel-perfect) to be
delivered, excluding the technically impossible MCP item on Windows. After receiving
assets analysis continues from Step 4 and concludes with plan + micro-modules.
