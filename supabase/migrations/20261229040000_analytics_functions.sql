-- Aggregated, privacy-friendly website analytics for the administrator dashboard.
-- Page views are stored without personal data (path, referrer host, device class,
-- random per-session id) and aggregated in the database.

create or replace function public.analytics_overview(p_days integer default 30)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with bounds as (
    select
      now() - make_interval(days => greatest(least(coalesce(p_days, 30), 365), 1)) as since_utc,
      now() - make_interval(days => greatest(least(coalesce(p_days, 30), 365), 1) * 2) as prev_since
  ),
  current_views as (
    select pv.*
    from public.page_views pv, bounds
    where pv.created_at >= bounds.since_utc
  ),
  previous_views as (
    select count(*)::int as views, count(distinct session_id)::int as visitors
    from public.page_views pv, bounds
    where pv.created_at >= bounds.prev_since and pv.created_at < bounds.since_utc
  ),
  daily as (
    select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as day,
           count(*)::int as views,
           count(distinct session_id)::int as visitors
    from current_views
    group by 1
    order by 1
  ),
  top_pages as (
    select path, count(*)::int as views, count(distinct session_id)::int as visitors
    from current_views
    group by path
    order by views desc
    limit 20
  ),
  referrers as (
    select coalesce(nullif(referrer_host, ''), 'direct') as source, count(*)::int as views
    from current_views
    group by 1
    order by views desc
    limit 10
  ),
  devices as (
    select device, count(*)::int as views
    from current_views
    group by 1
    order by views desc
  )
  select jsonb_build_object(
    'days', greatest(least(coalesce(p_days, 30), 365), 1),
    'views', (select count(*)::int from current_views),
    'visitors', (select count(distinct session_id)::int from current_views),
    'prev_views', (select views from previous_views),
    'prev_visitors', (select visitors from previous_views),
    'daily', coalesce((select jsonb_agg(row_to_json(daily)) from daily), '[]'::jsonb),
    'top_pages', coalesce((select jsonb_agg(row_to_json(top_pages)) from top_pages), '[]'::jsonb),
    'referrers', coalesce((select jsonb_agg(row_to_json(referrers)) from referrers), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(row_to_json(devices)) from devices), '[]'::jsonb)
  );
$$;

revoke all on function public.analytics_overview(integer) from public, anon, authenticated;
grant execute on function public.analytics_overview(integer) to service_role;

create or replace function public.analytics_story_views(p_days integer default 30)
returns table (slug text, views integer, visitors integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    split_part(path, '/', 3) as slug,
    count(*)::int as views,
    count(distinct session_id)::int as visitors
  from public.page_views
  where created_at >= now() - make_interval(days => greatest(least(coalesce(p_days, 30), 365), 1))
    and path like '/stories/%'
    and split_part(path, '/', 3) <> ''
    and split_part(path, '/', 3) <> 'share'
  group by 1
  order by views desc
  limit 10;
$$;

revoke all on function public.analytics_story_views(integer) from public, anon, authenticated;
grant execute on function public.analytics_story_views(integer) to service_role;
