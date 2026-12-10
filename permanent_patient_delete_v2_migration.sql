-- Run only after the existing Rogilipi_Cloud_History_Setup.sql and offline migration.
-- Staging first. This migration installs a function; it does not delete any data itself.
-- Only invoke after a doctor reauthenticates and confirms the exact patient; check retention policy.
BEGIN;
create or replace function public.rl_history_purge_patient_v2(p_owner uuid,p_ids uuid[],p_expected jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare k text; target uuid; actual uuid; wanted uuid; grp text[];
begin
 if p_owner is null or p_ids is null or cardinality(p_ids)>150 or array_position(p_ids,null) is not null or p_expected is null or jsonb_typeof(p_expected)<>'object' then return false; end if;
 select array_agg(key order by key) into grp from jsonb_object_keys(p_expected) as keys(key);
 if grp is null or cardinality(grp)>151 then return false; end if;
 -- Match the lock order of history_write (group before case). Compare every revision under lock.
 foreach k in array grp loop
  if k !~ '^[0-9a-f]{64}$' then return false; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('rl-history:'||p_owner::text||':'||k,0));
  wanted := (p_expected->>k)::uuid;
  select revision into actual from public.rl_patient_history where owner_id=p_owner and group_key=k;
  if actual is distinct from wanted then return false; end if;
 end loop;
 for target in select distinct unnest(p_ids) order by 1 loop
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(target::text,0));
 end loop;
 -- The current deployment uses one configured doctor. Never delete another owner's vault copies.
 if to_regclass('public.rl_offline_records') is not null then
  if exists(select 1 from public.rl_offline_records where record_id=any(p_ids) and owner_id<>p_owner) then return false; end if;
 end if;
 -- Tombstone exact case IDs and every linked encrypted history key before deleting.
 insert into public.rl_deleted_case_ids(id) select distinct unnest(p_ids) on conflict do nothing;
 insert into public.rl_history_deleted(owner_id,group_key) select p_owner,unnest(grp) on conflict do nothing;
 if to_regclass('public.rl_offline_records') is not null then
  delete from public.rl_offline_records where owner_id=p_owner and record_id=any(p_ids);
 end if;
 delete from public.rl_patient_history where owner_id=p_owner and group_key=any(grp);
 delete from public.rl_cases where id=any(p_ids);
 return true;
end $$;
revoke all on function public.rl_history_purge_patient_v2(uuid,uuid[],jsonb) from public,anon,authenticated;
grant execute on function public.rl_history_purge_patient_v2(uuid,uuid[],jsonb) to service_role;
COMMIT;
