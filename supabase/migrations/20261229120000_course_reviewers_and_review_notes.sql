-- Course reviewers and lesson review notes.
-- A reviewer is a student account that may open one admin-only course (every lesson unlocked)
-- and leave review notes on its pages. Admins read the notes as a log in Admin > Review notes.

create table if not exists public.course_reviewers (
  user_id text not null,
  course_id text not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
alter table public.course_reviewers enable row level security;
revoke all on public.course_reviewers from anon, authenticated;
grant all on public.course_reviewers to service_role;

create or replace function public.viewer_is_course_reviewer(p_course_id text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.course_reviewers as r
    where r.user_id = auth.uid()::text and r.course_id = p_course_id
  );
$$;
revoke all on function public.viewer_is_course_reviewer(text) from public;
grant execute on function public.viewer_is_course_reviewer(text) to anon, authenticated;

drop policy if exists public_courses_select on public.courses;
create policy public_courses_select on public.courses for select to anon, authenticated
  using (status = 'published' and (not admin_only or public.viewer_is_admin() or public.viewer_is_course_reviewer(id)));

drop policy if exists public_weeks_select on public.weeks;
create policy public_weeks_select on public.weeks for select to anon, authenticated
  using (status = 'published' and (not public.course_is_admin_only(course_id) or public.viewer_is_admin() or public.viewer_is_course_reviewer(course_id)));

drop policy if exists public_days_select on public.days;
create policy public_days_select on public.days for select to anon, authenticated
  using (status = 'published' and (not public.course_is_admin_only(course_id) or public.viewer_is_admin() or public.viewer_is_course_reviewer(course_id)));

create table if not exists public.lesson_review_notes (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  lesson_id text not null,
  lesson_title text not null default '',
  week_label text not null default '',
  page integer not null,
  page_title text not null default '',
  link text,
  line text,
  kind text not null,
  problem text not null,
  suggestion text,
  parent_id text references public.lesson_review_notes(id) on delete cascade,
  author_user_id text,
  author_name text not null default 'Reviewer',
  status text not null default 'open',
  resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lesson_review_notes_kind_check check (kind in ('not_explained', 'mistake', 'confusing', 'too_much', 'other', 'reply')),
  constraint lesson_review_notes_status_check check (status in ('open', 'accepted', 'fixed', 'declined')),
  constraint lesson_review_notes_problem_length check (char_length(problem) between 1 and 2000),
  constraint lesson_review_notes_suggestion_length check (suggestion is null or char_length(suggestion) <= 3000),
  constraint lesson_review_notes_line_length check (line is null or char_length(line) <= 300),
  constraint lesson_review_notes_resolution_length check (resolution is null or char_length(resolution) <= 1000)
);
create index if not exists lesson_review_notes_lesson_idx on public.lesson_review_notes (lesson_id, page, created_at);
create index if not exists lesson_review_notes_status_idx on public.lesson_review_notes (status, created_at desc);
alter table public.lesson_review_notes enable row level security;
-- Reads and writes go through the server with the service role, after checking the viewer.
revoke all on public.lesson_review_notes from anon, authenticated;
grant all on public.lesson_review_notes to service_role;

-- Reviewers get every lesson of their course unlocked, like an admin in testing mode.
CREATE OR REPLACE FUNCTION public.get_published_day_step(p_course_id text, p_week_reference text, p_day_id text, p_step integer DEFAULT NULL::integer)
 RETURNS TABLE(id text, course_id text, week_id text, chapter_id text, title text, description text, order_index integer, estimated_minutes integer, objectives jsonb, status text, testing_mode boolean, step_metadata jsonb, content_blocks jsonb)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $fn$
  with settings as (
    select public.lessons_unlocked_for_all() as unlock_all
  ),
  viewer as (
    select
      (
        select s.id
        from public.students as s
        where s.auth_user_id = auth.uid()::text
      ) as student_id,
      (
        exists (
          select 1
          from public.admin_users as au
          where au.user_id = auth.uid()::text
            and au.role = 'admin'
        )
        and (select unlock_all from settings)
      ) as testing_mode,
      public.viewer_is_course_reviewer(p_course_id) as reviewer,
      (select unlock_all from settings) as unlock_all
    where auth.uid() is not null
  ),
  scoped_week as (
    select w.id
    from public.weeks as w
    join public.courses as c on c.id = w.course_id
    where w.course_id = p_course_id
      and (w.id = p_week_reference or w.week_number::text = p_week_reference)
      and c.status = 'published'
      and w.status = 'published'
      and (
        not coalesce(w.coming_soon, false)
        or public.viewer_is_course_reviewer(p_course_id)
        or exists (
          select 1 from public.admin_users as au
          where au.user_id = auth.uid()::text and au.role = 'admin'
        )
      )
    order by (w.id = p_week_reference) desc
    limit 1
  ),
  week_days as (
    select
      d.id,
      row_number() over (order by d.order_index, d.id) as lesson_index
    from public.days as d
    join scoped_week as w on w.id = d.week_id
    where d.course_id = p_course_id
      and d.status = 'published'
  ),
  student_progress as (
    select p.day_id, p.status
    from public.student_day_progress as p
    join viewer as v on v.student_id = p.student_id
    join scoped_week as w on w.id = p.week_id
    where p.course_id = p_course_id
  ),
  first_incomplete as (
    select min(d.lesson_index) as lesson_index
    from week_days as d
    left join student_progress as p on p.day_id = d.id
    where p.status is distinct from 'completed'
  ),
  target_access as (
    select
      v.testing_mode,
      (
        v.testing_mode
        or v.reviewer
        or (
        v.student_id is not null
        and (
          v.unlock_all
          or target_progress.status = 'completed'
          or first_incomplete.lesson_index is null
          or target.lesson_index <= first_incomplete.lesson_index + 1
        )
        )
      ) as allowed
    from viewer as v
    join week_days as target on target.id = p_day_id
    left join student_progress as target_progress on target_progress.day_id = target.id
    cross join first_incomplete
  ),
  scoped_day as (
    select
      d.id,
      d.course_id,
      d.week_id,
      d.chapter_id,
      d.title,
      d.description,
      d.order_index,
      d.estimated_minutes,
      d.objectives,
      d.status,
      d.content_blocks,
      access.testing_mode
    from public.days as d
    join scoped_week as w on w.id = d.week_id
    join target_access as access on access.allowed
    where d.course_id = p_course_id
      and d.id = p_day_id
      and d.status = 'published'
  ),
  expanded_blocks as (
    select
      b.value as block,
      b.ordinality,
      case
        when jsonb_typeof(b.value -> 'step') = 'number'
          and (b.value ->> 'step')::numeric = trunc((b.value ->> 'step')::numeric)
          and (b.value ->> 'step')::numeric between -2147483648 and 2147483647
          then (b.value ->> 'step')::integer
        else 1
      end as step_number
    from scoped_day as d
    cross join lateral jsonb_array_elements(
      case
        when jsonb_typeof(d.content_blocks) = 'array' then d.content_blocks
        else '[]'::jsonb
      end
    ) with ordinality as b(value, ordinality)
  ),
  steps as (
    select
      b.step_number,
      (array_agg(b.block ->> 'text' order by b.ordinality)
        filter (where b.block ->> 'type' = 'heading'))[1] as heading
    from expanded_blocks as b
    group by b.step_number
  ),
  ranked_steps as (
    select
      s.step_number,
      s.heading,
      row_number() over (order by s.step_number) as step_index
    from steps as s
  ),
  step_metadata as (
    select case
      when p_step is null then coalesce(
        (
          select jsonb_agg(
            jsonb_build_object(
              'step', s.step_number,
              'title', coalesce(nullif(s.heading, ''), 'Step ' || s.step_index::text)
            )
            order by s.step_number
          )
          from ranked_steps as s
        ),
        '[]'::jsonb
      )
      else '[]'::jsonb
    end as value
  ),
  selected_step as (
    select case when p_step is null then min(b.step_number) else p_step end as step_number
    from expanded_blocks as b
    having p_step is null or bool_or(b.step_number = p_step)
  ),
  selected_blocks as (
    select coalesce(jsonb_agg(b.block order by b.ordinality), '[]'::jsonb) as value
    from expanded_blocks as b
    join selected_step as s on s.step_number = b.step_number
  )
  select
    d.id,
    d.course_id,
    d.week_id,
    d.chapter_id,
    d.title,
    d.description,
    d.order_index,
    d.estimated_minutes,
    d.objectives,
    d.status,
    d.testing_mode,
    (select m.value from step_metadata as m),
    (select b.value from selected_blocks as b)
  from scoped_day as d
  where (p_step is null and not exists (select 1 from expanded_blocks))
     or exists (select 1 from selected_step);
$fn$
;
