-- Browser route guard: public.is_admin()
-- Student profile administration policies for Supabase.

-- Ensure authenticated users can execute reads/updates required by RLS.
-- Table ownership remains with postgres, while policies control row access.
grant select, update on public.student_profiles to authenticated;

drop policy if exists "Admins can view all student profiles"
  on public.student_profiles;
create policy "Admins can view all student profiles"
  on public.student_profiles
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update all student profiles"
  on public.student_profiles;
create policy "Admins can update all student profiles"
  on public.student_profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
