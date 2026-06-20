-- Alerta: citizen security map for Venezuela

create table if not exists events (
  id          uuid primary key default gen_random_uuid(),
  event_type  text not null check (event_type in ('robo','tiroteo','secuestro','accidente','protesta','falla_luz','falla_agua')),
  lat         double precision not null,
  lng         double precision not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  user_id     uuid references auth.users(id) on delete set null
);

-- Only show non-expired events
create index events_active_idx on events (expires_at) where expires_at > now();
create index events_location_idx on events (lat, lng);

-- RLS: anyone can read active events; authenticated users can insert
alter table events enable row level security;

create policy "public read active events"
  on events for select
  using (expires_at > now());

create policy "authenticated insert"
  on events for insert
  to authenticated
  with check (true);

-- Anonymous insert allowed (no account required to report)
create policy "anon insert"
  on events for insert
  to anon
  with check (true);

-- Family circles (private, parent only)
create table if not exists family_circles (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references auth.users(id) on delete cascade,
  child_name  text not null,
  code        text not null unique default upper(substring(gen_random_uuid()::text, 1, 8)),
  lat         double precision,
  lng         double precision,
  last_seen_at timestamptz,
  safe        boolean,
  created_at  timestamptz not null default now()
);

alter table family_circles enable row level security;

create policy "parent owns circles"
  on family_circles for all
  to authenticated
  using (parent_id = auth.uid())
  with check (parent_id = auth.uid());

-- Watched zones (diaspora / alert subscriptions)
create table if not exists watched_zones (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  label       text not null,
  lat         double precision not null,
  lng         double precision not null,
  radius_km   double precision not null default 2,
  created_at  timestamptz not null default now()
);

alter table watched_zones enable row level security;

create policy "user owns zones"
  on watched_zones for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Realtime: broadcast new events to all clients
alter publication supabase_realtime add table events;
