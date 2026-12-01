import { ArrowRight, BookOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CourseCard from "../components/CourseCard.jsx";
import { courses, subjects } from "../data/courses.js";

const levels = ["All levels", "Junior", "Senior", "General"];

export default function CourseCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [level, setLevel] = useState("All levels");
  const [query, setQuery] = useState("");
  const selectedSubject = subjects.find(
    (subject) => subject.id === category.toLowerCase(),
  );
  const filteredCourses = useMemo(
    () => courses.filter((course) =>
      (category === "All" || course.category.toLowerCase() === category.toLowerCase()) &&
      (level === "All levels" || course.level === level || (course.level === "Junior / Senior" && ["Junior", "Senior"].includes(level))) &&
      `${course.title} ${course.description}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [category, level, query],
  );

  function chooseCategory(item) {
    setCategory(item);
    setSearchParams(item === "All" ? {} : { category: item.toLowerCase() });
  }

  return (
    <main className="catalog-page">
      <div className="catalog-hero">
        <div className="catalog-hero-inner">
          <div>
            <span className="eyebrow"><i /> COURSE CATALOG</span>
            <h1>What will you learn<br /><span>today?</span></h1>
            <p>Find a course that fits your interests and learning journey.</p>
          </div>
          <div className="catalog-hero-mark"><BookOpen size={42} strokeWidth={1.2} /><span>EXPLORE<br />&amp; GROW</span></div>
        </div>
      </div>
      <div className="catalog-content">
        <div className="catalog-toolbar">
          <div><span className="eyebrow"><i /> CHOOSE YOUR PATH</span><h2>Featured courses</h2></div>
          <label className="catalog-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses..." aria-label="Search courses" /></label>
        </div>
        <div className="filter-stack">
          <div className="filter-row"><span className="filter-label">SUBJECT</span>{["All", ...subjects.map((subject) => subject.name)].map((item) => <button key={item} className={`filter-chip ${(category.toLowerCase() === item.toLowerCase()) ? "active" : ""}`} onClick={() => chooseCategory(item)} type="button">{item === "All" ? "All courses" : item}</button>)}</div>
          <div className="filter-row"><span className="filter-label">LEVEL</span>{levels.map((item) => <button key={item} className={`filter-chip ${level === item ? "active" : ""}`} onClick={() => setLevel(item)} type="button">{item}</button>)}</div>
        </div>

        {selectedSubject && (
          <section className="catalog-subclasses" aria-labelledby="subclass-heading">
            <div className="catalog-subclass-heading">
              <span className="eyebrow"><i /> STEP 1 · {selectedSubject.name.toUpperCase()}</span>
              <h2 id="subclass-heading">Choose your level</h2>
            </div>
            <div className="level-grid">
              {selectedSubject.levels.map((subclass, index) => (
                <Link
                  className="level-card"
                  key={subclass}
                  to={`/booking/${selectedSubject.id}/${subclass.toLowerCase()}`}
                >
                  <span className="level-index">0{index + 1}</span>
                  <span><strong>{subclass}</strong><small>{selectedSubject.name} · {subclass}</small></span>
                  <ArrowRight size={17} />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="catalog-result-line"><span>{filteredCourses.length} courses available</span><span>Choose a level to start booking</span></div>
        {filteredCourses.length ? (
          <div className="catalog-grid">{filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}</div>
        ) : (
          <div className="empty-search"><Search size={27} /><h3>No courses found</h3><p>Try changing your search or filters.</p><button className="text-link" onClick={() => { setQuery(""); chooseCategory("All"); setLevel("All levels"); }} type="button">Reset filters <ArrowRight size={16} /></button></div>
        )}
        <div className="catalog-help"><span>Not sure where to start?</span><Link to="/#about">Discover Deinar’s teaching approach <ArrowRight size={15} /></Link></div>
      </div>
    </main>
  );
}
