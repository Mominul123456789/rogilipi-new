-- Run on staging first. Existing rl_cases must already exist.
BEGIN;
-- Run once in the existing Supabase project before deploying the updated code.
-- Non-destructive: original case payloads and permissions remain intact.
alter table public.rl_cases add column if not exists completed_at timestamptz;
create index if not exists rl_cases_pending_idx on public.rl_cases (created_at desc, id desc) where completed_at is null;
grant select, update (completed_at) on public.rl_cases to service_role;

-- TEST PROJECT FIRST. Additive migration; do not rerun fresh-install supabase.sql.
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

-- Additive migration; execute the bundled combined SQL on a test project first.
-- The server encrypts each patient group; no browser-accessible history table.
create table if not exists public.rl_patient_history (
 owner_id uuid not null references auth.users(id),
 group_key text not null check(group_key ~ '^[0-9a-f]{64}$'),
 revision uuid not null,
 cipher text not null check(length(cipher) between 40 and 1000100),
 completed boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(owner_id,group_key)
);
create table if not exists public.rl_history_deleted (
 owner_id uuid not null references auth.users(id),
 group_key text not null check(group_key ~ '^[0-9a-f]{64}$'),
 deleted_at timestamptz not null default now(),
 primary key(owner_id,group_key)
);
alter table public.rl_patient_history enable row level security;
alter table public.rl_history_deleted enable row level security;
revoke all on public.rl_patient_history,public.rl_history_deleted from public,anon,authenticated;
grant select on public.rl_patient_history,public.rl_history_deleted to service_role;
create or replace function public.rl_history_write(p_owner uuid,p_group text,p_expected uuid,p_revision uuid,p_cipher text,p_completed boolean,p_online uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare old_rev uuid; old_completed boolean;
begin
 if p_owner is null or p_group is null or p_group !~ '^[0-9a-f]{64}$' or p_revision is null or p_cipher is null or length(p_cipher) not between 40 and 1000100 or p_completed is null then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('rl-history:'||p_owner::text||':'||p_group,0));
 if exists(select 1 from public.rl_history_deleted where owner_id=p_owner and group_key=p_group) then return false; end if;
 select revision,completed into old_rev,old_completed from public.rl_patient_history where owner_id=p_owner and group_key=p_group;
 if old_rev is distinct from p_expected or (coalesce(old_completed,false) and not p_completed) then return false; end if;
 if p_online is not null then
  -- Update and archive in the same transaction. If either fails, neither commits.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_online::text,0));
  if not exists(select 1 from public.rl_cases where id=p_online) or exists(select 1 from public.rl_deleted_case_ids where id=p_online) then return false; end if;
  if p_completed then update public.rl_cases set completed_at=coalesce(completed_at,now()) where id=p_online; end if;
 end if;
 insert into public.rl_patient_history(owner_id,group_key,revision,cipher,completed) values(p_owner,p_group,p_revision,p_cipher,p_completed)
 on conflict(owner_id,group_key) do update set revision=excluded.revision,cipher=excluded.cipher,completed=excluded.completed,updated_at=now();
 return true;
end $$;
revoke all on function public.rl_history_write(uuid,text,uuid,uuid,text,boolean,uuid) from public,anon,authenticated;
grant execute on function public.rl_history_write(uuid,text,uuid,uuid,text,boolean,uuid) to service_role;
-- Preserve existing permanent-delete rules. Never resurrect an unsynced deleted case;
-- archived groups are protected from permanent deletion just like the encrypted vault.
create or replace function public.rl_history_guard_delete(p_owner uuid,p_group text,p_ids uuid[],p_related text[])
returns boolean language plpgsql security definer set search_path='' as $$
declare k text;
begin
 if p_owner is null or p_group is null or p_group !~ '^[0-9a-f]{64}$' then return false; end if;
 for k in select distinct unnest(array_append(coalesce(p_related,array[]::text[]),p_group)) order by 1 loop
  if k is null or k !~ '^[0-9a-f]{64}$' then return false; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('rl-history:'||p_owner::text||':'||k,0));
  if exists(select 1 from public.rl_patient_history where owner_id=p_owner and group_key=k) then return false; end if;
 end loop;
 if not public.rl_permanently_delete_cases(p_ids) then return false; end if;
 insert into public.rl_history_deleted(owner_id,group_key) values(p_owner,p_group) on conflict do nothing;
 return true;
end $$;
revoke all on function public.rl_history_guard_delete(uuid,text,uuid[],text[]) from public,anon,authenticated;
grant execute on function public.rl_history_guard_delete(uuid,text,uuid[],text[]) to service_role;
COMMIT;
