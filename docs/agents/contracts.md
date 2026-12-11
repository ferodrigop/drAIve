# Contracts: drAIve

## App in one sentence
A browser 3D driving simulator (Spanish default, EN toggle) that teaches how to cruise a road: turn signals, speed limits, lanes, stop signs/lights. Two modes: **Aprender** (guided coach, no score) and **Práctica** (no hints, scored, saved to a live leaderboard).

## Stack
Next.js 16 (App Router, read `node_modules/next/dist/docs/` if unsure), React 19, Tailwind, three + @react-three/fiber + @react-three/drei, zustand, @supabase/ssr. Low-poly boxes are fine. It must work, not look perfect.

## Supabase (project ref eywvnvvaghvpesundhos): Database + Realtime
Table `public.attempts` (already migrated; see `supabase/migrations/`): nickname, mode('learn'|'practice'), score 0-100, signals_ok, signals_missed, speeding, lane_departures, stops_ok, stops_missed, duration_s, lang, created_at. RLS: anyone select/insert. In `supabase_realtime` publication.
Realtime Presence channel name: `drivers-online`.

## Shared modules (import, never redefine)
| Path | What | Owner |
|---|---|---|
| `lib/sim/state.ts` | `useSim` zustand store + types (`SimState`, `SimEvent`, `CameraMode`, …) | coordinator |
| `lib/supabase/client.ts` | `createClient()` browser | coordinator |
| `lib/attempts/save.ts` | `saveAttempt(result)` | coordinator |

## Routes
| Route | Purpose | Owner |
|---|---|---|
| `/` | Landing: what drAIve is in one glance, big "Empezar a manejar" → `/drive`, live leaderboard, drivers online | task `landing` |
| `/drive` | The simulator + lesson HUD | task `sim` (page), `lesson` (HUD components) |

## File ownership
| Path | Owner |
|---|---|
| `components/sim/**`, `app/drive/**` | `sim` |
| `components/lesson/**`, `lib/i18n/**`, `lib/lesson/**` | `lesson` |
| `app/page.tsx`, `components/landing/**`, `components/leaderboard/**`, `public/icon.svg` | `landing` |
| `app/layout.tsx`, `lib/sim/**`, `lib/supabase/**`, `lib/attempts/**`, `supabase/**`, `docs/**`, `package.json` | coordinator (ask in NOTES if you need a dependency) |

## Integration
`app/drive/page.tsx` (sim) renders `<Simulator />` full-screen and must render `<LessonHud />` from `@/components/lesson/LessonHud` on top **if that file exists**; until the lesson branch merges, the sim task creates a placeholder `components/lesson/LessonHud.tsx`? NO: instead the sim page leaves a clearly marked `{/* LESSON_HUD */}` slot; the coordinator wires it after merge.
