-- CoachHub · Fase 8: analítica con consentimiento, valoraciones y ejercicios compartidos (moderados).

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) <= 40),
  props jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);
alter table public.analytics_events enable row level security;
-- Cualquiera puede insertar (anónimo o con su propio id); nadie puede leer desde el cliente.
create policy "analytics_insert" on public.analytics_events
  for insert with check (user_id is null or auth.uid() = user_id);

create table if not exists public.exercise_ratings (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_path text not null,
  stars smallint not null check (stars between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, exercise_path)
);
alter table public.exercise_ratings enable row level security;
create policy "ratings_select_all" on public.exercise_ratings for select using (true);
create policy "ratings_insert_own" on public.exercise_ratings
  for insert with check (auth.uid() = user_id);
create policy "ratings_update_own" on public.exercise_ratings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ratings_delete_own" on public.exercise_ratings for delete using (auth.uid() = user_id);

create or replace view public.exercise_rating_summary as
  select exercise_path, round(avg(stars)::numeric, 2) as average, count(*) as votes
  from public.exercise_ratings group by exercise_path;

create table if not exists public.shared_exercises (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  data jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reports int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.shared_exercises enable row level security;
-- Se ve lo aprobado y lo propio; solo un moderador (claim app_role = 'moderator') cambia el estado.
create policy "shared_select" on public.shared_exercises
  for select using (status = 'approved' or auth.uid() = user_id
    or (auth.jwt() -> 'app_metadata' ->> 'app_role') = 'moderator');
create policy "shared_insert_own" on public.shared_exercises
  for insert with check (auth.uid() = user_id and status = 'pending');
create policy "shared_update_own_pending" on public.shared_exercises
  for update using (auth.uid() = user_id and status = 'pending')
  with check (auth.uid() = user_id and status = 'pending');
create policy "shared_moderate" on public.shared_exercises
  for update using ((auth.jwt() -> 'app_metadata' ->> 'app_role') = 'moderator');
create policy "shared_delete_own" on public.shared_exercises for delete using (auth.uid() = user_id);