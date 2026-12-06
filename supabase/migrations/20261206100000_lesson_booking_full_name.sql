alter table public.lesson_bookings
  add column if not exists full_name text;

-- Preserve the student's profile name for existing bookings where possible.
update public.lesson_bookings as booking
set full_name = profile.full_name
from public.student_profiles as profile
where profile.id = booking.user_id
  and nullif(pg_catalog.btrim(booking.full_name), '') is null;

create or replace function public.set_lesson_booking_full_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if nullif(pg_catalog.btrim(new.full_name), '') is null then
    select profile.full_name
      into new.full_name
      from public.student_profiles as profile
      where profile.id = new.user_id;
  end if;

  if nullif(pg_catalog.btrim(new.full_name), '') is null then
    raise exception 'Full name is required for a lesson booking.'
      using errcode = '23502';
  end if;

  new.full_name := pg_catalog.btrim(new.full_name);
  return new;
end;
$$;

drop trigger if exists lesson_bookings_set_full_name on public.lesson_bookings;
create trigger lesson_bookings_set_full_name
  before insert or update of full_name, user_id
  on public.lesson_bookings
  for each row execute function public.set_lesson_booking_full_name();

alter table public.lesson_bookings
  add constraint lesson_bookings_full_name_not_blank
  check (nullif(pg_catalog.btrim(full_name), '') is not null)
  not valid;
