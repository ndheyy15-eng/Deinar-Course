import { ArrowRight, ArrowUpRight, BadgeCheck, Compass, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import CourseCard from "../components/CourseCard.jsx";
import { courses } from "../data/courses.js";

export default function HomePage() {
  const courseCategories = [
    { category: "Science", index: "01", description: "Physics, school science & space exploration" },
    { category: "English", index: "02", description: "English for learning and everyday life" },
  ];

  return (
    <main>
      <section className="home-hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><i /> SCIENCE &amp; ENGLISH TUTOR</span>
            <p className="hero-overline">Learn with curiosity.</p>
            <h1>Learn Science<br />and <span>English</span></h1>
            <p className="hero-description">
              Clear, structured courses that build real understanding in science and English.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/courses">Explore courses <ArrowRight size={17} /></Link>
              <a className="button button-quiet" href="#about">Meet your tutor <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-trust"><span><BadgeCheck size={16} /> Structured learning</span><span><Sparkles size={16} /> Learn at your own pace</span></div>
          </div>
        </div>
      </section>

      <section className="intro-strip">
        <div><span className="eyebrow"><i /> A PLACE TO GROW</span><h2>Small steps.<br /><span>Real understanding.</span></h2></div>
        <p>Every lesson is designed to help you understand “why,” not just remember “what.” Start with strong foundations, then grow with confidence.</p>
        <span className="intro-icon"><Compass size={29} /></span>
      </section>

      <section className="about-section" id="about">
        <div className="about-inner">
          <div className="about-photo-card">
            <img src="/media/Dei-profile.png" alt="Deinar speaking at an event" loading="lazy" decoding="async" />
            <div className="photo-caption"><span>MEET YOUR TUTOR</span><strong>Deinar Ashar Ramadhan</strong></div>
          </div>
          <div className="about-copy">
            <span className="eyebrow"><i /> ABOUT YOUR TUTOR</span>
            <h2>Learn through logic.<br /><span>Led by curiosity.</span></h2>
            <p>Deinar is a Physics student at Universitas Mandiri Subang. His teaching approach is systematic, structured, and grounded in scientific reasoning.</p>
            <p>His experience in education, technology, and communication shapes a clear, adaptable learning experience that responds to students’ needs.</p>
            <p className="about-signoff">From curiosity to mastery.</p>
            <Link className="text-link" to="/courses">Start your learning journey <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="home-courses section-wrap" id="courses">
        <div className="section-title-row">
          <div><span className="eyebrow"><i /> LEARNING PROGRAMS</span><h2>Find your course.</h2><p>Choose a subject that sparks your curiosity and start with one small step.</p></div>
          <Link className="text-link" to="/courses">View all courses <ArrowRight size={16} /></Link>
        </div>
        <div className="home-course-groups">
          {courseCategories.map(({ category, index, description }) => (
            <section className="home-course-group" key={category}>
              <Link className="domain-link" to={`/courses?category=${category.toLowerCase()}`}>
                <span className="domain-index">{index}</span>
                <span><b>{category}</b><small>{description}</small></span>
                <ArrowUpRight size={18} />
              </Link>
              <div className="home-course-grid">
                {courses.filter((course) => course.category === category).map((course) => (
                  <CourseCard key={course.id} course={course} compact />
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div><Link className="brand-lockup" to="/"><span className="brand-mark">D</span><span>DEINAR <small>COURSE</small></span></Link><p>From curiosity to mastery.</p></div>
          <div className="footer-contact"><span>CONNECT</span><a href="mailto:deinararxv@gmail.com">deinararxv@gmail.com</a><a href="https://wa.me/6285212642193" target="_blank" rel="noreferrer">WhatsApp · +62 852-1264-2193</a></div>
          <img src="/media/shark-run.png" alt="Deinar Course shark mascot" loading="lazy" decoding="async" />
        </div>
        <div className="footer-bottom"><span>© 2026 Deinar Ashar Ramadhan</span><span>Learn today, grow every day.</span></div>
      </footer>
    </main>
  );
}
