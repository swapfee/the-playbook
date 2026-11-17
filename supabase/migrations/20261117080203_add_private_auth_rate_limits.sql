begin;

create table public.auth_rate_limits (
  bucket_hash text primary key check (bucket_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  attempt_count integer not null check (attempt_count > 0),
  updated_at timestamptz not null default now()
);

alter table public.auth_rate_limits enable row level security;
revoke all on table public.auth_rate_limits from public, anon, authenticated;
grant select, insert, update on table public.auth_rate_limits to service_role;

create function public.consume_auth_rate_limit(
  p_bucket_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt_count integer;
begin
  if p_bucket_hash !~ '^[a-f0-9]{64}$' or p_limit < 1 or p_limit > 100 or p_window_seconds < 1 or p_window_seconds > 86400 then
    return false;
  end if;

  insert into public.auth_rate_limits as existing (
    bucket_hash,
    window_started_at,
    attempt_count,
    updated_at
  )
  values (p_bucket_hash, now(), 1, now())
  on conflict (bucket_hash) do update
    set window_started_at = case
          when existing.window_started_at + make_interval(secs => p_window_seconds) <= now() then now()
          else existing.window_started_at
        end,
        attempt_count = case
          when existing.window_started_at + make_interval(secs => p_window_seconds) <= now() then 1
          else existing.attempt_count + 1
        end,
        updated_at = now()
  returning attempt_count into v_attempt_count;

  return v_attempt_count <= p_limit;
end;
$$;

revoke all on function public.consume_auth_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_auth_rate_limit(text, integer, integer) to service_role;

commit;
