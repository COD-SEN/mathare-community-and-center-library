-- Student profiles for the Mathare Community Centre Library student portal.
--
-- This mirrors the schema that already exists in the live Supabase project
-- (`profiles` + `app_role` + the `on_auth_user_created` trigger + the
-- "Read own profile" RLS policy). It is kept in the repo as the source of
-- truth for fresh environments and only creates what is missing, so running
-- it against the existing project is a no-op that does not change roles,
-- grants or RLS policies.

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'app_role'
  ) then
    create type public.app_role as enum ('student', 'librarian', 'admin');
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.app_role not null default 'student',
  school_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Read own profile'
  ) then
    create policy "Read own profile"
      on public.profiles
      for select
      to authenticated
      using (auth.uid() = id);
  end if;
end $$;

-- Every new auth user gets a student profile. The role comes from the column
-- default ('student'), never from user-editable sign-up metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), NEW.email, 'Student')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass
      and tgname = 'on_auth_user_created'
      and not tgisinternal
  ) then
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;
end $$;

-- Backfill profiles for auth users created before the trigger existed.
insert into public.profiles (id, full_name)
select
  u.id,
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), u.email, 'Student')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
