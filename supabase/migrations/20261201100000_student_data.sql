create table if not exists public.student_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  education_level text not null,
  interest text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null,
  level text not null,
  lesson_topic text not null,
  description text not null,
  address text not null,
  location text not null,
  meeting_mode text not null,
  location_label text not null,
  session_date date not null,
  session_time time not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists lesson_bookings_user_id_created_at_idx
  on public.lesson_bookings (user_id, created_at desc);

create or replace function public.set_student_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger student_profiles_updated_at
  before update on public.student_profiles
  for each row execute function public.set_student_profile_updated_at();

alter table public.student_profiles enable row level security;
alter table public.lesson_bookings enable row level security;

grant select, insert, update on public.student_profiles to authenticated;
grant select, insert on public.lesson_bookings to authenticated;

create policy "Students can view their own profile"
  on public.student_profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Students can create their own profile"
  on public.student_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Students can update their own profile"
  on public.student_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Students can view their own bookings"
  on public.lesson_bookings for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Students can create their own bookings"
  on public.lesson_bookings for insert
  to authenticated
  with check (auth.uid() = user_id);
