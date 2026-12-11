# Task board

Coordinator updates this on `main` whenever a status changes.
Status: `todo` → `building` → `review` (builder reported done) → `verified` (browser-checked by coordinator) → `merged` | `dropped`

| Slug | Branch | Port | Builder session | Status | PR | Notes |
|---|---|---|---|---|---|---|
| | | | | | | |
| sim | feat/sim | 3001 | sim | merged | #3 | committed by coordinator (codex sandbox couldn't write .git) |
| lesson | feat/lesson | 3002 | lesson | merged | #1 (via #3) | committed by coordinator (codex sandbox couldn't write .git) |
| landing | feat/landing | 3003 | landing | merged | #2 | committed by coordinator (codex sandbox couldn't write .git) |
