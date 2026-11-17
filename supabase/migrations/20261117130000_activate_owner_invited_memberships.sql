-- Owner-created invitations (admin API or Supabase dashboard "Invite user") set
-- auth.users.invited_at on insert. Public signups cannot set it, so they stay revoked.
-- The trigger only fires on insert, so existing revoked users are never reactivated.
create or replace function public.create_default_app_membership()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  insert into public.app_memberships (user_id, status)
  values (
    new.id,
    case when new.invited_at is not null then 'active' else 'revoked' end
  )
  on conflict (user_id) do nothing;
  return new;
end;
$function$;
