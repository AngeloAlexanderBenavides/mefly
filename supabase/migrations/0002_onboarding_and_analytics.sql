-- ============================================================================
-- me Fly — Onboarding Context & Anonymous Telemetry Migration (0002)
-- Follows Supabase Postgres Best Practices:
--   - RLS enabled on EVERY table in public
--   - NO public SELECT on analytics_events or onboarding_responses
--   - Non-empty payload checks on anonymous INSERT/UPDATE policies
--   - Explicit B-tree indexes on FK and query filter columns
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Extend public.profiles with prospect & routine context
-- ----------------------------------------------------------------------------
alter table public.profiles
  add column if not exists anon_id text,
  add column if not exists country text,
  add column if not exists occupation text,
  add column if not exists dress_code text,
  add column if not exists context_tags text[] not null default '{}',
  add column if not exists referral_source text;

create index if not exists profiles_anon_id_idx on public.profiles (anon_id)
  where anon_id is not null;

-- ----------------------------------------------------------------------------
-- 2. ONBOARDING_RESPONSES (Guest-first prospect answers keyed by anon_id)
-- ----------------------------------------------------------------------------
create table if not exists public.onboarding_responses (
  anon_id text primary key check (length(trim(anon_id)) > 0 and length(anon_id) <= 128),
  user_id uuid references auth.users (id) on delete set null,
  country text,
  city text,
  archetype text,
  occupation text,
  dress_code text,
  context_tags text[] not null default '{}',
  referral_source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists onboarding_responses_user_id_idx on public.onboarding_responses (user_id);
create index if not exists onboarding_responses_created_at_idx on public.onboarding_responses (created_at desc);

alter table public.onboarding_responses enable row level security;

-- Allow guests and authenticated users to write their own onboarding response.
-- Intentionally NO public SELECT policy (read via service_role / Supabase dashboard).
drop policy if exists "onboarding_responses_insert_any" on public.onboarding_responses;
create policy "onboarding_responses_insert_any" on public.onboarding_responses
  for insert to anon, authenticated
  with check (
    length(trim(anon_id)) > 0
    and (user_id is null or user_id = (select auth.uid()))
  );

drop policy if exists "onboarding_responses_update_any" on public.onboarding_responses;
create policy "onboarding_responses_update_any" on public.onboarding_responses
  for update to anon, authenticated
  using (length(trim(anon_id)) > 0)
  with check (
    length(trim(anon_id)) > 0
    and (user_id is null or user_id = (select auth.uid()))
  );

-- ----------------------------------------------------------------------------
-- 3. ANALYTICS_EVENTS (Entry / drop-off funnel events)
-- ----------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  anon_id text not null check (length(trim(anon_id)) > 0 and length(anon_id) <= 128),
  user_id uuid references auth.users (id) on delete set null,
  event_name text not null check (length(trim(event_name)) > 0 and length(event_name) <= 80),
  platform text not null default 'web' check (length(platform) <= 24),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_name_created_idx
  on public.analytics_events (event_name, created_at desc);
create index if not exists analytics_events_anon_created_idx
  on public.analytics_events (anon_id, created_at desc);
create index if not exists analytics_events_user_id_idx
  on public.analytics_events (user_id);

alter table public.analytics_events enable row level security;

-- Write-only telemetry policy for anon & authenticated clients.
-- Intentionally NO public SELECT/UPDATE/DELETE policies.
drop policy if exists "analytics_events_insert_any" on public.analytics_events;
create policy "analytics_events_insert_any" on public.analytics_events
  for insert to anon, authenticated
  with check (
    length(trim(anon_id)) > 0
    and length(trim(event_name)) > 0
    and (user_id is null or user_id = (select auth.uid()))
  );
