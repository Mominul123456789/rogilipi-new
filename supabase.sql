-- Fresh project only. Substitute actual owner UUID before running.
begin;
-- Replace ADMIN_UUID_HERE with the single Supabase Auth user UUID BEFORE execution.
create table if not exists public.rl_cases(id uuid primary key, created_at timestamptz not null default now(), payload jsonb not null);
create table if not exists public.rl_intake_limits(ip_hash text not null, hour_bucket timestamptz not null, count integer not null default 0, primary key(ip_hash,hour_bucket));
alter table public.rl_cases enable row level security;
alter table public.rl_intake_limits enable row level security;
grant usage on schema public to authenticated, service_role;
revoke all on public.rl_cases, public.rl_intake_limits from public, anon, authenticated;
grant select on public.rl_cases to authenticated;
drop policy if exists rl_admin_read on public.rl_cases;
create policy rl_admin_read on public.rl_cases for select to authenticated using ((select auth.uid())='ADMIN_UUID_HERE'::uuid and (select auth.jwt()->>'aal') in ('aal1','aal2'));
create or replace function public.rl_submit_case(p_id uuid,p_ip text,p_payload jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare n integer; bucket timestamptz:=date_trunc('hour',now());
begin
 if length(p_ip)<>64 or octet_length(p_payload::text)>60000 then return false; end if;
 if exists(select 1 from public.rl_cases where id=p_id) then return true; end if;
 insert into public.rl_intake_limits as l(ip_hash,hour_bucket,count) values(p_ip,bucket,1)
 on conflict(ip_hash,hour_bucket) do update set count=l.count+1 returning count into n;
 if n>5 then return false; end if;
 insert into public.rl_intake_limits as l(ip_hash,hour_bucket,count) values(repeat('0',64),bucket,1)
 on conflict(ip_hash,hour_bucket) do update set count=l.count+1 returning count into n;
 if n>300 then return false; end if;
 insert into public.rl_cases(id,payload) values(p_id,p_payload) on conflict(id) do nothing;
 return true;
end $$;
revoke all on function public.rl_submit_case(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.rl_submit_case(uuid,text,jsonb) to service_role;

commit;
