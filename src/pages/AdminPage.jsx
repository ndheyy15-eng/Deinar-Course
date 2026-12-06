import { ArrowLeft, RefreshCw, Save, Search, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSupabaseClient } from "../auth/authService.js";
import "../styles/admin.css";

const EMPTY_PROFILE = { full_name: "", education_level: "", interest: "" };

export default function AdminPage() {
  const [profiles, setProfiles] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadProfiles() {
    setLoading(true);
    setError("");
    try {
      const { data, error: loadError } = await getSupabaseClient()
        .from("student_profiles")
        .select("id, full_name, email, education_level, interest, created_at")
        .order("created_at", { ascending: false });
      if (loadError) throw loadError;
      setProfiles(data ?? []);
      setDrafts(Object.fromEntries((data ?? []).map((profile) => [profile.id, {
        full_name: profile.full_name ?? "",
        education_level: profile.education_level ?? "",
        interest: profile.interest ?? "",
      }])));
    } catch (loadError) {
      setError(loadError.message || "Could not load student profiles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  const filteredProfiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return profiles;
    return profiles.filter((profile) => [profile.full_name, profile.email, profile.education_level, profile.interest]
      .some((value) => String(value ?? "").toLowerCase().includes(normalizedQuery)));
  }, [profiles, query]);

  function updateDraft(profileId, field, value) {
    setDrafts((current) => ({
      ...current,
      [profileId]: { ...current[profileId], [field]: value },
    }));
  }

  async function saveProfile(profileId) {
    setSavingId(profileId);
    setError("");
    setNotice("");
    try {
      const draft = drafts[profileId] ?? EMPTY_PROFILE;
      const { data, error: saveError } = await getSupabaseClient()
        .from("student_profiles")
        .update({
          full_name: draft.full_name.trim(),
          education_level: draft.education_level.trim(),
          interest: draft.interest.trim(),
        })
        .eq("id", profileId)
        .select("id, full_name, email, education_level, interest, created_at")
        .single();
      if (saveError) throw saveError;
      setProfiles((current) => current.map((profile) => profile.id === profileId ? data : profile));
      setNotice(`Changes saved for ${data.full_name}.`);
    } catch (saveError) {
      setError(saveError.message || "Could not save this student profile.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="admin-back-link" to="/"><ArrowLeft size={16} /> Back to website</Link>
        <span className="admin-badge"><ShieldCheck size={15} /> ADMIN ONLY</span>
        <h1>Student management</h1>
        <p>View and update student profile information. Changes are saved to Supabase.</p>
      </header>

      <section className="admin-panel" aria-labelledby="students-title">
        <div className="admin-panel-heading">
          <div>
            <span className="eyebrow"><i /> ADMINISTRATION</span>
            <h2 id="students-title">Student profiles <span>{profiles.length}</span></h2>
          </div>
          <button className="admin-refresh" type="button" onClick={loadProfiles} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        <label className="admin-search">
          <Search size={16} />
          <span className="visually-hidden">Search students</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, level, or interest" />
        </label>

        {error && <p className="admin-message admin-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-success" role="status">{notice}</p>}
        {loading ? <p className="admin-empty" role="status">Loading student profiles...</p> : filteredProfiles.length === 0 ? (
          <p className="admin-empty">No student profiles found.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Full name</th>
                  <th scope="col">Education level</th>
                  <th scope="col">Course interest</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredProfiles.map((profile) => {
                  const draft = drafts[profile.id] ?? EMPTY_PROFILE;
                  const isSaving = savingId === profile.id;
                  return (
                    <tr key={profile.id}>
                      <td className="admin-student-email">{profile.email}</td>
                      <td><input aria-label={`Full name for ${profile.email}`} value={draft.full_name} onChange={(event) => updateDraft(profile.id, "full_name", event.target.value)} maxLength={150} /></td>
                      <td><input aria-label={`Education level for ${profile.email}`} value={draft.education_level} onChange={(event) => updateDraft(profile.id, "education_level", event.target.value)} maxLength={80} /></td>
                      <td><input aria-label={`Course interest for ${profile.email}`} value={draft.interest} onChange={(event) => updateDraft(profile.id, "interest", event.target.value)} maxLength={120} /></td>
                      <td>
                        <button className="admin-save" type="button" onClick={() => saveProfile(profile.id)} disabled={isSaving || !draft.full_name.trim() || !draft.education_level.trim() || !draft.interest.trim()}>
                          <Save size={14} /> {isSaving ? "Saving..." : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
