-- TEST PROJECT FIRST. Additive migration; do not rerun fresh-install supabase.sql.
begin;
create table if not exists public.rl_deleted_case_ids(id uuid primary key, deleted_at timestamptz not null default now());
alter table public.rl_deleted_case_ids enable row level security;
revoke all on public.rl_deleted_case_ids from public, anon, authenticated;
-- Serialize inserts and deletes by exact case ID to prevent delayed re-submission.
create or replace function public.rl_guard_deleted_case() returns trigger language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if tg_table_name='rl_cases' then target:=new.id; else target:=new.record_id; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(target::text, 0));
 if exists(select 1 from public.rl_deleted_case_ids where id=target) then raise exception 'Case permanently deleted' using errcode='23514'; end if;
 return new;
end $$;
revoke all on function public.rl_guard_deleted_case() from public, anon, authenticated;
drop trigger if exists rl_deleted_case_guard on public.rl_cases;
create trigger rl_deleted_case_guard before insert or update on public.rl_cases for each row execute function public.rl_guard_deleted_case();
do $$ begin
 if to_regclass('public.rl_offline_records') is not null then
 execute 'drop trigger if exists rl_deleted_case_guard on public.rl_offline_records';
 execute 'create trigger rl_deleted_case_guard before insert or update on public.rl_offline_records for each row execute function public.rl_guard_deleted_case()';
 end if;
end $$;
create or replace function public.rl_permanently_delete_cases(p_ids uuid[]) returns boolean language plpgsql security definer set search_path='' as $$
declare target uuid; protected boolean;
begin
 if p_ids is null or cardinality(p_ids)>150 or array_position(p_ids,null) is not null then return false; end if;
 for target in select distinct unnest(p_ids) order by 1 loop
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(target::text,0));
 if to_regclass('public.rl_offline_records') is not null then
 execute 'select exists(select 1 from public.rl_offline_records where record_id=$1)' into protected using target;
 if protected then return false; end if;
 end if;
 end loop;
 insert into public.rl_deleted_case_ids(id) select distinct unnest(p_ids) on conflict do nothing;
 delete from public.rl_cases where id=any(p_ids);
 return true;
end $$;
revoke all on function public.rl_permanently_delete_cases(uuid[]) from public, anon, authenticated;
grant execute on function public.rl_permanently_delete_cases(uuid[]) to service_role;
commit;
