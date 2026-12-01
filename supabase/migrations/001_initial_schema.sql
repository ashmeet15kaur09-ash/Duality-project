-- ============================================================================
-- Paths Crossed — Initial PostgreSQL / Supabase Schema & Row Level Security
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) >= 3 and username ~ '^[a-zA-Z0-9_]+$'),
  full_name text not null default '',
  avatar_url text,
  bio text,
  privacy_level text not null default 'connections_only'
    check (privacy_level in ('private', 'connections_only', 'public')),
  invite_code text unique not null default ('RED-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_username on public.profiles (lower(username));
create index if not exists idx_profiles_invite_code on public.profiles (invite_code);

-- ----------------------------------------------------------------------------
-- 2. LOCATIONS (User's Life Paths)
-- ----------------------------------------------------------------------------
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  place_name text not null check (char_length(place_name) > 0),
  city text not null check (char_length(city) > 0),
  country text not null check (char_length(country) > 0),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  location_type text not null default 'Other'
    check (location_type in ('Home', 'School', 'College', 'Workplace', 'Travel', 'Other')),
  start_date text,
  end_date text,
  is_ongoing boolean not null default false,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists idx_locations_user_id on public.locations (user_id);

-- ----------------------------------------------------------------------------
-- 3. CONNECTIONS
-- ----------------------------------------------------------------------------
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  other_user_id uuid references public.profiles(id) on delete set null,
  guest_name text,
  person_a_name text not null default 'You',
  person_b_name text not null default 'Someone Special',
  title text not null check (char_length(title) > 0),
  proximity_preset text not null default 'neighborhood'
    check (proximity_preset in ('exact', 'nearby', 'neighborhood', 'city')),
  max_distance_km double precision not null default 5 check (max_distance_km > 0),
  share_code text unique default ('LINK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  created_at timestamptz not null default now(),
  constraint chk_connection_target check (other_user_id is not null or guest_name is not null)
);

create index if not exists idx_connections_user_id on public.connections (user_id);
create index if not exists idx_connections_other_user_id on public.connections (other_user_id);
create index if not exists idx_connections_share_code on public.connections (share_code);

-- ----------------------------------------------------------------------------
-- 4. CONNECTION_LOCATIONS (Snapshot of locations compared in a connection)
-- ----------------------------------------------------------------------------
create table if not exists public.connection_locations (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.connections(id) on delete cascade,
  person_identifier text not null check (person_identifier in ('A', 'B')),
  place_name text not null,
  city text not null,
  country text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  location_type text not null default 'Other'
    check (location_type in ('Home', 'School', 'College', 'Workplace', 'Travel', 'Other')),
  start_date text,
  end_date text,
  is_ongoing boolean not null default false,
  description text
);

create index if not exists idx_connection_locations_conn_id on public.connection_locations (connection_id);

-- ----------------------------------------------------------------------------
-- 5. CROSSING_RESULTS
-- ----------------------------------------------------------------------------
create table if not exists public.crossing_results (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.connections(id) on delete cascade,
  location_a_id uuid not null references public.connection_locations(id) on delete cascade,
  location_b_id uuid not null references public.connection_locations(id) on delete cascade,
  distance_km double precision not null check (distance_km >= 0),
  overlap_start text,
  overlap_end text,
  overlap_months double precision not null default 0,
  date_precision text not null default 'year',
  confidence_score integer not null check (confidence_score between 0 and 100),
  crossing_type text not null
    check (crossing_type in ('Strong possibility', 'Possible crossing', 'Nearby paths')),
  headline text not null default '',
  narrative text not null default '',
  reason_a text not null default '',
  reason_b text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_crossing_results_conn_id on public.crossing_results (connection_id);

-- ----------------------------------------------------------------------------
-- AUTOMATIC PROFILE CREATION ON SIGNUP
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
begin
  base_username := coalesce(
    nullif(regexp_replace(lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))), '[^a-z0-9_]', '_', 'g'), ''),
    'traveler'
  );
  if char_length(base_username) < 3 then
    base_username := base_username || '_user';
  end if;

  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 4),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.connections enable row level security;
alter table public.connection_locations enable row level security;
alter table public.crossing_results enable row level security;

-- Profiles: owners can view/update; authenticated users can search non-private profiles by username/invite_code
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Authenticated users can discover public or connection-enabled profiles"
  on public.profiles for select
  to authenticated
  using (privacy_level in ('public', 'connections_only'));

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Locations: STRICT privacy enforcement — never exposed publicly by default
create policy "Users can manage own locations"
  on public.locations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Locations visible when profile allows public or active connection"
  on public.locations for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = locations.user_id
        and (
          p.privacy_level = 'public'
          or (
            p.privacy_level = 'connections_only'
            and exists (
              select 1 from public.connections c
              where (c.user_id = auth.uid() and c.other_user_id = p.id)
                 or (c.other_user_id = auth.uid() and c.user_id = p.id)
            )
          )
        )
    )
  );

-- Connections: accessible only to creator or connected participant
create policy "Users can view their own or shared connections"
  on public.connections for select
  using (auth.uid() = user_id or auth.uid() = other_user_id);

create policy "Users can create connections"
  on public.connections for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own connections"
  on public.connections for delete
  using (auth.uid() = user_id);

-- Connection locations: inherit access from parent connection
create policy "Participants can view connection locations"
  on public.connection_locations for select
  using (
    exists (
      select 1 from public.connections c
      where c.id = connection_locations.connection_id
        and (c.user_id = auth.uid() or c.other_user_id = auth.uid())
    )
  );

create policy "Creator can insert connection locations"
  on public.connection_locations for insert
  with check (
    exists (
      select 1 from public.connections c
      where c.id = connection_locations.connection_id
        and c.user_id = auth.uid()
    )
  );

-- Crossing results: inherit access from parent connection
create policy "Participants can view crossing results"
  on public.crossing_results for select
  using (
    exists (
      select 1 from public.connections c
      where c.id = crossing_results.connection_id
        and (c.user_id = auth.uid() or c.other_user_id = auth.uid())
    )
  );

create policy "Creator can insert crossing results"
  on public.crossing_results for insert
  with check (
    exists (
      select 1 from public.connections c
      where c.id = crossing_results.connection_id
        and c.user_id = auth.uid()
    )
  );
