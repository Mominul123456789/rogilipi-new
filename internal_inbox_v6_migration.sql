-- Run once in the existing Supabase project before deploying the updated code.
-- Non-destructive: original case payloads and permissions remain intact.
alter table public.rl_cases add column if not exists completed_at timestamptz;
create index if not exists rl_cases_pending_idx on public.rl_cases (created_at desc, id desc) where completed_at is null;
grant select, update (completed_at) on public.rl_cases to service_role;
