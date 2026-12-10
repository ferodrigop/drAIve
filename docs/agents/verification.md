# Verification: check it locally before it merges

**Rule: nothing merges into `main` until someone has used the feature in a real browser and seen it work.**
The builder checks first (self-check); the coordinator checks again before merging (gate).

## Step 1: automated (builder, in its worktree)
```bash
npm run lint && npx tsc --noEmit && npm run build
```
All three must pass. If the project has tests, run them too.

## Step 2: browser self-check (builder = Codex)
Codex has a browser plugin on this machine (Chrome or in-app browser via its `node_repl` MCP).
1. `PORT=<task port> npm run dev` (in the background).
2. Open `http://localhost:<port>/<route>` with the browser plugin.
3. Do the task's acceptance steps exactly (click, type, submit). Check that data really lands in Supabase (reload the page; it should persist).
4. Check the browser console for errors.
5. Stop the dev server. Report what you clicked and saw under `CHECKS: browser`.

**Fallback if the browser plugin is unavailable:** a headless Playwright script:
```bash
npx -y playwright@latest screenshot http://localhost:<port>/<route> /tmp/<slug>.png
```
or a small `node` script with `playwright` that does the clicks and prints page text and console errors. A screenshot alone is weak evidence; prefer driving the actual flow.

## Step 3: coordinator gate (Claude in Chrome)
Before `gh pr merge`, in the builder's worktree:
1. Start the dev server on the task's port (or use the Vercel preview URL if the PR has one).
2. Load the Chrome tools in **one** ToolSearch call:
   `select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__read_console_messages,mcp__claude-in-chrome__tabs_close_mcp`
3. `tabs_context_mcp` → `tabs_create_mcp` (own tab, never reuse the human's tabs) → navigate to the local URL.
4. Run the acceptance steps. Screenshot the result. `read_console_messages` with a pattern for errors.
5. Confirm persistence: reload, or check the row in Supabase (`supabase` CLI or dashboard).
6. Close your tab. Merge only if all acceptance checks pass; otherwise send the builder the failure (`write_terminal` to its Forge session) and wait.
- Don't trigger `alert()`/`confirm()` dialogs; they freeze the extension.
- Never enter real passwords. Use test accounts made for this app (Supabase Auth test users / magic links to the human's inbox, handled by the human).

## Step 4: after deploy (coordinator)
After each production deploy, open the **public URL** in Chrome and repeat the main flow once. This is what voters see.
Before the human submits: check `<title>`, meta description and favicon render correctly (they become the frozen preview).

## Acceptance checks: how to write them (in each task file)
Concrete, clickable, observable:
- ✅ "On `/`, type 'hello' in the input, press Send → message appears in the list within 1s; reload → still there."
- ❌ "Chat works."
