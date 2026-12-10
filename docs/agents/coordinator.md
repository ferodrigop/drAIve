# Coordinator playbook (Claude Code)

## 0. Start-up checks (≤2 min)
```bash
forge status                    # daemon running?
codex exec --skip-git-repo-check "echo ok" | tail -1   # real auth test (login status can lie)
supabase projects list          # logged in?
gh auth status                  # ferodrigop?
```
In Claude, `mcp__forge__health_check` must answer. If the Forge tools are missing, restart Claude Code.

## 1. Bootstrap the repo (minute 0–10)
The repo already exists: `~/Progra/Projects/builderday/drAIve` → https://github.com/ferodrigop/drAIve (public, docs only).
`create-next-app` refuses non-empty folders, so scaffold elsewhere and copy in without overwriting docs:
```bash
cd ~/Progra/Projects/builderday/drAIve
npx create-next-app@latest /private/tmp/draive-scaffold --ts --eslint --tailwind --app --src-dir=false --import-alias "@/*" --use-npm --yes --skip-install --disable-git
rsync -a --ignore-existing /private/tmp/draive-scaffold/ . && rm -rf /private/tmp/draive-scaffold
cat .gitignore   # make sure .env*.local and node_modules are ignored (scaffold's lines may need appending)
npm install && npm run build
git add -A && git commit -m "chore: scaffold next app" && git push
```
Supabase: create the project (`supabase projects create` or the dashboard), put the URL and publishable key in `.env.local`, add `lib/supabase/client.ts` + `server.ts` (`@supabase/supabase-js`, `@supabase/ssr`), `supabase init`, first migration. Commit. Deploy the skeleton early (`npx vercel --prod`, env vars set in Vercel) so the deploy path is proven before features exist.

## 2. Plan the split
- Fill `docs/agents/contracts.md` **before** spawning: tables/columns/RLS, routes, shared component names, env vars, and a file-ownership table.
- 2–4 tasks, split by **feature folder**, not by layer. Good: `feat/feed`, `feat/upload`, `feat/live-presence`. Bad: "frontend" vs "backend".
- DB schema: do it yourself in the scaffold, or give it to exactly one task that merges first.
- Each task gets `docs/tasks/<slug>.md` + a BOARD row + a port (3001, 3002, …). Commit to `main` before spawning so worktrees inherit them.

## 3. Spawn builders (Forge)
Parallel, non-blocking: one `spawn_codex` per task.
```
mcp__forge__spawn_codex {
  cwd: "/Users/pc/Progra/Projects/builderday/<app>",
  worktree: true, branch: "feat/<slug>",
  oneShot: true,
  name: "<slug>", tags: ["builder"],
  prompt: <TASK PROMPT below>
}
```
Immediately after: `cp .env.local ../<app>-<slug>/` (the worktree has no env file).
Monitor: `list_terminals {tag:"builder"}`, `read_multiple {ids:[…]}`, `wait_for {id, waitForExit:true, timeout}`, `subscribe_events`.
Steer a live interactive session: `write_terminal`. Kill a stuck one: `close_terminal`.
Use `delegate_task` only for a single quick job you're willing to wait on (it blocks you).

### TASK PROMPT template
```
You are a builder agent. Read AGENTS.md first, then docs/agents/contracts.md and docs/tasks/<slug>.md.
Your task: <one-sentence goal>.
You own ONLY: <paths>. Do not edit anything else.
Dev server port: <port>.
Steps: npm install → implement → commit after each working step (Conventional Commits) →
npm run lint && npx tsc --noEmit && npm run build → run the app and do the acceptance checks in a browser
(docs/agents/verification.md) → stop the dev server → reply with the report format from AGENTS.md.
Do not push. Do not merge. If blocked > 5 minutes, stop and report STATUS: blocked with the reason.
```

## 4. Review → verify → PR → merge (one at a time)
In the finished builder's worktree:
```bash
git log --oneline main..HEAD          # real commits?
git diff --stat main...HEAD           # stayed in its lane?
git rebase main && npm run build      # if main moved
```
Verify with Claude in Chrome (`verification.md` step 3). Then:
```bash
git push -u origin feat/<slug>
gh pr create --base main --fill       # edit body to match .github/pull_request_template.md
gh pr merge --merge --delete-branch   # merge commit, never squash
cd ../<app> && git pull && git worktree remove ../<app>-<slug>
```
Update `docs/tasks/BOARD.md`, redeploy, check the public URL.

## 5. Submission (minute ~45–50, the human does it)
Before telling the human to submit: the main feature works on the **public URL**; `<title>`, meta description and favicon are set and descriptive; the landing page explains the app in one glance; the repo is public with many commits. Then the human submits at supabase.com/builderday (URL + repo + Supabase project).

## 6. Endgame
- Minute 60: leaderboard goes live; only ship small, safe polish.
- Minute 85: freeze. Prepare the 3-minute live demo path (one happy path, real data).
- `close_group {tag:"builder"}` and clean up worktrees at the end.
