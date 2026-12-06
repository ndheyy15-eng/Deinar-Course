-- The browser app relies on public.is_admin() for its /admin route guard.
-- This function should already exist from the admin-access SQL setup.
-- These policies grant admins read and update access to student profile records.

grant select, update on public.student_profiles to authenticated;

drop policy if exists "Admins can view all student profiles" on public.student_profiles;
create policy "Admins can view all student profiles"
  on public.student_profiles
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update all student profiles" on public.student_profiles;
create policy "Admins can update all student profiles"
  on public.student_profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
