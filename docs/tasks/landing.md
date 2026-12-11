# Task: landing (feat/landing) · port 3003
Goal: a landing page that explains drAIve in 3 seconds + live leaderboard + drivers online (Supabase Database + Realtime).
Owns: app/page.tsx, components/landing/**, components/leaderboard/**, public/icon.svg
Build:
- Hero (Spanish): "drAIve: Aprendé a manejar en 3D, desde tu navegador." Subtitle explaining Aprender vs Práctica. Big CTA "Empezar a manejar" → /drive. 3 feature bullets (direccionales, velocidad, altos y semáforos) + "Próximamente: examen de licencia de El Salvador, partes del carro en 3D, motos y camiones".
- `<Leaderboard />`: top 10 Práctica attempts by score from `attempts` (createClient from lib/supabase/client.ts), auto-updates via Realtime postgres_changes INSERT on `attempts`.
- `<DriversOnline />`: Realtime Presence on channel `drivers-online`, shows "N conductores en línea". Export it so /drive can also mount it later.
- `public/icon.svg`: simple steering-wheel or car icon (Next picks up app icon only from app/; just create public/icon.svg and NOTE it; coordinator wires the icon).
- Dark, clean, mobile-friendly Tailwind. Low effort visuals are fine.
Acceptance: http://localhost:3003/ shows hero + CTA; leaderboard lists rows (insert one with saveAttempt from the browser console or a temporary call, then delete that call) and a new insert appears live without reload; two tabs → "2 conductores en línea".
