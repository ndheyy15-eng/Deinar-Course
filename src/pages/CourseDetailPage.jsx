import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getBookedLessonTimes } from "../auth/authService.js";
import { useStudent } from "../context/StudentContext.jsx";
import { getSubject } from "../data/courses.js";

const locations = [
  { value: "subang-district", label: "Subang District", modes: ["Offline", "Online"] },
  { value: "subang-regency", label: "Another district in Subang Regency", modes: ["Online"] },
  { value: "outside-regency", label: "Outside Subang Regency", modes: ["Online"] },
];
const sessionTimes = Array.from({ length: 9 }, (_, index) => `${String(index + 10).padStart(2, "0")}:00`);

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function CourseDetailPage() {
  const { subjectId, level } = useParams();
  const navigate = useNavigate();
  const { student, saveBooking } = useStudent();
  const subject = getSubject(subjectId);
  const selectedLevel = subject?.levels.find((item) => item.toLowerCase() === level);
  const [values, setValues] = useState({
    fullName: "",
    lesson: "",
    description: "",
    address: "",
    location: "",
    meetingMode: "",
    date: "",
    time: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [bookedTimes, setBookedTimes] = useState([]);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const selectedLocation = locations.find((location) => location.value === values.location);
  const availableModes = selectedLocation?.modes ?? [];

  useEffect(() => {
    if (student.profile?.fullName) {
      setValues((current) => ({
        ...current,
        fullName: current.fullName || student.profile.fullName,
      }));
    }
  }, [student.profile]);

  useEffect(() => {
    if (!values.date) {
      setBookedTimes([]);
      setAvailabilityError("");
      setAvailabilityLoading(false);
      return undefined;
    }

    let active = true;
    setAvailabilityLoading(true);
    setAvailabilityError("");
    getBookedLessonTimes(values.date).then((times) => {
      if (active) setBookedTimes(times);
    }).catch((loadError) => {
      if (active) setAvailabilityError(loadError.message || "Could not load available session times.");
    }).finally(() => {
      if (active) setAvailabilityLoading(false);
    });

    return () => {
      active = false;
    };
  }, [values.date]);

  if (!subject || !selectedLevel) {
    return (
      <main className="not-found">
        <span className="eyebrow"><i /> CLASS NOT FOUND</span>
        <h1>Please choose a class again.</h1>
        <Link className="button button-primary" to="/courses">Back to courses <ArrowRight size={16} /></Link>
      </main>
    );
  }

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function updateLocation(value) {
    const location = locations.find((item) => item.value === value);
    setValues((current) => ({
      ...current,
      location: value,
      meetingMode: location?.modes.length === 1 ? location.modes[0] : "",
    }));
  }

  function updateDate(value) {
    setValues((current) => ({ ...current, date: value, time: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!student.authenticated || student.authProvider !== "supabase" || !student.profile) {
      setError("Sign in with your Supabase account and complete your profile before saving a booking.");
      return;
    }
    if (!values.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (availabilityLoading) {
      setError("Please wait while available session times are loading.");
      return;
    }
    if (availabilityError || bookedTimes.includes(values.time)) {
      setError(availabilityError || "That time is no longer available. Please choose another time.");
      return;
    }

    setBusy(true);
    const booking = {
      ...values,
      fullName: values.fullName.trim(),
      subject: subject.name,
      level: selectedLevel,
      locationLabel: selectedLocation.label,
    };
    try {
      const bookingId = await saveBooking(booking);
      navigate("/payment", { state: { booking, bookingId } });
    } catch (saveError) {
      setError(saveError.message || "Could not save your booking. Please try again.");
      if (saveError.message?.includes("just booked")) {
        getBookedLessonTimes(values.date).then(setBookedTimes).catch((loadError) => {
          setAvailabilityError(loadError.message || "Could not refresh available session times.");
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="booking-page">
      <header className="booking-hero">
        <div className="booking-hero-inner">
          <Link className="back-link" to={`/courses?category=${subject.id}`}><ArrowLeft size={16} /> Back to level selection</Link>
          <span className="eyebrow"><i /> BOOKING FORM</span>
          <h1>{subject.name}<br /><span>{selectedLevel}</span></h1>
          <p>Tell us what you would like to learn and choose a time for your session.</p>
        </div>
      </header>

      <div className="booking-content">
        <form className="booking-form" onSubmit={handleSubmit}>
          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">01</span>
              <div><span className="eyebrow"><i /> YOUR INFORMATION</span><h2>Tell us who you are</h2></div>
            </div>
            <label htmlFor="student-full-name">Full name</label>
            <input id="student-full-name" name="fullName" type="text" value={values.fullName} onChange={(event) => update("fullName", event.target.value)} placeholder="Enter your full name" required minLength={2} maxLength={100} autoComplete="name" />
          </section>

          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">02</span>
              <div><span className="eyebrow"><i /> YOUR LEARNING GOALS</span><h2>What would you like to learn?</h2></div>
            </div>
            <label htmlFor="lesson-name">Topic or subject</label>
            <input id="lesson-name" name="lesson" value={values.lesson} onChange={(event) => update("lesson", event.target.value)} placeholder="e.g. algebra, tenses, or Newton's laws" required maxLength={100} />
            <label htmlFor="lesson-description">What would you like help with?</label>
            <textarea id="lesson-description" name="description" value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Tell us what you find challenging or what you would like to master." required rows={5} maxLength={1000} />
          </section>

          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">03</span>
              <div><span className="eyebrow"><i /> SESSION LOCATION</span><h2>Where are you located?</h2></div>
            </div>
            <label htmlFor="student-address">Full address</label>
            <input id="student-address" name="address" value={values.address} onChange={(event) => update("address", event.target.value)} placeholder="Street, neighborhood, and nearby landmark" required maxLength={300} />
            <label htmlFor="student-location">District / area</label>
            <select id="student-location" name="location" value={values.location} onChange={(event) => updateLocation(event.target.value)} required>
              <option value="" disabled>Select your district or area</option>
              {locations.map((location) => <option key={location.value} value={location.value}>{location.label}</option>)}
            </select>
            {selectedLocation && availableModes.length > 1 && (
              <>
                <label htmlFor="meeting-mode">Meeting format</label>
                <select id="meeting-mode" name="meetingMode" value={values.meetingMode} onChange={(event) => update("meetingMode", event.target.value)} required>
                  <option value="" disabled>Select online or offline</option>
                  {availableModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
                </select>
              </>
            )}
            {selectedLocation && values.meetingMode && (
              <div className="meeting-mode" aria-live="polite">
                {values.meetingMode === "Offline" ? <MapPin size={18} /> : <Video size={18} />}
                <span><strong>{values.meetingMode} session</strong><small>{values.meetingMode === "Offline" ? "Available for addresses in Subang District." : "Available for all areas."}</small></span>
              </div>
            )}
          </section>

          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">04</span>
              <div><span className="eyebrow"><i /> SESSION SCHEDULE</span><h2>Choose a session time</h2></div>
            </div>
            <div className="booking-schedule">
              <div>
                <label htmlFor="meeting-date">Date</label>
                <input id="meeting-date" name="date" type="date" min={getLocalDate()} value={values.date} onChange={(event) => updateDate(event.target.value)} required />
              </div>
              <div>
                <label htmlFor="meeting-time">Time</label>
                <select id="meeting-time" name="time" value={values.time} onChange={(event) => update("time", event.target.value)} required disabled={!values.date || availabilityLoading || Boolean(availabilityError)}>
                  <option value="" disabled>{!values.date ? "Select a date first" : availabilityLoading ? "Loading available times..." : "Select an available time"}</option>
                  {sessionTimes.filter((time) => !bookedTimes.includes(time)).map((time) => (
                    <option key={time} value={time}>{new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(`2000-01-01T${time}:00`))}</option>
                  ))}
                </select>
              </div>
            </div>
            {availabilityError
              ? <p className="form-error" role="alert">{availabilityError}</p>
              : <p className="booking-note"><CalendarDays size={15} /> Available session times are 10:00 AM to 6:00 PM.</p>}
          </section>

          {error && <p className="form-error" role="alert">{error} <Link to="/login">Log in</Link></p>}
          <button className="button button-primary booking-submit" type="submit" disabled={busy}>{busy ? "Saving booking..." : "Continue to payment"} <ArrowRight size={17} /></button>
        </form>
        <aside className="booking-summary">
          <span className="eyebrow"><i /> CLASS SUMMARY</span>
          <h2>{subject.name}</h2>
          <p>{selectedLevel} level</p>
          <div className="booking-summary-divider" />
          <span>Booking details</span>
          <ul><li>Full name and learning goals</li><li>Address and session format</li><li>Session schedule</li></ul>
        </aside>
      </div>
    </main>
  );
}
