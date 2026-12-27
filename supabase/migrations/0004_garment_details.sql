-- ============================================================================
-- me Fly — Garment Details & Laundry/Season Metadata (0004)
-- Additive columns only (zero breaking changes, existing RLS covers all rows)
-- ============================================================================

alter table public.garments
  add column if not exists is_favorite boolean not null default false,
  add column if not exists laundry_status text not null default 'clean'
    check (laundry_status in ('clean', 'laundry')),
  add column if not exists season text not null default 'all'
    check (season in ('all', 'warm', 'mild', 'cold')),
  add column if not exists brand text,
  add column if not exists notes text;
