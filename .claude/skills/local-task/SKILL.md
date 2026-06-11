---
name: local-task
description: >
  Create a local task (no Jira) to hand off to the analyst. Creates a
  tasks/TASK-NNN/ folder with a task.md brief and passes work to the analyst.
  Use when told "create a task", "new task locally", "local task",
  "/local-task", or when given a description of new work without a tracker number.
---

# Local Task — creating a local task

There is no tracker (Jira) in this repo — tasks are created locally. Your job: gather
a short but sufficient **brief**, save it to `tasks/{KEY}/task.md` and hand off to
the analyst. Project rules — in `.claude/orchestrator.md` (read it first).

**All output in English.**

## Step 1: Assign a task key

Determine the next `TASK-NNN`: take the highest existing one and add 1.

```bash
ls -d tasks/TASK-* 2>/dev/null | sed -E 's#.*/TASK-0*##' | sort -n | tail -1
```

If output is empty — key is `TASK-001`. Otherwise `TASK-{max+1}` with leading zeros to 3 digits.
Tell the user the assigned key.

## Step 2: Gather the brief

You receive a free-form description from the user. Do not turn this into a long
interview (deep clarification — is the analyst's job via `discovery-interview`).
Your goal — record what the user already knows, and explicitly mark gaps.

If the message already contains the essence — fill the brief from it and **ask the minimum**
(1–3 questions) only for critical gaps:

- **Goal** — what problem we are solving, what should become possible.
- **Affected parts** — components/services/models/styles/routing
  (tags from `orchestrator.md`). If unclear — suggest an option based on the description.
- **Boundaries** — what is in scope, what is definitely not.
- **Fixed decisions** — forks where a decision already exists (so the analyst does not re-ask).
- **Acceptance criteria** — how we know it is done (verifiable: UI/Swagger/behaviour).

Use `AskUserQuestion` for clarifications with options. Do not invent requirements —
leave unknowns in the "Open questions" section, the analyst will resolve them in the interview.

## Step 3: Create folder and brief

```bash
mkdir -p tasks/{KEY}/attachments
```

Fill the `templates/task.md` template with the gathered data and save to `tasks/{KEY}/task.md`:
- substitute `{KEY}`, title, type, date (today), affected tags;
- fill in Goal / Context / Scope / Out of scope / Fixed decisions / Acceptance criteria;
- unknowns — in "Open questions / risks";
- remove empty sections.

If the user attached files/screenshots — place them in `tasks/{KEY}/attachments/`
and list them in the "Attachments" section.

Create `tasks/{KEY}/worklog.md` from `templates/worklog.md` with the first entry
(`[local-task] task created, brief ready`).

## Step 4: Show brief and hand off to analyst

Show the user a short brief summary (goal, scope, affected parts, criteria)
and ask if everything is correct. After confirmation (or immediately if no changes) say:

> Task **{KEY}** created: `tasks/{KEY}/task.md`
> {1–2 lines of essence}
>
> Ready to hand off to the analyst. Run `/analyst {KEY}` — they will clarify requirements
> (discovery interview), analyse the code, create a plan and break it into micro-modules.

If the user says "hand off" / "launch analyst" — invoke the analyst agent
(skill `/analyst`) for `{KEY}`. Do not do the analysis yourself — that is the analyst's job.

## Important

- **Do not plan or write code** — your responsibility ends with the brief.
- **Do not inflate the interview** — minimum critical questions, the rest for the analyst.
- One invocation = one task. Multiple tasks — multiple `TASK-NNN`.
