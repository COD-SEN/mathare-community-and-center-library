-- Mathare Community Centre Library
-- Administrator dashboard: CMS content, media library, enquiries, notifications,
-- analytics and staff roles.
--
-- Builds on top of the existing Our Stories schema without replacing it:
--   * stories / story_photos / story_submissions keep their tables, RLS, RPCs
--     and storage buckets. Only additive columns and a wider status CHECK are
--     introduced so drafts can be archived.
--   * story-images / story-submissions buckets are reused for every upload.
--   * A separate private `library-documents` bucket stores PDF resources.
--
-- Public website content is stored as JSON documents in `site_content` (one
-- row per editable page/section) so the public pages can read managed content
-- with the static site copy as a fallback. List-style content (programmes,
-- gallery media, history milestones, events, announcements, testimonials,
-- FAQs, documents) uses one row per record.

-- ---------------------------------------------------------------------------
-- 1. Staff roles and profile additions
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists username text,
  add column if not exists must_change_password boolean not null default false,
  add column if not exists last_login_at timestamptz;

create unique index if not exists profiles_username_key
  on public.profiles (lower(username))
  where username is not null;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in (
    'student', 'librarian', 'admin', 'super_admin',
    'editor', 'contributor', 'reviewer', 'gallery_manager'
  ));

-- ---------------------------------------------------------------------------
-- 2. Our Stories: additional columns (backward compatible)
-- ---------------------------------------------------------------------------

create table if not exists public.story_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  relationship_key text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.stories
  add column if not exists category_id uuid references public.story_categories (id) on delete set null,
  add column if not exists homepage_order integer not null default 0;

alter table public.stories drop constraint if exists stories_status_check;
alter table public.stories
  add constraint stories_status_check check (status in ('draft', 'published', 'archived'));

create index if not exists idx_stories_category on public.stories (category_id);

-- Existing story workflow statuses stay untouched: pending / approved / rejected.
-- "Needs more information" and archiving are tracked with dedicated columns so
-- the public submission endpoint and existing RLS checks keep working.
alter table public.story_submissions
  add column if not exists information_requested text,
  add column if not exists archived_at timestamptz;

-- ---------------------------------------------------------------------------
-- 3. Editable website content documents
-- ---------------------------------------------------------------------------

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Media library (reuses the public story-images bucket)
-- ---------------------------------------------------------------------------

create table if not exists public.media_albums (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  cover_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists media_albums_set_updated_at on public.media_albums;
create trigger media_albums_set_updated_at
  before update on public.media_albums
  for each row execute function public.set_updated_at();

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  storage_path text,
  title text not null,
  caption text,
  alt_text text,
  album_id uuid references public.media_albums (id) on delete set null,
  category text not null default 'spaces',
  section text not null default 'gallery',
  status text not null default 'published',
  is_featured boolean not null default false,
  show_in_slideshow boolean not null default false,
  slide_order integer not null default 100,
  sort_order integer not null default 100,
  story_id uuid references public.stories (id) on delete set null,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_status_check check (status in ('draft', 'published', 'archived')),
  constraint media_assets_category_check check (category in ('reading', 'digital', 'activities', 'community', 'spaces')),
  constraint media_assets_section_check check (
    section in ('gallery', 'homepage', 'stories', 'about', 'history', 'programmes', 'events', 'general')
  )
);

create index if not exists idx_media_assets_section on public.media_assets (section, status, sort_order);
create index if not exists idx_media_assets_album on public.media_assets (album_id);

drop trigger if exists media_assets_set_updated_at on public.media_assets;
create trigger media_assets_set_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Programmes, history milestones, testimonials, FAQs
-- ---------------------------------------------------------------------------

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text,
  objectives text,
  activities text,
  image_url text,
  image_alt text,
  image_position text,
  icon text not null default 'BookOpen',
  status text not null default 'draft',
  is_featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint programmes_status_check check (status in ('draft', 'published', 'archived'))
);

drop trigger if exists programmes_set_updated_at on public.programmes;
create trigger programmes_set_updated_at
  before update on public.programmes
  for each row execute function public.set_updated_at();

create table if not exists public.history_milestones (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  title text not null,
  description text not null default '',
  image_url text,
  image_alt text,
  status text not null default 'published',
  is_featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint history_milestones_status_check check (status in ('published', 'archived'))
);

drop trigger if exists history_milestones_set_updated_at on public.history_milestones;
create trigger history_milestones_set_updated_at
  before update on public.history_milestones
  for each row execute function public.set_updated_at();

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  quote text not null,
  photo_url text,
  status text not null default 'pending',
  is_featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint testimonials_status_check check (status in ('pending', 'published', 'draft', 'archived'))
);

drop trigger if exists testimonials_set_updated_at on public.testimonials;
create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  sort_order integer not null default 100,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists faqs_set_updated_at on public.faqs;
create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Events and announcements: additive columns
-- ---------------------------------------------------------------------------

alter table public.events
  add column if not exists is_featured boolean not null default false,
  add column if not exists excerpt text;

alter table public.events drop constraint if exists events_status_check;
alter table public.events
  add constraint events_status_check
  check (status in ('draft', 'published', 'completed', 'cancelled', 'archived'));

alter table public.announcements
  add column if not exists image_url text,
  add column if not exists is_featured boolean not null default false;

-- ---------------------------------------------------------------------------
-- 7. Contact enquiries
-- ---------------------------------------------------------------------------

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  topic text,
  category text not null default 'General',
  message text not null,
  status text not null default 'new',
  admin_notes text,
  follow_up_action text,
  follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_status_check check (status in ('new', 'pending', 'resolved', 'archived')),
  constraint enquiries_category_check check (
    category in (
      'General', 'Volunteering', 'Donations', 'Partnerships',
      'Educational Programmes', 'Visits and Tours', 'Other'
    )
  )
);

create index if not exists idx_enquiries_status on public.enquiries (status, created_at desc);

drop trigger if exists enquiries_set_updated_at on public.enquiries;
create trigger enquiries_set_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 8. Documents and resources
-- ---------------------------------------------------------------------------

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null default 'General',
  file_url text,
  storage_path text,
  file_size integer,
  mime_type text,
  is_public boolean not null default false,
  sort_order integer not null default 100,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists documents_set_updated_at on public.documents;
create trigger documents_set_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 9. Notifications, analytics, login attempts, backups
-- ---------------------------------------------------------------------------

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'system',
  title text not null,
  message text,
  link text,
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_unread on public.notifications (is_read, created_at desc);

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null,
  referrer_host text,
  device text not null default 'desktop',
  session_id text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_page_views_created on public.page_views (created_at desc);
create index if not exists idx_page_views_path on public.page_views (path, created_at desc);

create table if not exists public.admin_login_attempts (
  id bigint generated always as identity primary key,
  identifier text not null,
  ip text,
  success boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_attempts_identifier on public.admin_login_attempts (identifier, created_at desc);

create table if not exists public.content_backups (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  created_by uuid references public.profiles (id) on delete set null,
  row_counts jsonb not null default '{}'::jsonb,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 10. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.story_categories enable row level security;
alter table public.site_content enable row level security;
alter table public.media_albums enable row level security;
alter table public.media_assets enable row level security;
alter table public.programmes enable row level security;
alter table public.history_milestones enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.enquiries enable row level security;
alter table public.documents enable row level security;
alter table public.notifications enable row level security;
alter table public.page_views enable row level security;
alter table public.admin_login_attempts enable row level security;
alter table public.content_backups enable row level security;

-- Public read policies
drop policy if exists "story_categories_public_read" on public.story_categories;
create policy "story_categories_public_read"
  on public.story_categories for select to anon, authenticated using (is_active);

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read"
  on public.site_content for select to anon, authenticated using (true);

drop policy if exists "media_albums_public_read" on public.media_albums;
create policy "media_albums_public_read"
  on public.media_albums for select to anon, authenticated using (true);

drop policy if exists "media_assets_public_read" on public.media_assets;
create policy "media_assets_public_read"
  on public.media_assets for select to anon, authenticated using (status = 'published');

drop policy if exists "programmes_public_read" on public.programmes;
create policy "programmes_public_read"
  on public.programmes for select to anon, authenticated using (status = 'published');

drop policy if exists "history_milestones_public_read" on public.history_milestones;
create policy "history_milestones_public_read"
  on public.history_milestones for select to anon, authenticated using (status = 'published');

drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read"
  on public.testimonials for select to anon, authenticated using (status = 'published');

drop policy if exists "faqs_public_read" on public.faqs;
create policy "faqs_public_read"
  on public.faqs for select to anon, authenticated using (is_published);

drop policy if exists "documents_public_read" on public.documents;
create policy "documents_public_read"
  on public.documents for select to anon, authenticated using (is_public);

-- Administrator read policies (writes flow through server actions that verify
-- an explicit dashboard capability, using the service-role client).
do $$
declare
  t text;
begin
  foreach t in array array[
    'story_categories', 'site_content', 'media_albums', 'media_assets',
    'programmes', 'history_milestones', 'testimonials', 'faqs',
    'enquiries', 'documents', 'notifications', 'content_backups'
  ]
  loop
    execute format('drop policy if exists "admin_manage_%1$s" on public.%1$I', t);
    execute format(
      'create policy "admin_manage_%1$s" on public.%1$I for all to authenticated using (public.is_library_admin()) with check (public.is_library_admin())',
      t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 11. Storage: documents bucket (private)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'library-documents',
  'library-documents',
  false,
  26214400,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- 12. Seed story categories (existing relationship keys are reused)
-- ---------------------------------------------------------------------------

insert into public.story_categories (name, slug, relationship_key, description, sort_order)
values
  ('My Library Journey', 'my-library-journey', 'student', 'Personal stories of learning and growing at the library.', 1),
  ('Student Experiences', 'student-experiences', 'student', 'Day-to-day experiences from pupils and students.', 2),
  ('Alumni Stories', 'alumni-stories', 'alumni', 'Where former learners are today.', 3),
  ('Volunteer Stories', 'volunteer-stories', 'volunteer', 'Stories from the volunteers and mentors who give their time.', 4),
  ('Community Voices', 'community-voices', 'community', 'Voices from neighbours and the Mathare community.', 5),
  ('Educators and Mentors', 'educators-and-mentors', 'educator', 'Stories from teachers, tutors and mentors.', 6),
  ('Our Supporters', 'our-supporters', 'supporter', 'Stories from partners, donors and friends of the library.', 7),
  ('Memories and Milestones', 'memories-and-milestones', 'other', 'Memories and milestones from the library''s history.', 8)
on conflict (name) do nothing;
