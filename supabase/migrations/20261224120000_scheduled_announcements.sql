-- Scheduled announcements: an announcement whose created_at is in the future stays hidden
-- until then, and its push job waits for next_attempt_at (the push cron runs every 5 minutes).
drop policy if exists "announcements_select_eligible_students" on public.announcements;
create policy "announcements_select_eligible_students" on public.announcements for select to authenticated
  using (
    exists (select 1 from public.students s where s.auth_user_id = (auth.uid())::text)
    and (audience = 'all' or public.viewer_is_admin())
    and created_at <= now()
  );
