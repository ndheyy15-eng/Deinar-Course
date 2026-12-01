import { ArrowRight, Check, CircleUserRound, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";

export default function ProfilePage() {
  const { student, saveProfile } = useStudent();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    fullName: student.profile?.fullName || "",
    email: student.profile?.email || student.email || "",
    educationLevel: student.profile?.educationLevel || "",
    interest: student.profile?.interest || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!student.profile) return;
    setValues({
      fullName: student.profile.fullName || "",
      email: student.profile.email || student.email || "",
      educationLevel: student.profile.educationLevel || "",
      interest: student.profile.interest || "",
    });
  }, [student.email, student.profile]);

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await saveProfile({ ...values, fullName: values.fullName.trim(), email: values.email.trim() });
      navigate("/dashboard");
    } catch (saveError) {
      setError(saveError.message || "Could not save your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="profile-page">
      <div className="page-kicker"><span className="eyebrow"><i /> STUDENT PROFILE</span><span className="profile-step"><span>01</span> / 01</span></div>
      <div className="profile-heading"><div><h1>{student.profile ? "Update your profile." : "Before you begin,"}<br /><span>let’s get acquainted.</span></h1><p>Tell us a little about yourself to make your learning experience more personal.</p></div><div className="profile-heading-icon"><CircleUserRound size={32} /></div></div>
      <div className="profile-form-layout">
        <form className="profile-form" onSubmit={handleSubmit}>
          <label htmlFor="full-name">Full name</label>
          <input id="full-name" type="text" placeholder="Name you’d like us to use" value={values.fullName} onChange={(event) => update("fullName", event.target.value)} required minLength={2} autoComplete="name" />
          <label htmlFor="profile-email">Email</label>
          <input id="profile-email" type="email" placeholder="you@example.com" value={values.email} onChange={(event) => update("email", event.target.value)} required autoComplete="email" />
          <label htmlFor="education-level">Education level</label>
          <select id="education-level" value={values.educationLevel} onChange={(event) => update("educationLevel", event.target.value)} required>
            <option value="" disabled>Select your education level</option><option value="SMP">Middle school</option><option value="SMA">High school</option><option value="General">Other</option>
          </select>
          <label htmlFor="course-interest">Course interests</label>
          <select id="course-interest" value={values.interest} onChange={(event) => update("interest", event.target.value)} required>
            <option value="" disabled>Select your interests</option><option value="Physics">Physics</option><option value="English">English</option><option value="Both">Both</option>
          </select>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary profile-submit" type="submit" disabled={busy}>{busy ? "Saving..." : student.profile ? "Save changes" : "Save & explore courses"} <ArrowRight size={17} /></button>
        </form>
        <aside className="profile-aside">
          <div className="aside-symbol"><Sparkles size={22} /></div><span className="eyebrow"><i /> YOUR PERSONAL LEARNING SPACE</span>
          <h3>Learn in a way that works for you.</h3>
          <p>Your profile helps personalize your learning journey. Your information is linked to your Supabase account.</p>
          <div className="profile-benefit"><Check size={15} /> Choose topics that fit your needs</div>
          <div className="profile-benefit"><Check size={15} /> Schedule your learning sessions</div>
          <div className="profile-aside-art"><span>LEARN</span><b>✳</b><span>GROW</span></div>
        </aside>
      </div>
    </section>
  );
}
