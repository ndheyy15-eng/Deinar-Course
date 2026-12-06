import { ArrowRight, BookOpen, CalendarDays, GraduationCap, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSupabaseClient } from "../auth/authService.js";
import "../styles/admin.css";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S";
}

export default function AdminPage() {
  const [students, setStudents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [progress, setProgress] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const client = getSupabaseClient();
      const [studentsResult, bookingsResult, progressResult] = await Promise.all([
        client.rpc("admin_list_students"),
        client.from("lesson_bookings").select("id, user_id, subject, lesson_topic, session_date, session_time, status, created_at").order("created_at", { ascending: false }).limit(100),
        client.from("admin_student_progress").select("student_id, progress_percent"),
      ]);
      if (studentsResult.error) throw studentsResult.error;
      if (bookingsResult.error) throw bookingsResult.error;
      if (progressResult.error) throw progressResult.error;
      setStudents(studentsResult.data ?? []);
      setBookings(bookingsResult.data ?? []);
      setProgress(progressResult.data ?? []);
    } catch (loadError) {
      setError(loadError.message || "Could not load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredStudents = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return students;
    return students.filter((student) => [student.full_name, student.email, student.education_level, student.interest]
      .some((value) => String(value ?? "").toLowerCase().includes(search)));
  }, [students, query]);

  const progressByStudent = useMemo(() => {
    const grouped = new Map();
    progress.forEach((item) => {
      const values = grouped.get(item.student_id) ?? [];
      values.push(Number(item.progress_percent) || 0);
      grouped.set(item.student_id, values);
    });
    return grouped;
  }, [progress]);

  const averageProgress = progress.length
    ? Math.round(progress.reduce((total, item) => total + (Number(item.progress_percent) || 0), 0) / progress.length)
    : 0;
  const upcomingSessions = bookings.filter((booking) => booking.session_date >= new Date().toISOString().slice(0, 10));
  const pendingSessions = bookings.filter((booking) => booking.status === "pending").length;
  const recentBookings = bookings.slice(0, 5);

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/admin"><span className="admin-brand-mark">D</span><span>DEINAR <small>COURSE</small></span></Link>
        <div className="admin-profile"><span className="admin-avatar">D</span><span><strong>Deinar Ashar</strong><small>Administrator</small></span></div>
        <p className="admin-side-caption">ADMIN WORKSPACE</p>
        <nav className="admin-nav" aria-label="Admin navigation">
          <a className="active" href="#overview"><BookOpen size={17} /> Overview</a>
          <a href="#students"><Users size={17} /> Students <span>{students.length}</span></a>
          <a href="#sessions"><CalendarDays size={17} /> Session schedule</a>
        </nav>
        <div className="admin-side-bottom"><ShieldCheck size={18} /><strong>Administrator workspace</strong><small>Manage student learning activity.</small></div>
      </aside>

      <section className="admin-main-area" id="overview">
        <header className="admin-topbar"><span>DEINAR <b>/</b> ADMIN WORKSPACE</span><span className="admin-online"><i /> Secure administrator session</span></header>
        <div className="admin-content">
          <header className="admin-heading">
            <div><span className="admin-eyebrow">ADMIN CONTROL CENTER</span><h1>Welcome back,<br /><span>Deinar.</span></h1><p>Track learning progress and manage student activity in one place.</p></div>
            <button type="button" className="admin-refresh" onClick={loadData} disabled={loading}><RefreshCw size={15} /> Refresh data</button>
          </header>

          <section className="admin-stats" aria-label="Admin overview">
            <article><span><Users size={17} /></span><small>TOTAL STUDENTS</small><strong>{students.length}</strong><p>Registered student profiles</p></article>
            <article><span><BookOpen size={17} /></span><small>ACTIVE SUBJECTS</small><strong>{new Set(bookings.map((item) => item.subject).filter(Boolean)).size}</strong><p>Subjects in lesson bookings</p></article>
            <article><span><GraduationCap size={17} /></span><small>AVERAGE PROGRESS</small><strong>{averageProgress}%</strong><p>{progress.length ? "Across tracked student classes" : "No learning progress recorded yet"}</p></article>
            <article><span><CalendarDays size={17} /></span><small>UPCOMING SESSIONS</small><strong>{upcomingSessions.length}</strong><p>{pendingSessions} awaiting confirmation</p></article>
          </section>

          {error && <p className="admin-message admin-error" role="alert">{error}</p>}
          <section className="admin-dashboard-grid">
            <article className="admin-panel" id="students">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">STUDENT TRACKING</span><h2>Student progress</h2></div><span className="admin-count">{students.length} students</span></div>
              <label className="admin-search"><Search size={16} /><span className="visually-hidden">Search students</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search account, name, or interest" /></label>
              {loading ? <p className="admin-empty" role="status">Loading dashboard data...</p> : filteredStudents.length === 0 ? <p className="admin-empty">No students found.</p> : (
                <div className="admin-table-wrap"><table className="admin-table">
                  <thead><tr><th>STUDENT</th><th>COURSE INTEREST</th><th>PROGRESS</th><th>PROFILE</th></tr></thead>
                  <tbody>{filteredStudents.map((student) => {
                    const entries = progressByStudent.get(student.id) ?? [];
                    const percent = entries.length ? Math.round(entries.reduce((sum, value) => sum + value, 0) / entries.length) : 0;
                    return <tr key={student.id}>
                      <td><span className="admin-student-cell"><span className="admin-student-avatar">{initials(student.full_name)}</span><span><strong>{student.full_name || "Student"}</strong><small>{student.email} · {student.education_level || "Level not set"}</small></span></span></td>
                      <td><span className="admin-subject-tag">{student.interest || "Not specified"}</span></td>
                      <td><span className="admin-progress"><i><b style={{ width: `${percent}%` }} /></i><strong>{entries.length ? `${percent}%` : "Not set"}</strong></span></td>
                      <td><Link className="admin-view-link" to={`/admin/students/${student.id}`}>Manage student <ArrowRight size={14} /></Link></td>
                    </tr>;
                  })}</tbody>
                </table></div>
              )}
            </article>

            <aside className="admin-panel admin-activity" id="sessions">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">BOOKING ACTIVITY</span><h2>Recent sessions</h2></div></div>
              {recentBookings.length === 0 ? <p className="admin-empty">No lesson bookings yet.</p> : <div className="admin-session-list">{recentBookings.map((booking) => {
                const student = students.find((item) => item.id === booking.user_id);
                return <article className="admin-session-item" key={booking.id}><span className="admin-session-icon"><CalendarDays size={16} /></span><span><strong>{student?.full_name || "Student"} · {booking.subject}</strong><small>{booking.lesson_topic} · {booking.session_date} {booking.session_time?.slice(0, 5)}</small><em>{booking.status || "pending"}</em></span></article>;
              })}</div>}
            </aside>
          </section>
          <footer className="admin-footer">DEINAR COURSE <b>·</b> ADMIN WORKSPACE</footer>
        </div>
      </section>
    </main>
  );
}
