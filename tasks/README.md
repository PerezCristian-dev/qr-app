# Tasks

Per-task instructions for Claude Code. Each file is self-contained — read it, do the work, mark it done.

Pick the next pending task from [`../BUILD_PLAN.md`](../BUILD_PLAN.md). When you finish, update both the task file's `status:` and the row in `BUILD_PLAN.md`.

## Task file conventions

Every task starts with frontmatter:

```yaml
status: pending | in_progress | done | blocked
phase: 1
estimated: <time>
depends_on: [list of task numbers]
```

Then sections in this order:
- `## Goal` — one sentence
- `## Why this matters` — context
- `## Acceptance criteria` — checkboxes
- `## Files` — what to create/modify
- `## Approach` — step-by-step
- `## Gotchas` — what to watch for
- `## Manual verification` — how to know it works
- `## What's next` — the next task to pick up

After completion, add:
- `## Completion notes` — anything the next person should know

## Adding a new task

If you discover work that doesn't fit any existing task, write a new file using `_TEMPLATE.md` as a starting point. Add a row to `BUILD_PLAN.md`.
