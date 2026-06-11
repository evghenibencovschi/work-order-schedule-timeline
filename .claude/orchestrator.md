# Task Orchestrator — project rules (local mode, no Jira)

Single source of truth for `analyst → developer → tester → reviewer` agents and
orchestrator skills. **Every agent reads this file first** and takes from it
identifiers, paths, project structure, stack and commands.

> Jira/GitLab are **not** here. Tasks are created locally via the `/local-task` skill,
> all context lives in `tasks/{KEY}/`. When a tracker is added — only the analyst's
> task-acquisition step will change, the rest of the chain stays the same.

## Task identifier

- Format: **`TASK-NNN`** — three digits with leading zeros (`TASK-001`, `TASK-014`).
- Number is assigned by the `/local-task` skill: takes the highest existing `TASK-NNN`
  in `tasks/` and adds 1 (if none — `TASK-001`).
- In text / session headers `{KEY}` = `TASK-NNN`.

## Task folder structure

All task artifacts live in `tasks/{KEY}/`:

```
tasks/TASK-NNN/
├── task.md          # Task brief (created by /local-task)
├── attachments/     # Screenshots, mockups, files (as needed)
├── plan.md          # Implementation plan (analyst)
├── modules.md       # Micro-module breakdown (analyst)
├── progress.md      # Current module status (created by analyst, maintained by all)
├── worklog.md       # Chronological action log (maintained by all agents)
├── log.md           # Implementation log per module (developer)
├── testing.md       # Test report (tester)
└── review.md        # Code review + PR description (reviewer)
```

The `tasks/` folder is **not committed as part of functional commits** — it is working
context. We only commit application code. The affected layer is indicated by a tag
in `modules.md` (see below).

## Project structure

Single Angular 17 application (not a monorepo). The affected layer is marked with a tag:

| Tag | Path | Description | Stack |
|---|---|---|---|
| `[src/app]` | `src/app` | Main application code | Angular 17 standalone |
| `[src/app/components]` | `src/app/components` | Reusable components | Angular components |
| `[src/app/services]` | `src/app/services` | Business logic and data | Angular services + RxJS |
| `[src/app/models]` | `src/app/models` | Interfaces and types | TypeScript |
| `[src/app/pages]` | `src/app/pages` | Pages (routed components) | Angular Router |
| `[src/app/pipes]` | `src/app/pipes` | Custom pipes | Angular pipes |
| `[src/app/directives]` | `src/app/directives` | Directives | Angular directives |
| `[src/assets]` | `src/assets` | Static assets | — |
| `[src/styles]` | `src/styles.scss` | Global styles | SCSS |

**Architectural principle:** component — display only, logic — in services.
**Standalone-first:** all new components/directives/pipes — standalone (no NgModule).
**Reactivity:** use RxJS Observable/Subject/Signal, avoid manual subscriptions without `async` pipe or `takeUntilDestroyed`.

## Commands (run from project root)

```bash
npm start              # ng serve — dev server, port 4200
npm run build          # ng build — production build to dist/
npm test               # ng test — Karma + Jasmine (watch mode)
npm run watch          # ng build --watch (dev build with hot-reload)

# One-off:
npx ng generate component src/app/components/my-comp --standalone
npx ng generate service src/app/services/my-service
npx ng lint            # ESLint (if configured)
```

> Test runner — **Karma + Jasmine** (`karma.conf.js`). Test files alongside source:
> `my.component.ts` → `my.component.spec.ts`.

## Stack

- **Framework:** Angular 17, standalone components, Angular Router
- **Language:** TypeScript 5.4
- **Styles:** SCSS (inline `styleUrl`, global — `src/styles.scss`)
- **Reactivity:** RxJS 7, Angular Signals (if used)
- **Tests:** Karma 6 + Jasmine 5 (`*.spec.ts`)
- **Build:** Angular CLI 17 (`@angular-devkit/build-angular`)
- **Package manager:** npm

## Module status chain (in progress.md)

- `⬜ Pending` — not started
- `🔄 In progress` — developer working
- `✅ Accepted` — completed and committed
- `🔧 Rework` — fixes after feedback
- `❌ Cancelled` — cancelled with reason

## Handoff chain

```
/local-task → /analyst {KEY} → /developer {KEY} → /tester {KEY} → /reviewer {KEY}
```

Each agent at session start prints `/rename {KEY} | /{role}` and writes key
actions to `tasks/{KEY}/worklog.md` (format — `templates/worklog.md`).

## Git and commits

- Remote repository — **GitHub**, main branch `master`.
- Commit messages — **Conventional Commits, English only** (`feat(app): ...`,
  `fix(component): ...`), format matches repo history.
- Format/rules — skill `/git-commit`. PR description — skill `/mr-description`.
- Co-Authored-By trailer is added as usual.
