import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import ViewportVideo from "./ViewportVideo.jsx";

export default function CourseCard({ course, compact = false }) {
  const subjectId = course.category.toLowerCase();
  const level = course.level.split(" / ")[0].toLowerCase();

  return (
    <Link
      className={`course-tile ${compact ? "course-tile-compact" : ""}`}
      to={`/booking/${subjectId}/${level}`}
      aria-label={`Book ${course.title}`}
    >
      {course.video ? (
        <ViewportVideo className="course-tile-visual video-visual" src={course.video}>
          <span className="visual-shade" />
        </ViewportVideo>
      ) : course.image ? (
        <div className="course-tile-visual image-visual">
          <img src={course.image} alt="" />
        </div>
      ) : (
        <div className={`course-tile-visual illustration-visual ${course.accent}`}>
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <span className="visual-glyph">{course.category === "English" ? "Aa" : course.level === "Junior" ? "01" : "∑"}</span>
        </div>
      )}
      <div className="course-tile-body">
        <div className="tile-meta">
          <span className={`category-pill ${course.category.toLowerCase()}`}>{course.category}</span>
          <span className="level-label">{course.level}</span>
        </div>
        <h3>{course.title}</h3>
        {!compact && <p>{course.description}</p>}
        <div className="tile-footer">
          <span><Clock3 size={14} /> {course.duration}</span>
          <span className="tile-link">Book this class <ArrowUpRight size={15} /></span>
        </div>
      </div>
    </Link>
  );
}
