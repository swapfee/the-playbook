alter table public.app_memberships add column revoked_at timestamptz;
update public.app_memberships set revoked_at = updated_at where status = 'revoked' and revoked_at is null;
