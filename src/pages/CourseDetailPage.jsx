import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Video } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import { getSubject } from "../data/courses.js";

const locations = [
  { value: "subang-district", label: "Subang District", mode: "Offline" },
  { value: "subang-regency", label: "Another district in Subang Regency", mode: "Online" },
  { value: "outside-regency", label: "Outside Subang Regency", mode: "Online" },
];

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
    lesson: "",
    description: "",
    address: "",
    location: "",
    date: "",
    time: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selectedLocation = locations.find((location) => location.value === values.location);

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

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!student.authenticated || student.authProvider !== "supabase" || !student.profile) {
      setError("Sign in with your Supabase account and complete your profile before saving a booking.");
      return;
    }

    setBusy(true);
    const booking = {
      ...values,
      subject: subject.name,
      level: selectedLevel,
      meetingMode: selectedLocation.mode,
      locationLabel: selectedLocation.label,
    };
    try {
      const bookingId = await saveBooking(booking);
      navigate("/payment", { state: { booking, bookingId } });
    } catch (saveError) {
      setError(saveError.message || "Could not save your booking. Please try again.");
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
              <div><span className="eyebrow"><i /> YOUR LEARNING GOALS</span><h2>What would you like to learn?</h2></div>
            </div>
            <label htmlFor="lesson-name">Topic or subject</label>
            <input id="lesson-name" name="lesson" value={values.lesson} onChange={(event) => update("lesson", event.target.value)} placeholder="e.g. algebra, tenses, or Newton's laws" required maxLength={100} />
            <label htmlFor="lesson-description">What would you like help with?</label>
            <textarea id="lesson-description" name="description" value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Tell us what you find challenging or what you would like to master." required rows={5} maxLength={1000} />
          </section>

          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">02</span>
              <div><span className="eyebrow"><i /> SESSION LOCATION</span><h2>Where are you located?</h2></div>
            </div>
            <label htmlFor="student-address">Full address</label>
            <input id="student-address" name="address" value={values.address} onChange={(event) => update("address", event.target.value)} placeholder="Street, neighborhood, and nearby landmark" required maxLength={250} autoComplete="street-address" />
            <label htmlFor="student-location">District / area</label>
            <select id="student-location" name="location" value={values.location} onChange={(event) => update("location", event.target.value)} required>
              <option value="" disabled>Select your district or area</option>
              {locations.map((location) => <option key={location.value} value={location.value}>{location.label}</option>)}
            </select>
            {selectedLocation && (
              <div className="meeting-mode" aria-live="polite">
                {selectedLocation.mode === "Offline" ? <MapPin size={18} /> : <Video size={18} />}
                <span><strong>{selectedLocation.mode} session</strong><small>{selectedLocation.mode === "Offline" ? "Available for addresses in Subang District." : "Available for addresses outside Subang District."}</small></span>
              </div>
            )}
          </section>

          <section className="booking-section">
            <div className="booking-section-heading">
              <span className="booking-step">03</span>
              <div><span className="eyebrow"><i /> SESSION SCHEDULE</span><h2>Choose a session time</h2></div>
            </div>
            <div className="booking-schedule">
              <div>
                <label htmlFor="meeting-date">Date</label>
                <input id="meeting-date" name="date" type="date" min={getLocalDate()} value={values.date} onChange={(event) => update("date", event.target.value)} required />
              </div>
              <div>
                <label htmlFor="meeting-time">Time</label>
                <select id="meeting-time" name="time" value={values.time} onChange={(event) => update("time", event.target.value)} required>
                  <option value="" disabled>Select a time</option>
                  <option value="09:00">9:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="13:00">1:00 PM</option>
                  <option value="15:00">3:00 PM</option>
                  <option value="19:00">7:00 PM</option>
                </select>
              </div>
            </div>
            <p className="booking-note"><CalendarDays size={15} /> Your session time will be confirmed before the meeting.</p>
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
          <ul><li>Topic and learning goals</li><li>Address and session format</li><li>Session schedule</li></ul>
        </aside>
      </div>
    </main>
  );
}
