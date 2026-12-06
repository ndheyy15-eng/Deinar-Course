-- Admin-only learning progress and private student notes.
-- Depends on private.admin_users and public.is_admin() from the admin access setup.

create table if not exists public.admin_student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  course_name text not null,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  lessons_completed integer not null default 0 check (lessons_completed >= 0),
  lessons_total integer not null default 0 check (lessons_total >= 0),
  updated_at timestamptz not null default now(),
  unique (student_id, course_name),
  check (lessons_total >= lessons_completed)
);

create table if not exists public.admin_student_notes (
  student_id uuid primary key references public.student_profiles(id) on delete cascade,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.admin_student_progress enable row level security;
alter table public.admin_student_notes enable row level security;

grant select, insert, update, delete on public.admin_student_progress to authenticated;
grant select, insert, update, delete on public.admin_student_notes to authenticated;

drop policy if exists "Admins manage student progress" on public.admin_student_progress;
create policy "Admins manage student progress"
  on public.admin_student_progress for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage student notes" on public.admin_student_notes;
create policy "Admins manage student notes"
  on public.admin_student_notes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.admin_list_students()
returns table (
  id uuid,
  full_name text,
  email text,
  education_level text,
  interest text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select profile.id, profile.full_name, profile.email,
         profile.education_level, profile.interest, profile.created_at
  from public.student_profiles as profile
  where public.is_admin()
    and not exists (
      select 1 from private.admin_users as admins
      where admins.user_id = profile.id
    )
  order by profile.created_at desc;
$$;

revoke all on function public.admin_list_students() from public, anon;
grant execute on function public.admin_list_students() to authenticated;

-- Keep the generic table query from changing administrator profiles.
drop policy if exists "Admins can update all student profiles" on public.student_profiles;
drop policy if exists "Admins can update student profiles" on public.student_profiles;
create policy "Admins can update student profiles"
  on public.student_profiles for update to authenticated
  using (
    public.is_admin()
    and not exists (
      select 1 from private.admin_users as admins
      where admins.user_id = student_profiles.id
    )
  )
  with check (
    public.is_admin()
    and not exists (
      select 1 from private.admin_users as admins
      where admins.user_id = student_profiles.id
    )
  );
