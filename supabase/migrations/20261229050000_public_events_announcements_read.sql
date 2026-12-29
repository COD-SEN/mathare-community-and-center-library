-- The public website reads published events and announcements with the
-- anonymous Supabase client. The earlier foundation migration revoked all
-- privileges on these two tables from `anon` and only created SELECT policies
-- for `authenticated`, so public pages were logging "permission denied" and
-- never showing managed events or announcements.
--
-- Grant read access to `anon` and add anon-only policies that expose
-- published rows only. Draft, cancelled and archived rows stay private.

grant select on table public.events to anon;
grant select on table public.announcements to anon;

drop policy if exists "Public view published events" on public.events;
create policy "Public view published events"
  on public.events for select
  to anon
  using (status in ('published', 'completed'));

drop policy if exists "Public view published announcements" on public.announcements;
create policy "Public view published announcements"
  on public.announcements for select
  to anon
  using (status = 'published');
