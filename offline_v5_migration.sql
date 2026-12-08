-- Optional additive migration, test project first. Does not alter existing rl_cases or policies.
begin;
create table if not exists public.rl_offline_records (
 id uuid primary key, record_id uuid not null, owner_id uuid not null references auth.users(id),
 salt text not null check(length(salt)=24), iv text not null check(length(iv)=16),
 cipher text not null check(length(cipher) between 24 and 240024), created_at timestamptz not null default now()
);
alter table public.rl_offline_records enable row level security;
revoke all on public.rl_offline_records from public, anon, authenticated;
grant select, insert on public.rl_offline_records to authenticated;
drop policy if exists rl_v5_read_own on public.rl_offline_records;
create policy rl_v5_read_own on public.rl_offline_records for select to authenticated using (auth.uid()=owner_id);
drop policy if exists rl_v5_insert_own on public.rl_offline_records;
create policy rl_v5_insert_own on public.rl_offline_records for insert to authenticated with check (auth.uid()=owner_id);
commit;
