# AGENTS.md — rules for every agent in this repo

This is the single source of truth. Codex reads it natively; `CLAUDE.md` imports it.
If anything else contradicts this file, this file wins (except a direct instruction from the human).

## What we are building
A Supabase Builder Day project: built from scratch **today**, solo entry, 90-minute clock.
Event rules that affect code: `docs/agents/event-rules.md`. Read it once.

## Roles
| Role | Who | Does | Never does |
|---|---|---|---|
| **Coordinator** | Claude Code (main checkout, on `main`) | Splits work into tasks, writes `docs/agents/contracts.md`, spawns builders via Forge, verifies, opens/merges PRs, deploys | Write feature code itself when a builder could |
| **Builder** | Codex (one per worktree, one task each) | Implements exactly one task on its own branch, commits often, runs checks, reports | Touch `main`, push, merge, edit files another task owns, change the DB schema unless the task says so |

## Hard rules (all agents)
1. **One task = one branch = one worktree = one agent.** Branch names: `feat/<slug>`, `fix/<slug>`, `chore/<slug>` (kebab-case, short).
2. **Nobody commits to `main` directly** except the coordinator for the initial scaffold and `docs/` updates. Everything else lands through a PR.
3. **Stay in your lane.** Only edit files your task lists under *Owns*. Need a change elsewhere? Stop and say so in your report; don't do it.
4. **Commit after every working step** (Conventional Commits: `feat(scope): …`, `fix(scope): …`). Small and frequent. The event's fair-play check flags repos with few commits.
5. **Shared contracts are law.** Table names, columns, routes, component names and env vars come from `docs/agents/contracts.md`. Don't invent parallel versions.
6. **Schema changes go only in `supabase/migrations/`**, only by the task that owns the DB. Never edit an existing migration; add a new one.
7. **Secrets never get committed.** Keys live in `.env.local` (gitignored). Only `NEXT_PUBLIC_SUPABASE_URL` and the publishable/anon key may reach the browser. Never the service-role key.
8. **Verify before you report done.** Run lint/typecheck/build, then check the feature in a real browser (`docs/agents/verification.md`). "It compiles" is not done.
9. **Must actually use Supabase.** Real reads and writes (Database/Auth/Storage/Edge Functions/Realtime). Merely importing the client doesn't count.
10. **No secrets, tokens or personal data in prompts, commits, PR bodies or logs.**

## Builder: definition of done
Your final message must contain, in this order:
```
STATUS: done | blocked
BRANCH: feat/<slug>
COMMITS: <n>
CHECKS: lint ✅/❌  typecheck ✅/❌  build ✅/❌  browser ✅/❌ (what you clicked, what you saw)
FILES: <list of files changed>
NOTES: <anything the coordinator must know: new env vars, follow-ups, files outside your lane you needed>
```

## Where things live
```
AGENTS.md                      ← you are here (all agents)
CLAUDE.md                      ← coordinator-only additions
docs/agents/event-rules.md     ← Builder Day rules (submission, judging, fair play)
docs/agents/environment.md     ← installed tools, auth, Forge/Codex config, gotchas
docs/agents/workflow.md        ← branches, worktrees, folders, PR + merge flow
docs/agents/verification.md    ← how to check work in a browser before merging
docs/agents/coordinator.md     ← coordinator playbook: Forge calls, task prompt, timeline
docs/agents/contracts.md       ← schema, routes, components, env vars, file ownership (filled live)
docs/tasks/BOARD.md            ← task board (status of every task)
docs/tasks/_TEMPLATE.md        ← copy to docs/tasks/<slug>.md for each task
.github/pull_request_template.md
supabase/migrations/           ← only place schema changes go
```
