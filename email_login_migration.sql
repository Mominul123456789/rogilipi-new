begin;
drop policy if exists rl_admin_read on public.rl_cases;
create policy rl_admin_read on public.rl_cases
for select to authenticated
using (
  (select auth.uid()) = 'ADMIN_UUID_HERE'::uuid
  and (select auth.jwt()->>'aal') in ('aal1','aal2')
);
commit;
