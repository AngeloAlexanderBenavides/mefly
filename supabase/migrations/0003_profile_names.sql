-- ============================================================================
-- me Fly — Profile First/Last Name Support (0003)
-- Follows Supabase Postgres Best Practices:
--   - Additive nullable columns (zero breaking changes)
--   - SECURITY DEFINER trigger stays isolated in private schema with search_path = ''
--   - No username required or uniqueness collision: greet with "Hola, {first_name}"
-- ============================================================================

alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text;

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

  insert into public.profiles (id, display_name, first_name, last_name)
  values (
    new.id,
    coalesce(v_full, 'Invitada'),
    v_first,
    v_last
  )
  on conflict (id) do update
    set
      display_name = coalesce(nullif(public.profiles.display_name, ''), excluded.display_name),
      first_name = coalesce(public.profiles.first_name, excluded.first_name),
      last_name = coalesce(public.profiles.last_name, excluded.last_name);

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated, service_role;
