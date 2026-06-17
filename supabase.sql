create extension if not exists "pgcrypto";

create table if not exists public.mirror_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  kind text not null check (
    kind in (
      'chat_messages',
      'ai_profile',
      'interest_analysis',
      'self_profile',
      'mirror_card',
      'cognitive_gap',
      'match_result'
    )
  ),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind)
);

create index if not exists mirror_profiles_user_id_idx on public.mirror_profiles (user_id);

alter table public.mirror_profiles enable row level security;

-- Demo policy: users are expected to write only rows with their own auth uid as user_id.
-- If you use anonymous local-only mode, keep Supabase disabled and rely on localStorage.
create policy "Users can read their own mirror profiles"
  on public.mirror_profiles
  for select
  using (auth.uid()::text = user_id);

create policy "Users can insert their own mirror profiles"
  on public.mirror_profiles
  for insert
  with check (auth.uid()::text = user_id);

create policy "Users can update their own mirror profiles"
  on public.mirror_profiles
  for update
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists mirror_profiles_set_updated_at on public.mirror_profiles;
create trigger mirror_profiles_set_updated_at
before update on public.mirror_profiles
for each row
execute function public.set_updated_at();
