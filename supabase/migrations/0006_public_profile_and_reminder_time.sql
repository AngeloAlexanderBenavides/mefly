-- ============================================================================
-- me Fly — Public Profile Slug & Reminder Time (0006)
-- Follows Supabase Postgres Best Practices:
--   - Additive columns with safe defaults & format check constraint
--   - Case-insensitive unique partial index on public_slug
--   - NO public SELECT on public.profiles (public profile views read safely via FastAPI)
--   - SECURITY DEFINER trigger stays isolated in private schema with search_path = ''
-- ============================================================================

alter table public.profiles
  add column if not exists reminder_time text not null default '07:30'
    check (reminder_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  add column if not exists public_slug text;

-- Backfill unique, clean public_slug values for existing profiles
update public.profiles
set public_slug = coalesce(
  nullif(
    regexp_replace(
      lower(
        translate(
          coalesce(nullif(trim(first_name), ''), nullif(split_part(trim(display_name), ' ', 1), ''), 'estilo'),
          'ÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇáàäâãéèëêíìïîóòöôõúùüûñç',
          'aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc'
        )
      ),
      '[^a-z0-9]+',
      '',
      'g'
    ),
    ''
  ),
  'estilo'
) || '-' || substr(replace(id::text, '-', ''), 1, 4)
where public_slug is null or trim(public_slug) = '';

create unique index if not exists profiles_public_slug_uniq
  on public.profiles (lower(public_slug))
  where public_slug is not null;

-- Keep trigger updated so new accounts always receive a unique public_slug
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first text;
  v_last text;
  v_full text;
  v_base_slug text;
  v_slug text;
begin
  v_first := nullif(trim(coalesce(
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'given_name',
    ''
  )), '');
  v_last := nullif(trim(coalesce(
    new.raw_user_meta_data ->> 'last_name',
    new.raw_user_meta_data ->> 'family_name',
    ''
  )), '');
  v_full := nullif(trim(coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    concat_ws(' ', v_first, v_last),
    split_part(coalesce(new.email, ''), '@', 1),
    ''
  )), '');

  if v_first is null and v_full is not null then
    v_first := split_part(v_full, ' ', 1);
  end if;

  v_base_slug := coalesce(
    nullif(
      regexp_replace(
        lower(
          translate(
            coalesce(v_first, 'estilo'),
            'ÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇáàäâãéèëêíìïîóòöôõúùüûñç',
            'aaaaaeeeeiiiiooooouuuuncaaaaaeeeeiiiiooooouuuunc'
          )
        ),
        '[^a-z0-9]+',
        '',
        'g'
      ),
      ''
    ),
    'estilo'
  );
  v_slug := left(v_base_slug, 20) || '-' || substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.profiles (id, display_name, first_name, last_name, public_slug)
  values (
    new.id,
    coalesce(v_full, 'Invitada'),
    v_first,
    v_last,
    v_slug
  )
  on conflict (id) do update
    set
      display_name = coalesce(nullif(public.profiles.display_name, ''), excluded.display_name),
      first_name = coalesce(public.profiles.first_name, excluded.first_name),
      last_name = coalesce(public.profiles.last_name, excluded.last_name),
      public_slug = coalesce(nullif(public.profiles.public_slug, ''), excluded.public_slug);

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated, service_role;
