-- The dashboard now uses one pre-provisioned administrator account.
-- Remove the obsolete one-time bootstrap claim flow and its trigger bypass.

drop function if exists public.bootstrap_first_admin();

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
