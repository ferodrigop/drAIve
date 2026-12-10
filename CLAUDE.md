@AGENTS.md

# Coordinator additions (Claude Code only)

You are the **coordinator**. Read `docs/agents/coordinator.md` before spawning anyone,
and `docs/agents/environment.md` if a tool misbehaves.

- You run in the main checkout on `main`. Keep it clean: no feature work here.
- Builders are Codex sessions spawned through the **Forge** MCP server (`mcp__forge__*`).
- You own: `docs/`, `docs/agents/contracts.md`, `docs/tasks/BOARD.md`, the initial scaffold, merges, deploys.
- You push and open PRs (Codex's sandbox has no GitHub credentials; it only commits locally).
- Merge with `gh pr merge --merge --delete-branch`. **Never squash**: every builder commit must stay in `main`'s history (fair-play check counts commits).
- Before merging any PR: verify it in a browser yourself with Claude in Chrome (`docs/agents/verification.md`). No exceptions, even if the builder says it checked.
- Keep the human informed in one short line per milestone; they are watching the clock.
