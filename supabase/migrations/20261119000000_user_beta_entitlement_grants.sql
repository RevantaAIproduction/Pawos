-- Time-limited, user-scoped beta plan grants. These are not billing or subscription records.
create table if not exists public.user_beta_entitlement_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tier text not null check (tier in ('pro', 'proMax')),
  reason text not null check (length(btrim(reason)) between 1 and 500),
  granted_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete restrict,
  check (expires_at > created_at),
  check ((revoked_at is null) = (revoked_by is null))
);

create index if not exists user_beta_entitlement_grants_active_idx
  on public.user_beta_entitlement_grants (user_id, expires_at desc)
  where revoked_at is null;

alter table public.user_beta_entitlement_grants enable row level security;
revoke all on public.user_beta_entitlement_grants from public, anon, authenticated;
grant select, insert, update on public.user_beta_entitlement_grants to service_role;

-- Clients can ask only for their own currently effective grant. Admin write access remains
-- exclusively in authenticated server routes after the existing pawos_is_build_admin check.
create or replace function public.get_my_beta_entitlement()
returns table (tier text, expires_at timestamptz)
language sql
stable
security definer
set search_path = public, auth
as $$
  select g.tier, g.expires_at
  from public.user_beta_entitlement_grants g
  where g.user_id = auth.uid()
    and auth.uid() is not null
    and g.revoked_at is null
    and g.expires_at > now()
  order by g.created_at desc
  limit 1;
$$;

revoke all on function public.get_my_beta_entitlement() from public, anon;
grant execute on function public.get_my_beta_entitlement() to authenticated;
