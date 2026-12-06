import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, GraduationCap, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSupabaseClient } from "../auth/authService.js";
import { useStudent } from "../context/StudentContext.jsx";

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatSessionDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return {
    day: new Intl.DateTimeFormat("en", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("en", { month: "short" }).format(date).toUpperCase(),
    weekday: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
  };
}

export default function DashboardPage() {
  const { student } = useStudent();
  const [progressRows, setProgressRows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!student.userId) return undefined;
    let active = true;

    async function loadLearningData() {
      setLoading(true);
      setError("");
      try {
        const client = getSupabaseClient();
        const [progressResult, bookingsResult] = await Promise.all([
          client.from("admin_student_progress")
            .select("id, course_name, progress_percent, lessons_completed, lessons_total, updated_at")
            .eq("student_id", student.userId)
            .order("updated_at", { ascending: false }),
          client.from("lesson_bookings")
            .select("id, subject, lesson_topic, session_date, session_time, status, meeting_mode, location_label")
            .eq("user_id", student.userId)
            .gte("session_date", getToday())
            .order("session_date", { ascending: true })
            .order("session_time", { ascending: true }),
        ]);
        if (progressResult.error) throw progressResult.error;
        if (bookingsResult.error) throw bookingsResult.error;
        if (active) {
          setProgressRows(progressResult.data ?? []);
          setBookings(bookingsResult.data ?? []);
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Could not load your learning progress.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLearningData();
    return () => { active = false; };
  }, [student.userId]);

  const completedLessons = progressRows.reduce((total, row) => total + (Number(row.lessons_completed) || 0), 0);
  const plannedLessons = progressRows.reduce((total, row) => total + (Number(row.lessons_total) || 0), 0);
  const averageProgress = progressRows.length
    ? Math.round(progressRows.reduce((total, row) => total + (Number(row.progress_percent) || 0), 0) / progressRows.length)
    : 0;
  const upcomingBookings = useMemo(() => bookings.slice(0, 5), [bookings]);
  const firstName = student.profile?.fullName?.trim().split(/\s+/)[0] || student.email?.split("@")[0] || "Learner";

  return (
    <section className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow"><i /> YOUR LEARNING SPACE</span>
          <h1>Good to see you,<br /><span>{firstName}.</span></h1>
          <p>Every small step brings you closer to new understanding.</p>
        </div>
        <div className="welcome-stamp"><span>YOUR JOURNEY</span><b>✳</b><span>STARTS HERE</span></div>
      </div>

      <div className="stats-grid" aria-label="Learning overview">
        <article className="stat-card"><span className="stat-icon blue"><GraduationCap size={19} /></span><span className="stat-label">MY CLASSES</span><strong>{String(progressRows.length).padStart(2, "0")}</strong><small>Classes with progress tracked</small></article>
        <article className="stat-card"><span className="stat-icon lilac"><BookOpen size={19} /></span><span className="stat-label">LESSONS COMPLETED</span><strong>{completedLessons}</strong><small>{plannedLessons ? `of ${plannedLessons} planned lessons` : "Updated by your administrator"}</small></article>
        <article className="stat-card activity-stat"><span className="stat-icon green"><CalendarDays size={19} /></span><span className="stat-label">UPCOMING SESSIONS</span><strong>{upcomingBookings.length}</strong><small>From your saved bookings</small></article>
      </div>

      {error && <p className="form-error dashboard-data-error" role="alert">{error}</p>}

      <div className="dashboard-section-heading" id="classes">
        <div><span className="eyebrow"><i /> PICK UP WHERE YOU LEFT OFF</span><h2>Your learning progress</h2></div>
        <span className="dashboard-average"><Sparkles size={15} /> Overall {averageProgress}%</span>
      </div>

      {loading ? <p className="dashboard-loading" role="status">Loading your learning progress...</p> : progressRows.length ? (
        <div className="student-progress-list">
          {progressRows.map((row) => {
            const percent = Math.min(100, Math.max(0, Number(row.progress_percent) || 0));
            return (
              <article className="student-progress-card" key={row.id}>
                <div className="student-progress-icon"><BookOpen size={21} /></div>
                <div className="student-progress-main">
                  <span className="eyebrow"><i /> LEARNING PLAN</span>
                  <h3>{row.course_name}</h3>
                  <div className="student-progress-meta"><span>{Number(row.lessons_completed) || 0} of {Number(row.lessons_total) || 0} lessons completed</span><strong>{percent}%</strong></div>
                  <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
                  <p>{percent >= 100 ? "Course progress complete. Great work!" : "Your administrator updates this progress as you learn."}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="dashboard-empty">
          <span className="empty-icon"><BookOpen size={20} /></span>
          <h3>{error ? "Progress is temporarily unavailable" : "Your progress will appear here"}</h3>
          <p>{error ? "Please try again later or contact your administrator." : "Once your administrator adds your classes and progress, you will see lesson completion and class progress here."}</p>
          <Link className="button button-quiet" to="/courses">Explore courses <ArrowRight size={15} /></Link>
        </div>
      )}

      <section className="student-schedule-panel" id="schedule">
        <div className="dashboard-section-heading">
          <div><span className="eyebrow"><i /> COMING UP</span><h2>Learning schedule</h2></div>
          <CalendarDays size={19} />
        </div>
        {loading ? <p className="dashboard-loading" role="status">Loading your schedule...</p> : upcomingBookings.length ? (
          <div className="student-schedule-list">
            {upcomingBookings.map((booking) => {
              const date = formatSessionDate(booking.session_date);
              return <article className="student-schedule-item" key={booking.id}>
                <div className="student-date-block"><strong>{date.day}</strong><span>{date.month}</span></div>
                <div className="student-schedule-info"><strong>{booking.lesson_topic}</strong><span>{booking.subject} · {booking.meeting_mode || "Session"}{booking.location_label ? ` · ${booking.location_label}` : ""}</span><small>{date.weekday}, {booking.session_date}</small></div>
                <span className="student-time-pill">{booking.session_time?.slice(0, 5)} · {booking.status || "pending"}</span>
              </article>;
            })}
          </div>
        ) : <p className="student-schedule-empty">No upcoming sessions yet. Book a lesson to see it on your schedule.</p>}
      </section>

      <footer className="dashboard-quote"><span>✳</span><p>“A little progress each day adds up to big results.”</p><small>KEEP GOING, YOU'RE DOING GREAT</small></footer>
    </section>
  );
}
