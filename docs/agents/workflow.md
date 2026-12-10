# Workflow: folders, branches, worktrees, PRs

## Folder layout
```
~/Progra/Projects/builderday/
├── <app>/                 ← main checkout, branch main, coordinator lives here (port 3000)
├── <app>-<slug-a>/        ← worktree for feat/<slug-a>, one builder (port 3001)
├── <app>-<slug-b>/        ← worktree for feat/<slug-b>, one builder (port 3002)
└── …
```
Worktrees are siblings (Forge's convention). Never nest a worktree inside the repo. Never open two agents in the same folder.

## Repo layout (Next.js + Supabase default)
```
app/                 routes (App Router)
components/          UI, one folder per feature when it grows: components/<feature>/
lib/supabase/        client.ts (browser) · server.ts (server). Created in the scaffold, owned by coordinator
lib/<feature>/       feature logic
supabase/migrations/ schema. Only the DB-owning task writes here
docs/                agent docs + task board
public/              favicon/icon (matters for the submission preview)
```
Rule of thumb: a task should own a **folder**, not scattered lines across shared files. If two tasks need the same file (e.g. `app/page.tsx`, a nav), the coordinator either owns it and wires features in after merge, or one task owns it and the other exposes a component.

## Lifecycle of a task
1. **Coordinator** writes `docs/tasks/<slug>.md` from `_TEMPLATE.md` (goal, owned files, contract refs, acceptance checks, port), adds a row to `docs/tasks/BOARD.md`, commits on `main`.
2. **Coordinator** spawns a Codex builder via Forge with `worktree: true, branch: "feat/<slug>"`, copies `.env.local` into the worktree.
3. **Builder** works only in its worktree: install deps → implement → commit after each step → lint/typecheck/build → browser check → final report (format in `AGENTS.md`).
4. **Coordinator** reads the report, then in the worktree:
   - `git fetch origin && git rebase origin/main` (or merge `main` into the branch) if `main` moved; re-run build.
   - **Verifies in browser with Claude in Chrome** (`verification.md`).
   - `git push -u origin feat/<slug>` → `gh pr create --fill --base main` (body from the PR template).
5. **Coordinator** merges: `gh pr merge <n> --merge --delete-branch` (merge commit, **never squash**), then `git pull` on `main`, `git worktree remove ../<app>-<slug>`, updates BOARD.md.
6. Redeploy (`npx vercel --prod`), or let the Vercel GitHub integration do it on merge to `main`.

## Merge order & conflicts
- Merge **one PR at a time**; after each merge the next branch rebases onto the new `main` and re-verifies.
- Merge **foundations first**: DB/migrations → shared lib → features → polish.
- A conflict in a file the task didn't own means a lane violation. Coordinator resolves it, keeping `main`'s version of shared files.
- If a branch is a mess with <20 min left: drop it. Don't let one bad branch block the demo.

## Commits
- Conventional Commits: `feat(map): add pin clustering`, `fix(auth): handle magic-link redirect`, `chore: scaffold next app`.
- One logical change per commit. Commit as soon as something works. The event checks commit history.

## Time budget (90 min)
| Minute | Coordinator | Builders |
|---|---|---|
| 0–10 | Idea locked, repo created public, Supabase project, scaffold + contracts + task files, first deploy of the skeleton | n/a |
| 10–40 | Spawn 2–4 builders, answer blockers, verify + merge as they finish | Core feature tasks |
| 40–50 | Title/description/favicon set, deploy, **human submits** | Finish / fix |
| 50–85 | Merge polish PRs, redeploy, demo rehearsal | Polish tasks (small!) |
| 85–90 | Freeze. No merges after minute 85 | Stop |
