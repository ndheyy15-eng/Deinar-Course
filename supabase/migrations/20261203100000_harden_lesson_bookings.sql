-- Booking hardening: reject past-dated bookings and revoke direct trigger-function access.
-- Existing rows are kept unchanged; the trigger applies to new and updated rows.

create or replace function public.prevent_past_lesson_bookings()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.session_date < current_date then
    raise exception 'Lesson bookings cannot be made for a past date.'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists lesson_bookings_prevent_past_date
  on public.lesson_bookings;

create trigger lesson_bookings_prevent_past_date
  before insert or update of session_date
  on public.lesson_bookings
  for each row execute function public.prevent_past_lesson_bookings();

revoke all on function public.prevent_past_lesson_bookings()
  from public, anon, authenticated;

revoke all on function public.prevent_lesson_booking_time_conflicts()
  from public, anon, authenticated;
