# Contracts: shared names every agent must use

Filled by the coordinator **before** spawning builders; updated only by the coordinator (on `main`).
Builders: if you need something not listed here, report it. Don't invent it.

## App in one sentence
_TBD_

## Supabase features used
- [ ] Database  - [ ] Auth  - [ ] Storage  - [ ] Realtime  - [ ] Edge Functions

## Database (source of truth: `supabase/migrations/`)
| Table | Columns (type) | RLS policy | Realtime? |
|---|---|---|---|
| _example_ `messages` | `id uuid pk`, `body text`, `user_id uuid → auth.users`, `created_at timestamptz` | read: all · insert: own | yes |

## Storage buckets
| Bucket | Public? | Path pattern | Who writes |
|---|---|---|---|

## Routes / pages
| Route | Purpose | Owner task |
|---|---|---|

## Shared modules (import, don't duplicate)
| Path | Exports | Owner |
|---|---|---|
| `lib/supabase/client.ts` | `createClient()` (browser) | coordinator |
| `lib/supabase/server.ts` | `createClient()` (server) | coordinator |

## Env vars (`.env.local`, never committed)
| Name | Where used | Browser-safe? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | clients | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `…ANON_KEY`) | clients | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | server only, if ever | **NO** |

## File ownership
| Path / glob | Owner (task slug or coordinator) |
|---|---|
| `app/layout.tsx`, `app/page.tsx` | coordinator (wires features in after merge) |
| `supabase/migrations/**` | coordinator or `<db task>` |
| `docs/**` | coordinator |
