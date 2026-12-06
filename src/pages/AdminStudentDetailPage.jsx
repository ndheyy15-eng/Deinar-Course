import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSupabaseClient } from "../auth/authService.js";
import "../styles/admin.css";

const blankProgress = () => ({ course_name: "", progress_percent: 0, lessons_completed: 0, lessons_total: 0 });

export default function AdminStudentDetailPage() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [progressRows, setProgressRows] = useState([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const client = getSupabaseClient();
      const [profileResult, progressResult, notesResult] = await Promise.all([
        client.rpc("admin_list_students").eq("id", studentId).single(),
        client.from("admin_student_progress").select("id, course_name, progress_percent, lessons_completed, lessons_total").eq("student_id", studentId).order("course_name"),
        client.from("admin_student_notes").select("notes").eq("student_id", studentId).maybeSingle(),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (progressResult.error) throw progressResult.error;
      if (notesResult.error) throw notesResult.error;
      setStudent(profileResult.data);
      setProgressRows(progressResult.data ?? []);
      setNotes(notesResult.data?.notes ?? "");
    } catch (loadError) {
      setError(loadError.message || "Could not load this student.");
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => { loadStudent(); }, [loadStudent]);

  function updateProgress(index, field, value) {
    setProgressRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
  }

  function addCourse() { setProgressRows((current) => [...current, blankProgress()]); }
  function removeCourse(index) { setProgressRows((current) => current.filter((_, rowIndex) => rowIndex !== index)); }

  async function saveChanges() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const client = getSupabaseClient();
      const normalized = progressRows.map((row) => {
        const completed = Math.max(0, Number(row.lessons_completed) || 0);
        const total = Math.max(0, Number(row.lessons_total) || 0);
        return {
          ...(row.id ? { id: row.id } : {}),
          student_id: studentId,
          course_name: row.course_name.trim(),
          progress_percent: Math.min(100, Math.max(0, Number(row.progress_percent) || 0)),
          lessons_completed: completed,
          lessons_total: Math.max(completed, total),
        };
      });
      if (normalized.some((row) => !row.course_name)) throw new Error("Each learning plan needs a course name.");
      if (normalized.length) {
        const { error: progressError } = await client.from("admin_student_progress").upsert(normalized, { onConflict: "id" });
        if (progressError) throw progressError;
      }
      const currentIds = normalized.map((row) => row.id).filter(Boolean);
      const removedIds = progressRows.filter((row) => row.id && !currentIds.includes(row.id)).map((row) => row.id);
      if (removedIds.length) {
        const { error: deleteError } = await client.from("admin_student_progress").delete().in("id", removedIds);
        if (deleteError) throw deleteError;
      }
      const { error: notesError } = await client.from("admin_student_notes").upsert({ student_id: studentId, notes: notes.trim() }, { onConflict: "student_id" });
      if (notesError) throw notesError;
      setNotice("Learning progress and notes saved.");
      await loadStudent();
    } catch (saveError) {
      setError(saveError.message || "Could not save student progress.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="admin-page admin-detail-page"><p className="admin-empty" role="status">Loading student record...</p></main>;
  if (!student) return <main className="admin-page admin-detail-page"><p className="admin-message admin-error" role="alert">{error || "Student not found."}</p><Link className="admin-view-link" to="/admin"><ArrowLeft size={15} /> Back to students</Link></main>;

  const average = progressRows.length ? Math.round(progressRows.reduce((sum, row) => sum + Number(row.progress_percent || 0), 0) / progressRows.length) : 0;
  const completedLessons = progressRows.reduce((sum, row) => sum + Number(row.lessons_completed || 0), 0);
  const totalLessons = progressRows.reduce((sum, row) => sum + Number(row.lessons_total || 0), 0);

  return (
    <main className="admin-page admin-detail-page">
      <header className="admin-detail-top"><Link className="admin-back-link" to="/admin"><ArrowLeft size={16} /> Back to students</Link><span className="admin-detail-label">STUDENT LEARNING RECORD</span></header>
      <section className="admin-detail-heading"><span className="admin-student-avatar large">{student.full_name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S"}</span><div><span className="admin-eyebrow">STUDENT ACCOUNT</span><h1>{student.full_name || "Student"}</h1><p>{student.email} · {student.education_level || "Education level not set"} · {student.interest || "Course interest not set"}</p></div></section>

      {error && <p className="admin-message admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-message admin-success" role="status">{notice}</p>}

      <div className="admin-detail-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">LEARNING PLAN</span><h2>Class progress</h2></div><button className="admin-refresh" type="button" onClick={addCourse}><Plus size={15} /> Add class</button></div>
          {progressRows.length === 0 && <p className="admin-empty">No classes tracked yet. Add a class to record this student's progress.</p>}
          <div className="admin-progress-editor">{progressRows.map((row, index) => <article className="admin-progress-row" key={row.id || `new-${index}`}>
            <div className="admin-progress-fields">
              <label>Class or course<input value={row.course_name} onChange={(event) => updateProgress(index, "course_name", event.target.value)} placeholder="e.g. Senior School Physics" /></label>
              <label>Progress (%)<input type="number" min="0" max="100" value={row.progress_percent} onChange={(event) => updateProgress(index, "progress_percent", event.target.value)} /></label>
              <label>Lessons completed<input type="number" min="0" value={row.lessons_completed} onChange={(event) => updateProgress(index, "lessons_completed", event.target.value)} /></label>
              <label>Total lessons<input type="number" min="0" value={row.lessons_total} onChange={(event) => updateProgress(index, "lessons_total", event.target.value)} /></label>
            </div>
            <div className="admin-progress-track"><i style={{ width: `${Math.min(100, Math.max(0, Number(row.progress_percent) || 0))}%` }} /></div>
            <button className="admin-remove" type="button" onClick={() => removeCourse(index)} aria-label={`Remove ${row.course_name || "class"}`}><Trash2 size={15} /> Remove class</button>
          </article>)}</div>
        </section>

        <aside className="admin-panel admin-summary-panel"><span className="admin-eyebrow">AT A GLANCE</span><h2>Learning summary</h2><div className="admin-summary-metric"><span>Average progress</span><strong>{average}%</strong></div><div className="admin-progress-track"><i style={{ width: `${average}%` }} /></div><div className="admin-summary-metric"><span>Classes tracked</span><strong>{progressRows.length}</strong></div><div className="admin-summary-metric"><span>Lessons completed</span><strong>{completedLessons}{totalLessons ? ` / ${totalLessons}` : ""}</strong></div></aside>

        <section className="admin-panel admin-notes-panel"><span className="admin-eyebrow">ADMIN NOTES</span><h2>Learning notes</h2><label className="admin-notes-field"><span>Private notes for this student</span><textarea rows="5" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Learning goals, observations, or follow-up notes..." /></label></section>
      </div>
      <div className="admin-detail-actions"><button className="admin-save" type="button" onClick={saveChanges} disabled={saving}><Save size={15} /> {saving ? "Saving..." : "Save learning record"}</button></div>
    </main>
  );
}
