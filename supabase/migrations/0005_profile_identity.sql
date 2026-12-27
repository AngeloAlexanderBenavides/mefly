-- ============================================================================
-- me Fly — Profile Avatar & Community Visibility (0005)
-- Follows Supabase Postgres Best Practices:
--   - Additive nullable/defaulted columns (zero breaking changes)
--   - Existing RLS on public.profiles scopes select/update to (select auth.uid()) = id
--   - Existing private bucket 'wardrobe' scopes {auth.uid()}/avatar.jpg across all CRUD ops
-- ============================================================================

alter table public.profiles
  add column if not exists avatar_path text,
  add column if not exists is_public_profile boolean not null default true;
