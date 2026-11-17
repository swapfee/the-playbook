begin;

create table public.app_memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'revoked' check (status in ('active', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.app_memberships enable row level security;
revoke all on table public.app_memberships from public, anon, authenticated;
grant select on table public.app_memberships to authenticated;

create policy "members can read their own membership"
  on public.app_memberships
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.create_default_app_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.app_memberships (user_id, status)
  values (new.id, 'revoked')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_default_app_membership() from public, anon, authenticated;

create trigger on_auth_user_created_app_membership
after insert on auth.users
for each row execute function public.create_default_app_membership();

commit;
