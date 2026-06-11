---
name: release-retro
description: >
  Retrospective summary of our tasks in a release. Accepts a Jira filter link
  (or JQL/filter id), finds our tasks among the release tasks and writes a short
  "what we did" summary for each for the retrospective.
  Use when the user sends a release/filter link and asks for "retro",
  "release summary", "what we did in the release", "release retro".
---

# Release Retro — summary of our tasks in a release

You receive a link to a release Jira filter, find **our** tasks among them and write a short human-readable summary for each for the retrospective.

**All output in English. Style — short and simple. No long dashes, ASCII hyphen only.**

## Step 1: Get the filter

Take the link/identifier from the user's message. Supported formats:
- `https://jira.robofx.com/issues/?filter=12653`
- `filter=12653`
- `12653`
- arbitrary JQL (`fixVersion = 'WWW#1285'`)

If nothing was sent — ask for a release link.

## Step 2: Get the release task list

```bash
./scripts/jira/search.sh "<FILTER-URL-or-JQL>"          # table: key, status, assignee, title
./scripts/jira/search.sh "<FILTER-URL-or-JQL>" --keys   # keys only, one per line
```

Get the list of keys via `--keys`.

## Step 3: Filter OUR tasks

A task is ours if **at least one** is true:

1. **Local folder exists** — `tasks/{KEY}/` or `tasks/_archive/{KEY}/`
2. **Our commits exist** — `git log --all --oneline --grep="{KEY}"` (across all related projects from `projects/registry.json`)

Quick check per key:

```bash
for KEY in <KEYS>; do
  LOCAL=""; [ -d "tasks/$KEY" ] && LOCAL="folder"
  [ -d "tasks/_archive/$KEY" ] && LOCAL="${LOCAL:+$LOCAL,}archive"
  COMMITS=$(git log --all --oneline --grep="$KEY" 2>/dev/null | wc -l | tr -d ' ')
  echo "$KEY: local=${LOCAL:-no} commits=$COMMITS"
done
```

If a key has neither a folder nor commits — it is **not ours**, skip it (but list it at the end as "skipped — not ours").

If in doubt (e.g. only a co-author commit exists) — show such borderline tasks to the user and ask whether to include them.

## Step 4: Gather data for each of our tasks

Source — **local + Jira**. Local first, then fill in from Jira.

**Locally** (if the folder exists, read selectively, do not pull everything):
- `tasks/{KEY}/report.md` — summary if already exists (most valuable)
- `tasks/{KEY}/worklog.md` — work progress
- `tasks/{KEY}/plan.md` — what was planned
- `tasks/{KEY}/notes.md` — decisions and nuances

**From Jira** (always, for status and context):
```bash
./scripts/jira/fetch-issue.sh {KEY}
```
Take: title, problem from description, status, our comments (often already contain a ready "what and why we did" statement), MR links.

Save context: if `report.md` already has a ready summary — do not re-read the entire worklog.

## Step 5: Write a summary for each task

Template per task (adapt volume to task size — small is 2–3 sentences, large — bullets):

```markdown
## {KEY}: {title}

{JIRA_URL}/browse/{KEY}

**What the task was:** 1–2 sentences — what the problem/goal was. No tech details.

**What we did:**
- item
- item

**Result:** status ({from Jira}) + what we verified (regression/tests), if known.

**For retro:** 1 line — what to highlight (if there is a nuance/lesson). If nothing — omit this section.
```

Content rules:
- Explain **value**, not implementation. "Made 401 visible in Sentry", not "added beforeSend with fingerprint".
- Do not retell code. Managers and team read this at retro, they need the essence.
- Do not write empty sections. No retro nuance — do not mention it.
- No filler and no machine-style prose.

## Step 6: Output and save

1. Show the full summary directly in the response.
2. Save to file `tasks/_releases/{identifier}.md`, where identifier is the filter id or fixVersion (e.g. `filter-12653.md` or `WWW-1285.md`). Create `tasks/_releases/` if it does not exist.

File header:

```markdown
# Retro for release {identifier}

Filter: {URL}
Date: {currentDate}
Our tasks: {N} of {total in filter}

---
```

Then — task blocks from Step 5. At the end list skipped (not ours) keys in one line.

## Notes

- On Jira network error (VPN/401) — do not loop on retries, suggest `./bin/vpn` and continue with whatever is available locally.
- Session header and worklog for the current task are not maintained here — this is a cross-task overview skill, not tied to a single `{KEY}`.
