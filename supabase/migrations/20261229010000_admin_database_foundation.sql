-- Mathare Community Centre Library
-- Admin database foundation
--
-- Reconciled with the student portal schema that was already live:
--   * `profiles` existed with `role public.app_role` and `school_name`. It is
--     extended in place: existing users are kept and marked active, while new
--     sign-ups start as pending students until staff approve them.
--   * `books` and `opportunities` existed as empty scaffold tables whose
--     legacy columns nothing in the app reads; they are recreated with the
--     foundation shape.
--   * `programmes`, `resources` and `enquiries` are left untouched.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 0. Reconcile legacy objects
-- ---------------------------------------------------------------------------

-- Empty scaffold tables (no rows, no app queries) — recreated below.
drop table if exists public.books cascade;
drop table if exists public.opportunities cascade;

drop policy if exists "Read own profile" on public.profiles;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles alter column role drop default;
alter table public.profiles alter column role type text using role::text;
alter table public.profiles alter column role set default 'student';

alter table public.profiles
  add column if not exists email text,
  add column if not exists student_number text,
  add column if not exists account_status text not null default 'pending',
  add column if not exists updated_at timestamptz not null default now();

-- Users who already had a profile keep full access to the portal.
update public.profiles p
set account_status = 'active',
    email = coalesce(p.email, u.email)
from auth.users u
where u.id = p.id
  and (p.account_status = 'pending' or p.email is null);

update public.profiles set account_status = 'active' where account_status = 'pending';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('student', 'librarian', 'admin', 'super_admin'));

alter table public.profiles drop constraint if exists profiles_account_status_check;
alter table public.profiles
  add constraint profiles_account_status_check
  check (account_status in ('pending', 'active', 'suspended', 'rejected'));

create unique index if not exists profiles_student_number_key
  on public.profiles (student_number);

-- The old enum is superseded by the constrained text column above.
do $$
begin
  drop type public.app_role;
exception
  when undefined_object then null;
  when dependent_objects_still_exist then null;
end $$;

-- New auth users still receive a student profile from sign-up metadata only;
-- account_status falls back to the column default ('pending').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), new.email, 'Student'),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Library tables
-- ---------------------------------------------------------------------------

create table if not exists public.book_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text unique,
  publisher text,
  publication_year integer,
  description text,
  language text default 'English',
  cover_url text,
  category_id uuid references public.book_categories(id),
  total_copies integer not null default 1 check (total_copies >= 0),
  available_copies integer not null default 1 check (available_copies >= 0),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_book_inventory check (available_copies <= total_copies)
);

create index if not exists idx_books_category on public.books (category_id);

create table if not exists public.borrow_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id),
  book_id uuid not null references public.books (id),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  request_date timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  notes text
);

create index if not exists idx_requests_status on public.borrow_requests (status);
create index if not exists idx_requests_student on public.borrow_requests (student_id);
create index if not exists idx_requests_book on public.borrow_requests (book_id);

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique references public.borrow_requests (id),
  student_id uuid not null references public.profiles (id),
  book_id uuid not null references public.books (id),
  issued_by uuid references public.profiles (id),
  returned_to uuid references public.profiles (id),
  borrowed_at timestamptz not null default now(),
  due_date timestamptz not null,
  returned_at timestamptz,
  status text not null default 'active'
    check (status in ('active', 'returned', 'overdue', 'lost')),
  condition_note text,
  created_at timestamptz not null default now(),
  constraint valid_loan_dates check (due_date > borrowed_at)
);

create index if not exists idx_loans_student on public.loans (student_id);
create index if not exists idx_loans_book on public.loans (book_id);
create index if not exists idx_loans_status_due on public.loans (status, due_date);

-- ---------------------------------------------------------------------------
-- 2. Public-facing content
-- ---------------------------------------------------------------------------

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organisation text,
  opportunity_type text not null,
  description text not null,
  eligibility text,
  application_instructions text,
  application_url text,
  deadline timestamptz,
  image_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_status on public.opportunities (status);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  image_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'completed', 'cancelled')),
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_event_dates check (ends_at is null or ends_at >= starts_at)
);

create index if not exists idx_events_status on public.events (status);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_status on public.announcements (status);

-- ---------------------------------------------------------------------------
-- 3. Audit logs and settings
-- ---------------------------------------------------------------------------

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_created
  on public.admin_audit_logs (created_at desc);

create table if not exists public.library_settings (
  id integer primary key default 1 check (id = 1),
  library_name text not null default 'Mathare Community Centre Library',
  borrowing_duration_days integer not null default 14
    check (borrowing_duration_days between 1 and 90),
  max_active_loans integer not null default 3
    check (max_active_loans between 1 and 20),
  opening_hours jsonb not null default '{}'::jsonb,
  contact_email text,
  contact_phone text,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id)
);

insert into public.library_settings (id)
values (1)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Automatic updated_at timestamps
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
  before update on public.opportunities
  for each row execute function public.set_updated_at();

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

drop trigger if exists library_settings_set_updated_at on public.library_settings;
create trigger library_settings_set_updated_at
  before update on public.library_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Security helpers
-- ---------------------------------------------------------------------------

-- Active, signed-in user's role — gates every staff/admin authorisation check.
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.account_status = 'active'
$$;

-- Stored role regardless of account_status, used only to pin a user's own
-- role during self-service profile updates.
create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
$$;

create or replace function public.is_library_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    public.current_user_role() in ('librarian', 'admin', 'super_admin'),
    false
  )
$$;

create or replace function public.is_library_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    public.current_user_role() in ('admin', 'super_admin'),
    false
  )
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_user_role() = 'super_admin', false)
$$;

-- RLS policies cannot restrict individual columns, so this trigger enforces
-- what self-service profile edits are actually allowed to touch.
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

drop trigger if exists profiles_update_guard on public.profiles;
create trigger profiles_update_guard
  before update on public.profiles
  for each row execute function public.enforce_profile_update_guard();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.book_categories enable row level security;
alter table public.books enable row level security;
alter table public.borrow_requests enable row level security;
alter table public.loans enable row level security;
alter table public.opportunities enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.library_settings enable row level security;

-- Profiles
create policy "Users view own profile or staff view profiles"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or public.is_library_staff());

create policy "Users update permitted own profile fields"
on public.profiles for update
to authenticated
using (id = (select auth.uid()) or public.is_library_admin())
with check (
  (id = (select auth.uid()) and role = public.current_profile_role())
  or public.is_library_admin()
);

-- Books
create policy "Books visible to authenticated users"
on public.books for select
to authenticated
using (is_archived = false or public.is_library_staff());

create policy "Staff manage books"
on public.books for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Categories
create policy "Active categories visible to users"
on public.book_categories for select
to authenticated
using (is_active = true or public.is_library_staff());

create policy "Staff manage categories"
on public.book_categories for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Borrow requests
create policy "Students view their own requests"
on public.borrow_requests for select
to authenticated
using (student_id = (select auth.uid()) or public.is_library_staff());

create policy "Students submit their own requests"
on public.borrow_requests for insert
to authenticated
with check (
  student_id = (select auth.uid())
  and public.current_user_role() = 'student'
);

create policy "Staff manage borrowing requests"
on public.borrow_requests for update
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Loans
create policy "Students and staff view relevant loans"
on public.loans for select
to authenticated
using (student_id = (select auth.uid()) or public.is_library_staff());

create policy "Staff manage loans"
on public.loans for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Opportunities
create policy "View published opportunities"
on public.opportunities for select
to authenticated
using (status = 'published' or public.is_library_staff());

create policy "Staff manage opportunities"
on public.opportunities for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Events
create policy "View published events"
on public.events for select
to authenticated
using (status = 'published' or public.is_library_staff());

create policy "Staff manage events"
on public.events for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Announcements
create policy "View published announcements"
on public.announcements for select
to authenticated
using (status = 'published' or public.is_library_staff());

create policy "Staff manage announcements"
on public.announcements for all
to authenticated
using (public.is_library_staff())
with check (public.is_library_staff());

-- Audit logs: admins may read; inserts only through security definer RPCs
create policy "Admins view audit logs"
on public.admin_audit_logs for select
to authenticated
using (public.is_library_admin());

-- Library settings
create policy "Staff view library settings"
on public.library_settings for select
to authenticated
using (public.is_library_staff());

create policy "Admins update library settings"
on public.library_settings for update
to authenticated
using (public.is_library_admin())
with check (public.is_library_admin());

-- ---------------------------------------------------------------------------
-- 7. Borrowing and return operations (staff RPCs)
-- ---------------------------------------------------------------------------

create or replace function public.approve_borrow_request(
  p_request_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.borrow_requests%rowtype;
  v_book public.books%rowtype;
  v_settings public.library_settings%rowtype;
  v_loan_id uuid;
  v_active_count integer;
begin
  if not public.is_library_staff() then
    raise exception 'Not authorised';
  end if;

  select * into v_request
  from public.borrow_requests
  where id = p_request_id
  for update;

  if not found or v_request.status <> 'pending' then
    raise exception 'Request is not pending';
  end if;

  select * into v_book
  from public.books
  where id = v_request.book_id
  for update;

  if not found or v_book.is_archived
     or v_book.available_copies < 1 then
    raise exception 'Book is unavailable';
  end if;

  select * into v_settings
  from public.library_settings
  where id = 1;

  select count(*) into v_active_count
  from public.loans
  where student_id = v_request.student_id
    and status in ('active', 'overdue');

  if v_active_count >= v_settings.max_active_loans then
    raise exception 'Student has reached the active loan limit';
  end if;

  update public.books
  set available_copies = available_copies - 1,
      updated_at = now()
  where id = v_book.id;

  insert into public.loans (
    request_id, student_id, book_id,
    issued_by, due_date, status
  )
  values (
    v_request.id,
    v_request.student_id,
    v_request.book_id,
    (select auth.uid()),
    now() + make_interval(days => v_settings.borrowing_duration_days),
    'active'
  )
  returning id into v_loan_id;

  update public.borrow_requests
  set status = 'approved',
      reviewed_by = (select auth.uid()),
      reviewed_at = now()
  where id = p_request_id;

  insert into public.admin_audit_logs (
    actor_id, action, entity_type, entity_id
  )
  values (
    (select auth.uid()), 'approve_borrow_request',
    'borrow_request', p_request_id
  );

  return v_loan_id;
end;
$$;

create or replace function public.record_book_return(
  p_loan_id uuid,
  p_condition_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_loan public.loans%rowtype;
begin
  if not public.is_library_staff() then
    raise exception 'Not authorised';
  end if;

  select * into v_loan
  from public.loans
  where id = p_loan_id
  for update;

  if not found or v_loan.status not in ('active', 'overdue') then
    raise exception 'Loan is not currently active';
  end if;

  update public.loans
  set status = 'returned',
      returned_at = now(),
      returned_to = (select auth.uid()),
      condition_note = p_condition_note
  where id = p_loan_id;

  update public.books
  set available_copies = available_copies + 1,
      updated_at = now()
  where id = v_loan.book_id;

  insert into public.admin_audit_logs (
    actor_id, action, entity_type, entity_id,
    metadata
  )
  values (
    (select auth.uid()), 'record_book_return',
    'loan', p_loan_id,
    jsonb_build_object('condition_note', p_condition_note)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 8. Privileges
-- ---------------------------------------------------------------------------

revoke all on function public.current_user_role() from public;
revoke all on function public.current_profile_role() from public;
revoke all on function public.is_library_staff() from public;
revoke all on function public.is_library_admin() from public;
revoke all on function public.is_super_admin() from public;
revoke all on function public.enforce_profile_update_guard() from public;
revoke all on function public.approve_borrow_request(uuid) from public;
revoke all on function public.record_book_return(uuid, text) from public;

grant execute on function public.current_user_role() to authenticated, service_role;
grant execute on function public.current_profile_role() to authenticated, service_role;
grant execute on function public.is_library_staff() to authenticated, service_role;
grant execute on function public.is_library_admin() to authenticated, service_role;
grant execute on function public.is_super_admin() to authenticated, service_role;
grant execute on function public.approve_borrow_request(uuid) to authenticated, service_role;
grant execute on function public.record_book_return(uuid, text) to authenticated, service_role;

-- These tables are for signed-in users only; public site content lives in
-- `programmes`, `resources` and `enquiries`, which are left untouched.
revoke all on table public.profiles from anon;
revoke all on table public.book_categories from anon;
revoke all on table public.books from anon;
revoke all on table public.borrow_requests from anon;
revoke all on table public.loans from anon;
revoke all on table public.opportunities from anon;
revoke all on table public.events from anon;
revoke all on table public.announcements from anon;
revoke all on table public.admin_audit_logs from anon;
revoke all on table public.library_settings from anon;

-- Defense in depth beyond RLS: clients may not write where no policy allows.
revoke insert, delete on table public.profiles from authenticated;
revoke insert, update, delete on table public.admin_audit_logs from authenticated;
revoke insert, delete on table public.library_settings from authenticated;
