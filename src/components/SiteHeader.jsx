import { ArrowUpRight, GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { student } = useStudent();

  return (
    <header className="site-header sticky top-0">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="brand-lockup" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><GraduationCap size={19} /></span>
          <span>DEINAR <small>COURSE</small></span>
        </Link>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className={`site-nav-links ${menuOpen ? "is-open" : ""}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/courses" onClick={() => setMenuOpen(false)}>Courses</Link>
          <a href="/#about" onClick={() => setMenuOpen(false)}>About the tutor</a>
          <Link className="nav-cta" to={student.authenticated ? "/dashboard" : "/login"} onClick={() => setMenuOpen(false)}>
            {student.authenticated ? "Dashboard" : "Log in"}
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </nav>
    </header>
  );
}
