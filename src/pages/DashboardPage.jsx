import { ArrowRight, BookOpen, Flame, GraduationCap, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { courses } from "../data/courses.js";
import { useStudent } from "../context/StudentContext.jsx";
import ViewportVideo from "../components/ViewportVideo.jsx";

const featuredCourses = ["science-astrophysics", "english-toefl-ielts"];

export default function DashboardPage() {
  const { student } = useStudent();
  const activeCourses = featuredCourses.map((id) => courses.find((course) => course.id === id)).filter(Boolean);

  return (
    <section className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow"><i /> YOUR LEARNING SPACE</span>
          <h1>Good to see you,<br /><span>{student.profile?.fullName?.split(" ")[0] || "Learner"}.</span></h1>
          <p>Every small step brings you closer to new understanding.</p>
        </div>
        <div className="welcome-stamp"><span>YOUR JOURNEY</span><b>✳</b><span>STARTS HERE</span></div>
      </div>
      <div className="stats-grid">
        <article className="stat-card"><span className="stat-icon blue"><GraduationCap size={19} /></span><span className="stat-label">SUBJECTS</span><strong>02</strong><small>Science &amp; English</small></article>
        <article className="stat-card"><span className="stat-icon lilac"><BookOpen size={19} /></span><span className="stat-label">LEARNING PATHS</span><strong>06</strong><small>levels to choose from</small></article>
        <article className="stat-card activity-stat"><span className="stat-icon green"><Flame size={19} /></span><span className="stat-label">LEARNING ACTIVITY</span><strong>Flexible</strong><small>book a session when ready</small></article>
      </div>

      <div className="dashboard-section-heading">
        <div><span className="eyebrow"><i /> YOUR JOURNEY</span><h2>Explore learning paths</h2></div>
        <Link className="text-link" to="/courses">Explore all classes <ArrowRight size={16} /></Link>
      </div>
      <div className="active-course-list">
        {activeCourses.map((course) => (
          <article className="active-course-card" key={course.id}>
            {course.video ? (
              <ViewportVideo className={`active-course-art ${course.accent}`} src={course.video}>
                <span className="active-art-shade" />
              </ViewportVideo>
            ) : (
              <div className={`active-course-art ${course.accent}`}>
                <span>{course.category === "English" ? "Aa" : "∑"}</span>
                <span className="active-art-shade" />
              </div>
            )}
            <div className="active-course-main">
              <div className="active-course-title">
                <div><span className={`category-pill ${course.category.toLowerCase()}`}>{course.category} · {course.level}</span><h3>{course.title}</h3></div>
                <Link to={`/courses?category=${course.category.toLowerCase()}`} aria-label={`Explore ${course.title}`}><ArrowRight size={18} /></Link>
              </div>
              <p>{course.description}</p>
              <Link className="continue-link" to={`/courses?category=${course.category.toLowerCase()}`}><Sparkles size={16} /> Explore class options <ArrowRight size={14} /></Link>
            </div>
          </article>
        ))}
      </div>
      <div className="dashboard-quote"><span>✳</span><p>“A little progress each day adds up to big results.”</p><small>KEEP GOING, YOU'RE DOING GREAT</small></div>
    </section>
  );
}
