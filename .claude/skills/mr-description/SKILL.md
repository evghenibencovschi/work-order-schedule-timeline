---
name: mr-description
description: >
  Generate a title and description for a GitHub Pull Request.
  Use when the user asks to create a PR/MR description, pull request,
  or says "PR", "MR", "pull request description".
---

# PR Description — description for a GitHub Pull Request

You generate a title and description for a GitHub PR based on branch analysis. The remote
repository is **GitHub**, main branch `master`. No Jira here.

**All output in English.**

## Step 1: Context

If the task is local — take the `TASK-NNN` key and `tasks/{KEY}/task.md` for context.
Base branch:
```bash
git remote show origin | grep "HEAD branch"   # usually master
```

## Step 2: Analyse the changes

```bash
git log master..HEAD --oneline
git diff master..HEAD --stat
git diff master..HEAD
```
Determine: number of commits/files, which packages are affected, nature (feature/refactoring/fix), any breaking changes.

## Step 3: Title and description

### Title (Conventional Commits, English, ≤ 72 characters)
```
feat(api): add cart and favorites with guest/server sync
```

### Body (English)
```markdown
## What was done
- Item 1
- Item 2

## Affected packages
- `src/app/services` — what changed
- `src/app/components` — what changed

## How to test
1. Step
2. Expected result

## Screenshots
<!-- if UI changes -->

## Related task
- Local task: `tasks/{KEY}/task.md`
```

### Rules
- "What was done" — specific items, not a retelling of commits.
- Large PR (>500 lines) — note it and indicate what to focus on during review.
- Breaking changes — separate `## Breaking Changes` section.

## Step 4: Output the result

Title and body — in separate code blocks. Creating the PR (if asked) — `gh pr create`;
do not create the PR without an explicit request.
