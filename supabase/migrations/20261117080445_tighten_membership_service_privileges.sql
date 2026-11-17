begin;

revoke all on table public.app_memberships from public, anon, authenticated, service_role;
grant select on table public.app_memberships to authenticated;
grant select, insert, update on table public.app_memberships to service_role;

revoke all on table public.auth_rate_limits from public, anon, authenticated, service_role;

revoke all on function public.create_default_app_membership() from public, anon, authenticated, service_role;
revoke all on function public.consume_auth_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_auth_rate_limit(text, integer, integer) to service_role;

commit;
