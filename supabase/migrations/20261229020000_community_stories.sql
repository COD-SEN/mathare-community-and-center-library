-- Mathare Community Centre Library
-- Our Stories: community-authored stories, photo galleries and public submissions.
--
-- Depends on:
--   * 20261229000000_student_profiles.sql (profiles + sign-up trigger)
--   * 20261229010000_admin_database_foundation.sql (roles, is_library_admin,
--     set_updated_at, profile update guard)
--
-- Storage layout:
--   * bucket `story-images`      — public. Cover photos and gallery photographs
--                                  for stories managed in the admin dashboard.
--   * bucket `story-submissions` — private. Photographs attached to public
--                                  submissions, readable only by the admin
--                                  review page through short-lived signed URLs.
-- Uploads always go through server actions with the service-role client after
-- the caller has been authorised, so no client-side storage policies are
-- granted for writes.

-- ---------------------------------------------------------------------------
-- 1. Stories
-- ---------------------------------------------------------------------------

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  full_name text not null,
  relationship_key text not null,
  relationship text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_image_url text,
  cover_image_alt text,
  publication_date date not null default current_date,
  is_featured boolean not null default false,
  show_on_homepage boolean not null default false,
  status text not null default 'draft',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stories_slug_format check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) between 2 and 140
    and slug <> 'share'
  ),
  constraint stories_title_length check (char_length(title) between 3 and 160),
  constraint stories_full_name_length check (char_length(full_name) between 2 and 120),
  constraint stories_relationship_key_check check (
    relationship_key in (
      'student', 'alumni', 'volunteer', 'educator', 'community', 'supporter', 'other'
    )
  ),
  constraint stories_relationship_length check (char_length(relationship) between 2 and 140),
  constraint stories_excerpt_length check (char_length(excerpt) <= 400),
  constraint stories_body_length check (char_length(body) <= 40000),
  constraint stories_cover_url_https check (
    cover_image_url is null or cover_image_url ~ '^https://'
  ),
  constraint stories_cover_alt_length check (
    cover_image_alt is null or char_length(cover_image_alt) <= 300
  ),
  constraint stories_status_check check (status in ('draft', 'published')),
  constraint stories_featured_must_be_published check (
    not is_featured or status = 'published'
  )
);

-- At most one story can hold the featured spot at a time.
create unique index if not exists stories_single_featured_idx
  on public.stories (is_featured)
  where is_featured;

create index if not exists idx_stories_publication
  on public.stories (status, publication_date desc, created_at desc);

create index if not exists idx_stories_homepage
  on public.stories (show_on_homepage, publication_date desc)
  where status = 'published' and show_on_homepage;

drop trigger if exists stories_set_updated_at on public.stories;
create trigger stories_set_updated_at
  before update on public.stories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Story photo gallery
-- ---------------------------------------------------------------------------

create table if not exists public.story_photos (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  image_url text not null,
  caption text,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint story_photos_image_url_https check (image_url ~ '^https://'),
  constraint story_photos_caption_length check (caption is null or char_length(caption) <= 300),
  constraint story_photos_alt_length check (alt_text is null or char_length(alt_text) <= 300),
  constraint story_photos_sort_order_range check (sort_order between 0 and 999)
);

create index if not exists idx_story_photos_story
  on public.story_photos (story_id, sort_order, created_at);

-- ---------------------------------------------------------------------------
-- 3. Public submissions (reviewed in the admin dashboard)
-- ---------------------------------------------------------------------------

create table if not exists public.story_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  relationship_key text not null,
  relationship text,
  title text not null,
  excerpt text,
  body text not null,
  photo_path text,
  permission_confirmed boolean not null default false,
  status text not null default 'pending',
  admin_notes text,
  published_story_id uuid references public.stories (id) on delete set null,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint story_submissions_full_name_length check (char_length(full_name) between 2 and 120),
  constraint story_submissions_email_format check (
    char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  constraint story_submissions_relationship_key_check check (
    relationship_key in (
      'student', 'alumni', 'volunteer', 'educator', 'community', 'supporter', 'other'
    )
  ),
  constraint story_submissions_relationship_length check (
    relationship is null or char_length(relationship) <= 140
  ),
  constraint story_submissions_title_length check (char_length(title) between 3 and 160),
  constraint story_submissions_excerpt_length check (
    excerpt is null or char_length(excerpt) <= 400
  ),
  constraint story_submissions_body_length check (char_length(body) between 20 and 40000),
  constraint story_submissions_photo_path_length check (
    photo_path is null or char_length(photo_path) <= 300
  ),
  constraint story_submissions_status_check check (
    status in ('pending', 'approved', 'rejected')
  ),
  constraint story_submissions_admin_notes_length check (
    admin_notes is null or char_length(admin_notes) <= 2000
  )
);

create index if not exists idx_story_submissions_status
  on public.story_submissions (status, created_at desc);

drop trigger if exists story_submissions_set_updated_at on public.story_submissions;
create trigger story_submissions_set_updated_at
  before update on public.story_submissions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Row Level Security and grants
-- ---------------------------------------------------------------------------

alter table public.stories enable row level security;
alter table public.story_photos enable row level security;
alter table public.story_submissions enable row level security;

-- Stories: anyone may read published stories; only administrators manage them.
revoke all on table public.stories from anon, authenticated;
grant select on table public.stories to anon, authenticated;
grant insert, update, delete on table public.stories to authenticated;
grant select, insert, update, delete on table public.stories to service_role;

drop policy if exists "stories_public_read_published" on public.stories;
create policy "stories_public_read_published"
  on public.stories for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "stories_admin_manage" on public.stories;
create policy "stories_admin_manage"
  on public.stories for all
  to authenticated
  using (public.is_library_admin())
  with check (public.is_library_admin());

-- Gallery photos follow the visibility of their parent story.
revoke all on table public.story_photos from anon, authenticated;
grant select on table public.story_photos to anon, authenticated;
grant insert, update, delete on table public.story_photos to authenticated;
grant select, insert, update, delete on table public.story_photos to service_role;

drop policy if exists "story_photos_public_read_published" on public.story_photos;
create policy "story_photos_public_read_published"
  on public.story_photos for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.stories s
      where s.id = story_photos.story_id
        and s.status = 'published'
    )
  );

drop policy if exists "story_photos_admin_manage" on public.story_photos;
create policy "story_photos_admin_manage"
  on public.story_photos for all
  to authenticated
  using (public.is_library_admin())
  with check (public.is_library_admin());

-- Submissions: visitors may only insert pending submissions with consent;
-- only administrators can read or review them.
revoke all on table public.story_submissions from anon, authenticated;
grant insert (
  full_name,
  email,
  relationship_key,
  relationship,
  title,
  excerpt,
  body,
  photo_path,
  permission_confirmed
) on table public.story_submissions to anon, authenticated;
grant select, update, delete on table public.story_submissions to authenticated;
grant select, insert, update, delete on table public.story_submissions to service_role;

drop policy if exists "story_submissions_public_insert" on public.story_submissions;
create policy "story_submissions_public_insert"
  on public.story_submissions for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and permission_confirmed = true
    and admin_notes is null
    and published_story_id is null
    and reviewed_by is null
    and reviewed_at is null
  );

drop policy if exists "story_submissions_admin_manage" on public.story_submissions;
create policy "story_submissions_admin_manage"
  on public.story_submissions for all
  to authenticated
  using (public.is_library_admin())
  with check (public.is_library_admin());

-- ---------------------------------------------------------------------------
-- 5. Featured story operations (atomic, admin-only)
-- ---------------------------------------------------------------------------

create or replace function public.set_featured_story(p_story_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_library_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(728341);

  if not exists (
    select 1 from public.stories s
    where s.id = p_story_id and s.status = 'published'
  ) then
    raise exception 'Only a published story can be featured';
  end if;

  update public.stories
  set is_featured = false
  where is_featured and id <> p_story_id;

  update public.stories
  set is_featured = true
  where id = p_story_id;
end;
$$;

create or replace function public.clear_featured_story()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_library_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  update public.stories
  set is_featured = false
  where is_featured;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. First administrator bootstrap
-- ---------------------------------------------------------------------------
--
-- A fresh install has no administrator. Once a person has created an account
-- and confirmed their email, they can claim the very first administrator seat
-- from /admin/setup. The claim is refused as soon as any active administrator
-- exists, and is serialised with an advisory lock so two concurrent claims
-- cannot both succeed.
--
-- profiles_update_guard would normally block a non-admin from changing a role,
-- so the bootstrap function raises a transaction-local flag that the guard
-- recognises. Only this SECURITY DEFINER function sets that flag.

create or replace function public.enforce_profile_update_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Server-side / service-role writes have no end-user id.
  if (select auth.uid()) is null then
    return new;
  end if;

  -- Used only by public.bootstrap_first_admin().
  if current_setting('app.admin_bootstrap', true) = 'on' then
    return new;
  end if;

  if public.is_super_admin() then
    return new;
  end if;

  if public.is_library_admin() then
    if old.role = 'super_admin' or new.role = 'super_admin' then
      raise exception 'Only a super administrator can change super administrator profiles'
        using errcode = '42501';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id
     or new.role is distinct from old.role
     or new.account_status is distinct from old.account_status
     or new.student_number is distinct from old.student_number
     or new.email is distinct from old.email
     or new.created_at is distinct from old.created_at then
    raise exception 'You may only update your own name and school'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create or replace function public.bootstrap_first_admin()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_confirmed timestamptz;
  v_profile_exists boolean;
begin
  if v_uid is null then
    return 'not_authenticated';
  end if;

  select u.email_confirmed_at into v_confirmed
  from auth.users u
  where u.id = v_uid;

  if v_confirmed is null then
    return 'email_unconfirmed';
  end if;

  perform pg_advisory_xact_lock(728342);

  if exists (
    select 1
    from public.profiles p
    where p.role in ('admin', 'super_admin')
      and p.account_status = 'active'
  ) then
    return 'already_configured';
  end if;

  select exists (select 1 from public.profiles p where p.id = v_uid)
  into v_profile_exists;

  perform set_config('app.admin_bootstrap', 'on', true);

  if v_profile_exists then
    update public.profiles
    set role = 'super_admin',
        account_status = 'active'
    where id = v_uid;
  else
    insert into public.profiles (id, full_name, email, role, account_status)
    select
      v_uid,
      coalesce(
        nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
        split_part(u.email, '@', 1),
        'Administrator'
      ),
      u.email,
      'super_admin',
      'active'
    from auth.users u
    where u.id = v_uid
    on conflict (id) do update
      set role = 'super_admin',
          account_status = 'active';
  end if;

  perform set_config('app.admin_bootstrap', 'off', true);

  return 'ok';
end;
$$;

revoke all on function public.set_featured_story(uuid) from public, anon;
revoke all on function public.clear_featured_story() from public, anon;
revoke all on function public.bootstrap_first_admin() from public, anon;

grant execute on function public.set_featured_story(uuid) to authenticated, service_role;
grant execute on function public.clear_featured_story() to authenticated, service_role;
grant execute on function public.bootstrap_first_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- 7. Storage buckets
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'story-images',
    'story-images',
    true,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'story-submissions',
    'story-submissions',
    false,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
