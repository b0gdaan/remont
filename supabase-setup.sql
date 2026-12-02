-- Выполнить в Supabase: SQL Editor → New query → Run.
-- Замените два email на свои (того, кто будет входить на сайт).
create table if not exists public.remont_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.remont_state enable row level security;

drop policy if exists "family only" on public.remont_state;
create policy "family only" on public.remont_state
  for all to authenticated
  using ((auth.jwt() ->> 'email') in ('EMAIL_1@example.com', 'EMAIL_2@example.com'))
  with check ((auth.jwt() ->> 'email') in ('EMAIL_1@example.com', 'EMAIL_2@example.com'));
