# Task: lesson (feat/lesson) · port 3002
Goal: the teaching layer: coach + two modes + report card, ES default with EN toggle.
Owns: components/lesson/**, lib/i18n/**, lib/lesson/**
Reads `useSim` (lib/sim/state.ts). Does NOT render the 3D scene; to test, make `app/lesson-preview/page.tsx`?? NO (not your lane). Instead test with a tiny dev-only harness inside components/lesson/ (e.g. `LessonHud` accepts no props and works with whatever is in the store; drive the store via buttons in a `DebugPanel.tsx` you can mount temporarily from a story-like page under components/lesson/__preview__ and render via `npx next dev`… simplest: export `<LessonHud />` and verify by writing store values in the browser console).
Build:
- `<LessonHud />` overlay (absolute, pointer-events only on its buttons):
  - Start screen: choose mode **Aprender** (guided) / **Práctica** (scored), nickname input (for Práctica), ES/EN toggle. Sets `mode`, `lang`, `running`.
  - Aprender: coach card that tells what to do BEFORE it happens using `segment.upcoming` + `distanceToNext` (e.g. "En 50 m girás a la derecha: activá la direccional derecha (E)", "Alto adelante: detenete por completo", "Límite 40 km/h: bajá la velocidad"), and immediate friendly feedback on each SimEvent (✅/⚠️). Key legend (W/S/A/D, Q/E, C).
  - Práctica: no hints, only a running score; on `lap_complete` (or a "Terminar" button) compute score 0-100 from events and show a report card (signals ok/missed, speeding, lane departures, stops ok/missed, time) with "Guardar en el ranking" → `saveAttempt()` from lib/attempts/save.ts, and "Otra vez".
- `lib/lesson/score.ts`: pure function events → counts + score. `lib/i18n/strings.ts`: ES/EN strings.
Acceptance: render `<LessonHud />` (temporarily from a scratch page you do NOT commit, or by verifying in the merged app); switching ES/EN changes all text; Práctica report card saves a row (check: reload / Supabase).
