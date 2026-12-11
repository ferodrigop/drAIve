-- Lesson attempts + leaderboard. Public nickname-based, no auth (MVP).
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 24),
  mode text not null check (mode in ('learn','practice')),
  score int not null check (score between 0 and 100),
  signals_ok int not null default 0,
  signals_missed int not null default 0,
  speeding int not null default 0,
  lane_departures int not null default 0,
  stops_ok int not null default 0,
  stops_missed int not null default 0,
  duration_s int not null default 0,
  lang text not null default 'es',
  created_at timestamptz not null default now()
);
alter table public.attempts enable row level security;
create policy "anyone can read attempts" on public.attempts for select using (true);
create policy "anyone can insert attempts" on public.attempts for insert with check (true);
create index attempts_score_idx on public.attempts (score desc, created_at desc);
alter publication supabase_realtime add table public.attempts;
