-- Admin-only courses: a published course that only allowlisted admins can see on the student side.
-- Students and signed-out visitors cannot read the course, its weeks or its lessons (enforced by RLS).

alter table public.courses add column if not exists admin_only boolean not null default false;

create or replace function public.viewer_is_admin()
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.admin_users as au
    where au.user_id = auth.uid()::text and au.role = 'admin'
  );
$$;
revoke all on function public.viewer_is_admin() from public;
grant execute on function public.viewer_is_admin() to anon, authenticated;

create or replace function public.course_is_admin_only(p_course_id text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select coalesce((select c.admin_only from public.courses as c where c.id = p_course_id), false);
$$;
revoke all on function public.course_is_admin_only(text) from public;
grant execute on function public.course_is_admin_only(text) to anon, authenticated;

drop policy if exists public_courses_select on public.courses;
create policy public_courses_select on public.courses for select to anon, authenticated
  using (status = 'published' and (not admin_only or public.viewer_is_admin()));

drop policy if exists public_weeks_select on public.weeks;
create policy public_weeks_select on public.weeks for select to anon, authenticated
  using (status = 'published' and (not public.course_is_admin_only(course_id) or public.viewer_is_admin()));

drop policy if exists public_days_select on public.days;
create policy public_days_select on public.days for select to anon, authenticated
  using (status = 'published' and (not public.course_is_admin_only(course_id) or public.viewer_is_admin()));
