-- Booking hardening: reject past-dated bookings and revoke direct trigger-function access.
-- Existing rows are kept unchanged; if you need every legacy row validated,
-- run the validate constraint statement manually after reviewing old data.

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.lesson_bookings'::regclass
      and conname = 'lesson_bookings_session_date_future_check'
  ) then
    alter table public.lesson_bookings
      add constraint lesson_bookings_session_date_future_check
      check (session_date >= pg_catalog.current_date);
  end;
end;
$$;

revoke all on function public.prevent_lesson_booking_time_conflicts()
  from public, anon, authenticated;
