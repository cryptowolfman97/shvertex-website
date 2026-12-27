-- Lets the signed-in owner manage data from admin.html. Run once in the Supabase SQL Editor.
create or replace function public.shv_is_web_admin() returns boolean language sql stable as
$$ select lower(coalesce(auth.jwt()->>'email','')) = 'ceo.shvertex@gmail.com' $$;
do $$ declare t text; begin
  foreach t in array array['apps','shv_requests','client_requests','profiles','shv_certs','shv_trials','shv_plans','site_settings'] loop
    if exists (select 1 from pg_class where oid = to_regclass('public.'||t) and relrowsecurity) then
      execute format('drop policy if exists shv_web_admin on public.%I', t);
      execute format('create policy shv_web_admin on public.%I for all to authenticated using (public.shv_is_web_admin()) with check (public.shv_is_web_admin())', t);
      execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;
-- The old website schema let ANY signed-in customer write these. Remove that.
drop policy if exists settings_admin_write on public.site_settings;
do $$ begin if to_regclass('public.products') is not null then
  drop policy if exists products_admin_all on public.products; end if; end $$;
-- Tables listed here have row level security OFF (left unchanged; send me this list).
select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity;
-- Check: any other write policy open to every signed-in user should be removed.
select tablename, policyname, cmd, roles, qual from pg_policies where schemaname='public' order by 1,2;
