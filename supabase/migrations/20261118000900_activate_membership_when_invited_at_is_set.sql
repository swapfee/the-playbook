-- GoTrue inserts the user row first and sets invited_at in a follow-up update, so the
-- insert-time check in create_default_app_membership never sees it for dashboard invites.
-- Activate the default (never explicitly revoked) membership when invited_at is first set.
create or replace function public.activate_membership_on_invite()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if old.invited_at is null and new.invited_at is not null then
    update public.app_memberships
    set status = 'active', updated_at = now()
    where user_id = new.id
      and status = 'revoked'
      and revoked_at is null;
  end if;
  return new;
end;
$function$;

drop trigger if exists activate_membership_on_invite on auth.users;
create trigger activate_membership_on_invite
after update of invited_at on auth.users
for each row
execute function public.activate_membership_on_invite();
