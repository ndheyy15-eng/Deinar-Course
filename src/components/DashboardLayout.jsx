import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";

export default function DashboardLayout({ children }) {
  const { student, logout } = useStudent();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 700);

  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Could not sign out.", error);
    }
  }

  return (
    <div className={`student-shell${sidebarOpen ? "" : " sidebar-collapsed"}`}>
      <aside id="student-sidebar" className="student-sidebar">
        <NavLink className="brand-lockup sidebar-brand" to="/">
          <span className="brand-mark"><GraduationCap size={19} /></span>
          <span className="sidebar-brand-name">DEINAR <small>COURSE</small></span>
        </NavLink>
        <div className="sidebar-student">
          <div className="avatar">{student.profile?.fullName?.[0]?.toUpperCase() || student.email?.[0]?.toUpperCase() || "D"}</div>
          <div><strong>{student.profile?.fullName || "Learner"}</strong><span>Learning space</span></div>
        </div>
        <p className="sidebar-label">LEARNING MENU</p>
        <nav className="sidebar-nav" aria-label="Student navigation">
          <NavLink aria-label="Learning progress" title="Learning progress" end to="/dashboard"><LayoutDashboard size={18} /><span>Learning progress</span></NavLink>
          <NavLink aria-label="Student profile" title="Student profile" to="/profile"><UserRound size={18} /><span>Student profile</span></NavLink>
          <NavLink aria-label="Explore courses" title="Explore courses" to="/courses"><BookOpen size={18} /><span>Explore courses</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-spark">✦</span>
            <strong>Learn a little at a time.</strong>
            <p>Consistency is progress.</p>
          </div>
          <button type="button" className="sidebar-logout" aria-label="Log out" title="Log out" onClick={handleLogout}>
            <LogOut size={17} /> <span>Log out</span>
          </button>
        </div>
      </aside>
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <main className="student-main">
        <header className="student-topbar">
          <div className="student-topbar-brand">
            <button
              type="button"
              className="sidebar-toggle"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen}
              aria-controls="student-sidebar"
              onClick={() => setSidebarOpen((open) => !open)}
            >
              {sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
            </button>
            <span>DEINAR <b>/</b> STUDENT SPACE</span>
          </div>
          <span className="online-status"><i /> Learn with confidence</span>
        </header>
        <div className="student-content">{children}</div>
      </main>
    </div>
  );
}
