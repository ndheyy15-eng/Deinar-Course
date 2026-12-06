-- Students can read their own progress rows, but admin notes remain private.
drop policy if exists "Students can view their own learning progress"
  on public.admin_student_progress;
create policy "Students can view their own learning progress"
  on public.admin_student_progress
  for select
  to authenticated
  using (auth.uid() = student_id);

grant select on public.admin_student_progress to authenticated;
