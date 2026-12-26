-- ============================================================================
-- me Fly — Initial Supabase Schema Migration
-- Follows Supabase Postgres Best Practices:
--   - RLS enabled on EVERY table in public
--   - Policies scoped with TO authenticated and (select auth.uid()) = user_id
--   - Explicit B-tree indexes on every FK and RLS filter column
--   - UPDATE policies include both USING and WITH CHECK
--   - SECURITY DEFINER trigger isolated in private schema with search_path = ''
--   - Private Storage bucket 'wardrobe' scoped by user folder {auth.uid()}/...
-- ============================================================================

create extension if not exists pgcrypto;

-- Private schema for internal trigger/helper functions
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Sofía',
  archetype text not null default 'Casual Chic',
  city_name text not null default 'Bogotá',
  city_lat double precision not null default 4.711,
  city_lon double precision not null default -74.0721,
  onboarding_completed boolean not null default false,
  reminder_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Automatic profile creation on auth.users insert (in private schema)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(split_part(new.email, '@', 1), ''), 'Sofía')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated, service_role;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. SOURCE PHOTOS (Original outfit selfies / mirror photos)
-- ----------------------------------------------------------------------------
create table if not exists public.source_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  detected_style text,
  width integer,
  height integer,
  processing_status text not null default 'analyzed'
    check (processing_status in ('pending', 'analyzed', 'failed')),
  taken_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists source_photos_user_id_idx on public.source_photos (user_id);

alter table public.source_photos enable row level security;

create policy "source_photos_select_own" on public.source_photos
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "source_photos_insert_own" on public.source_photos
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "source_photos_update_own" on public.source_photos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "source_photos_delete_own" on public.source_photos
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 3. GARMENTS (Starter closet basics + real extracted/uploaded pieces)
-- ----------------------------------------------------------------------------
create table if not exists public.garments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_photo_id uuid references public.source_photos (id) on delete set null,
  name text not null,
  category text not null
    check (category in ('Tops', 'Abrigos', 'Inferiores', 'Vestidos', 'Calzado', 'Accesorios')),
  slot text not null
    check (slot in ('torso', 'legs', 'dress', 'outer', 'shoes', 'bag', 'glasses')),
  color text not null default 'Neutro',
  color_hex text not null default '#D5C0A2',
  svg_key text not null default 'top_white',
  storage_path text,
  source text not null default 'starter'
    check (source in ('starter', 'photo')),
  warmth_level smallint not null default 2 check (warmth_level between 1 and 5),
  style_tags text[] not null default '{}',
  wear_count integer not null default 0 check (wear_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists garments_user_id_idx on public.garments (user_id);
create index if not exists garments_source_photo_id_idx on public.garments (source_photo_id);
create index if not exists garments_user_slot_idx on public.garments (user_id, slot) where is_active = true;

alter table public.garments enable row level security;

create policy "garments_select_own" on public.garments
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "garments_insert_own" on public.garments
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "garments_update_own" on public.garments
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "garments_delete_own" on public.garments
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 4. OUTFITS
-- ----------------------------------------------------------------------------
create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  style_label text not null default 'Casual Chic',
  kind text not null default 'ootd'
    check (kind in ('idea', 'ootd', 'suggestion')),
  is_favorite boolean not null default false,
  weather_temp_c integer,
  weather_condition text,
  share_card_path text,
  created_at timestamptz not null default now()
);

create index if not exists outfits_user_id_idx on public.outfits (user_id);

alter table public.outfits enable row level security;

create policy "outfits_select_own" on public.outfits
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "outfits_insert_own" on public.outfits
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "outfits_update_own" on public.outfits
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "outfits_delete_own" on public.outfits
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 5. OUTFIT_GARMENTS (Join table preserving layer order)
-- ----------------------------------------------------------------------------
create table if not exists public.outfit_garments (
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  garment_id uuid not null references public.garments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  layer_order smallint not null default 50,
  primary key (outfit_id, garment_id)
);

create index if not exists outfit_garments_user_id_idx on public.outfit_garments (user_id);
create index if not exists outfit_garments_garment_id_idx on public.outfit_garments (garment_id);

alter table public.outfit_garments enable row level security;

create policy "outfit_garments_select_own" on public.outfit_garments
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "outfit_garments_insert_own" on public.outfit_garments
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "outfit_garments_update_own" on public.outfit_garments
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "outfit_garments_delete_own" on public.outfit_garments
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 6. WEAR LOGS (OOTD Calendar persistence)
-- ----------------------------------------------------------------------------
create table if not exists public.wear_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  worn_on date not null,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, worn_on)
);

create index if not exists wear_logs_user_id_idx on public.wear_logs (user_id);
create index if not exists wear_logs_outfit_id_idx on public.wear_logs (outfit_id);

alter table public.wear_logs enable row level security;

create policy "wear_logs_select_own" on public.wear_logs
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "wear_logs_insert_own" on public.wear_logs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "wear_logs_update_own" on public.wear_logs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "wear_logs_delete_own" on public.wear_logs
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 7. PRIVATE STORAGE BUCKET: 'wardrobe'
-- Scoped per user folder: {auth.uid()}/{filename}
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wardrobe',
  'wardrobe',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "wardrobe_select_own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'wardrobe'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "wardrobe_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'wardrobe'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "wardrobe_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'wardrobe'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'wardrobe'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "wardrobe_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'wardrobe'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
