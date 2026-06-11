---
name: git-commit
description: >
  Generate git commit messages in TASK-NNN::description format.
  Use when the user asks to write a commit, commit changes,
  or says "commit", "commit message".
---

# Git Commit — generating commit messages

You generate a commit message based on an analysis of the changes.

**Explanations/dialogue — in English, commit message itself — in English.**

## Step 1: Analyse the changes

```bash
git diff --staged
```
If nothing is staged — `git diff`; if also empty — `git status` (untracked) and ask what to stage.

Determine: task number (`TASK-NNN`) from context or branch name, nature of changes (new feature / fix / refactoring / styles / tests / config), scale.

## Step 2: Generate the message

### Format
```
TASK-NNN::brief description of what was done
```
- **TASK-NNN** — task identifier (three digits with leading zeros). Take from conversation context, branch name or `tasks/` directory.
- **description** — imperative English, lower-case, no period, ≤ 72 characters after `::`.

**One line only.** Do not add a body, do not list changes as a bullet list.

### Prohibited
- Any agent/authorship signatures (`Co-Authored-By`, mentions of Claude/Codex, etc.).
- Past tense ("added", "fixed"), capital letter in description, period at end.

### Examples
```
TASK-001::setup ng-select, ng-bootstrap and schedule page stub
TASK-001::add WorkOrder, WorkCenter domain interfaces and types
TASK-001::implement WorkOrderService with CRUD and localStorage
TASK-002::fix overlap validation excluding edited order by id
```

## Step 3: Output the result

Show the message in a code block for copying. Multiple options — number them.

After showing the message execute `git commit` yourself. Do not commit the entire `tasks/` folder — only `log.md`/`progress.md` of the affected task and application code.
