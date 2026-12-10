## What
<!-- one line: what a user can now do -->

Task: `docs/tasks/<slug>.md`

## Checks
- [ ] lint · typecheck · build pass
- [ ] Builder browser self-check (what was clicked / seen):
- [ ] **Coordinator verified locally in Claude in Chrome** (required before merge)
- [ ] Data persists in Supabase (reload test)
- [ ] Only files owned by this task changed
- [ ] No secrets committed

## Notes
<!-- new env vars, follow-ups -->

Merge with **merge commit** (`gh pr merge --merge --delete-branch`). Never squash.
