-- CoachHub · Fase 4: pizarras tácticas y sesiones guardadas, con RLS.

create table if not exists public.tool_documents (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('board', 'session')),
  name text not null check (char_length(name) between 1 and 80),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tool_documents_user_kind_idx on public.tool_documents (user_id, kind);

alter table public.tool_documents enable row level security;

create policy "tool_documents_select_own" on public.tool_documents
  for select using (auth.uid() = user_id);
create policy "tool_documents_insert_own" on public.tool_documents
  for insert with check (auth.uid() = user_id);
create policy "tool_documents_update_own" on public.tool_documents
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tool_documents_delete_own" on public.tool_documents
  for delete using (auth.uid() = user_id);
