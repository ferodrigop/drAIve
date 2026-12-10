# Task: <slug>

- **Branch:** `feat/<slug>`  · **Worktree:** `../<app>-<slug>` · **Dev port:** 300X
- **Builder:** codex (Forge session name: `<slug>`)
- **Depends on:** none | `<other slug>` must merge first

## Goal (one sentence a voter would understand)

## Owns (only these paths may change)
- `components/<feature>/**`
- `app/<route>/**`

## Uses (read-only, from contracts.md)
- table `…`, bucket `…`, `lib/supabase/client.ts`

## Acceptance checks (do them in a browser)
1. On `http://localhost:300X/<route>`, do … → see …
2. Reload → data persists (it's in Supabase).
3. No console errors.

## Out of scope
- …
