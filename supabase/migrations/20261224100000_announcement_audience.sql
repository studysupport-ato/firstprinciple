-- Announcement audience and tap link.
-- 'all' (default): every student, as before.
-- 'admin_phones': only admin accounts see it in the app, and push goes only to their phones.

alter table public.announcements add column if not exists audience text not null default 'all';
alter table public.announcements drop constraint if exists announcements_audience_check;
alter table public.announcements add constraint announcements_audience_check check (audience in ('all', 'admin_phones'));
alter table public.announcements add column if not exists link_path text;
alter table public.announcements drop constraint if exists announcements_link_path_check;
alter table public.announcements add constraint announcements_link_path_check
  check (link_path is null or (link_path ~ '^/[A-Za-z0-9/_?=&.-]*$' and length(link_path) <= 200));

drop policy if exists "announcements_select_eligible_students" on public.announcements;
create policy "announcements_select_eligible_students" on public.announcements for select to authenticated
  using (
    exists (select 1 from public.students s where s.auth_user_id = (auth.uid())::text)
    and (audience = 'all' or public.viewer_is_admin())
  );

create or replace function public.create_announcement_with_push_job_v2(
  p_title text,
  p_message text,
  p_sender_id text,
  p_enqueue_push boolean,
  p_audience text,
  p_link_path text
)
returns table (id text, title text, message text, sender_id text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_announcement_id text;
  v_now timestamptz := now();
begin
  insert into public.announcements (title, message, sender_id, created_at, audience, link_path)
  values (btrim(p_title), btrim(p_message), p_sender_id, v_now, coalesce(p_audience, 'all'), nullif(btrim(coalesce(p_link_path, '')), ''))
  returning public.announcements.id into v_announcement_id;

  if p_enqueue_push then
    insert into public.push_delivery_jobs (announcement_id, status, next_attempt_at, created_at, updated_at)
    values (v_announcement_id, 'pending', v_now, v_now, v_now)
    on conflict (announcement_id) do nothing;
  end if;

  return query
    select a.id, a.title, a.message, a.sender_id, a.created_at
    from public.announcements a where a.id = v_announcement_id;
end;
$$;

revoke all on function public.create_announcement_with_push_job_v2(text, text, text, boolean, text, text) from public, anon, authenticated;
grant execute on function public.create_announcement_with_push_job_v2(text, text, text, boolean, text, text) to service_role;
