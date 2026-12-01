alter table public.lesson_bookings
  add constraint lesson_bookings_session_time_hours_check
  check (
    session_time >= time '10:00'
    and session_time <= time '18:00'
    and pg_catalog.date_part('minute', session_time) = 0
    and pg_catalog.date_part('second', session_time) = 0
  )
  not valid;

create index lesson_bookings_session_date_time_idx
  on public.lesson_bookings (session_date, session_time);

create or replace function public.prevent_lesson_booking_time_conflicts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.session_date::text || ':' || new.session_time::text, 0)
  );

  if exists (
    select 1
    from public.lesson_bookings as booking
    where booking.session_date = new.session_date
      and booking.session_time = new.session_time
      and booking.id is distinct from new.id
  ) then
    raise exception 'That lesson time is already booked.'
      using errcode = '23505';
  end if;

  return new;
end;
$$;

create trigger lesson_bookings_prevent_time_conflicts
  before insert or update of session_date, session_time
  on public.lesson_bookings
  for each row execute function public.prevent_lesson_booking_time_conflicts();

create or replace function public.get_booked_lesson_times(p_session_date date)
returns table (session_time time without time zone)
language sql
security definer
set search_path = ''
as $$
  select distinct booking.session_time
  from public.lesson_bookings as booking
  where booking.session_date = p_session_date
  order by booking.session_time;
$$;

revoke all on function public.get_booked_lesson_times(date) from public, anon;
grant execute on function public.get_booked_lesson_times(date) to anon, authenticated;
