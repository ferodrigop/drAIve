# Environment: what's installed and how it's wired

Machine: macOS, user `pc`, shell zsh. Workspace root: `/Users/pc/Progra`. Verified 2026-12-10.

| Tool | Version / location | Auth | Notes |
|---|---|---|---|
| Claude Code | 2.1.341, `~/.local/bin/claude` | claude.ai account | Coordinator. Has Claude in Chrome (`mcp__claude-in-chrome__*`). |
| Codex CLI | 0.144.5, via nvm (`~/.nvm/versions/node/v24.14.1/bin/codex`) | ChatGPT login | Builder. Has a browser plugin (Chrome / in-app browser via `node_repl`). If it says "access token could not be refreshed": `codex logout && codex login`. `codex login status` can say "Logged in" while the token is dead; test with a real `codex exec`. |
| Forge | `forge-terminal-mcp` 0.9.0, `~/.bun/bin/forge` | n/a | Daemon at `http://127.0.0.1:3141`. Dashboard there too. |
| Supabase CLI | 3.6.0 (Homebrew) | `supabase login` done | No projects existed before the event. |
| GitHub CLI | `gh` | account `ferodrigop` | Coordinator pushes, creates repos/PRs. |
| Node / Bun | Node 24.14.1, Bun | n/a | |
| Vercel CLI | **not installed** | n/a | Use `npx vercel` (login: `npx vercel login`, interactive, the human runs it). |

## Forge
- Registered with Claude Code at **user scope**: `claude mcp add --transport http -s user forge http://127.0.0.1:3141/mcp`. New Claude sessions get `mcp__forge__*` tools; a running session won't until restarted.
- Daemon: `forge status` · `forge start -d` · `forge stop`. If tools fail, check the daemon first.
- Settings: `~/.forge/settings.json` (backup of original: `settings.json.bak`). maxSessions 100.
- **Codex override (important).** Forge's built-in Codex agent ran `codex exec "<prompt>"` with no flags. That (a) fails outside a trusted git repo and (b) runs read-only, so Codex can't write files. Overridden in `~/.forge/settings.json` → `agents.codex`:
  - oneshot: `codex exec --skip-git-repo-check -s workspace-write -c sandbox_workspace_write.network_access=true "{prompt}"`
  - interactive: `codex -a never -s workspace-write -c sandbox_workspace_write.network_access=true`
  - Effect: Codex can write only inside its cwd (the worktree), has network (npm install works), and never pauses for approval (a paused builder would block forever).
  - Revert: `cp ~/.forge/settings.json.bak ~/.forge/settings.json && forge stop && forge start -d`.
- Verified: delegated "create add.js + test, run node --test" → completed in ~20s, tests pass. Codex **can `git commit` inside a worktree** (tested). It **cannot push** (no GitHub creds in sandbox); the coordinator pushes.

## Forge worktree behaviour
`spawn_codex` / `spawn_agent` / `delegate_task` with `worktree: true, branch: "feat/x"` runs `git worktree add <parent>/<repo>-<last branch segment> -b feat/x` from the repo at `cwd`.
Example: repo `~/Progra/Projects/builderday/gigmap`, branch `feat/map-view` → worktree `~/Progra/Projects/builderday/gigmap-map-view`.
Use unique last segments (`feat/map` and `fix/map` would collide).

## Gotchas
- **`.env.local` is gitignored → new worktrees don't have it.** Copy it in before spawning: `cp .env.local ../<repo>-<slug>/`.
- **`node_modules` is per worktree.** Each builder runs `npm install` (or `bun install`) first; it costs about 20–60s.
- **Dev server ports collide.** Each worktree uses its own port: main 3000, builders 3001, 3002… (`PORT=3001 npm run dev` / `next dev -p 3001`). Put the port in the task file.
- `delegate_task` in oneshot mode **blocks the coordinator** until done. For parallel work use `spawn_codex` with `oneShot: true` for each task, then `wait_for` / `read_multiple`.
- The n8n MCP server is misconfigured (ENDPOINT_NOT_FOUND). Ignore it; it's not needed.
- No `timeout` command on macOS; don't use it in scripts.
- **SSH push to GitHub fails from agent shells.** This repo's `origin` uses HTTPS (`https://github.com/ferodrigop/drAIve.git`) and repo-level credential helpers set to `""` then `!gh auth git-credential`. The empty entry is required: without it the global macOS Keychain helper answers first with a different GitHub account and the push gets 403. Keep it that way; set the same in any fresh clone.

## This project
- Repo: https://github.com/ferodrigop/drAIve (public). Main checkout: `~/Progra/Projects/builderday/drAIve`. Worktrees: `~/Progra/Projects/builderday/drAIve-<slug>`.
- **Codex builders could NOT commit in worktrees during the event**: the sandbox blocks writes to `<repo>/.git/worktrees/*/index.lock` (outside the worktree). The coordinator committed their work in logical pieces. Fix for next time (needs the owner's approval since it widens Codex's sandbox): add `-c 'sandbox_workspace_write.writable_roots=["<repo>/.git"]'` to the Codex args in `~/.forge/settings.json`. (The earlier "commit works" test ran in /tmp, which is writable by default, so it missed this.)
- **Vercel Hobby team blocks deploys whose commit author's GitHub isn't linked to the Vercel account.** Fixed by linking GitHub `ferodrigop` in Vercel → Account → Authentication.
- **Pre-seed worktrees** (`git worktree add`, `cp -c -R node_modules`, copy `.env.local`) and spawn Codex with `cwd` = that path: skips npm installs (Codex can't write `~/.npm` either).
