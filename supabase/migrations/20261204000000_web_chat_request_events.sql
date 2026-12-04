-- Truthful, durable activity records for PawOS Web chat. These are not model-generated plans:
-- they record only server transitions that actually happened for a claimed request.
create table if not exists public.web_chat_request_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id text not null,
  stage text not null check (stage in ('accepted', 'generating', 'saving', 'completed', 'failed')),
  detail text,
  created_at timestamptz not null default now(),
  foreign key (user_id, request_id) references public.web_chat_requests(user_id, request_id) on delete cascade
);

create index if not exists web_chat_request_events_lookup_idx
  on public.web_chat_request_events (user_id, request_id, id);

alter table public.web_chat_request_events enable row level security;
drop policy if exists web_chat_request_events_select_own on public.web_chat_request_events;
create policy web_chat_request_events_select_own on public.web_chat_request_events
  for select using (user_id = auth.uid());

-- No client write policy: only PawOS Web's server role writes activity events.
revoke all on public.web_chat_request_events from public, anon, authenticated;
grant select on public.web_chat_request_events to authenticated;
grant all on public.web_chat_request_events to service_role;
