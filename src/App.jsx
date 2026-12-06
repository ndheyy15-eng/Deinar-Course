import { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { getSupabaseClient } from "./auth/authService.js";
import { useStudent } from "./context/StudentContext.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import AdminLogoutButton from "./components/AdminLogoutButton.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const CourseCatalogPage = lazy(() => import("./pages/CourseCatalogPage.jsx"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage.jsx"));
const PaymentPendingPage = lazy(() => import("./pages/PaymentPendingPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const AdminStudentDetailPage = lazy(() => import("./pages/AdminStudentDetailPage.jsx"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return <><SiteHeader /><Outlet /></>;
}

function RedirectAdminsToAdmin() {
  const { student } = useStudent();
  const [adminStatus, setAdminStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    if (!student.authenticated) {
      setAdminStatus("not-admin");
      return () => { active = false; };
    }
    setAdminStatus("checking");
    getSupabaseClient().rpc("is_admin").then(({ data, error }) => {
      if (error) throw error;
      if (active) setAdminStatus(data === true ? "admin" : "not-admin");
    }).catch((error) => {
      console.error("Could not check admin role for route redirect.", error);
      if (active) setAdminStatus("not-admin");
    });
    return () => { active = false; };
  }, [student.authenticated, student.userId]);

  if (student.authenticated && adminStatus === "checking") return <main className="route-loading" role="status">Checking account access...</main>;
  if (student.authenticated && adminStatus === "admin") return <Navigate to="/admin" replace />;
  return <Outlet />;
}

function ProtectedBooking() {
  const { student } = useStudent();
  const location = useLocation();
  if (!student.authenticated) {
    return <Navigate to="/login" state={{ from: `${location.pathname}${location.search}${location.hash}` }} replace />;
  }
  return <CourseDetailPage />;
}

function ProtectedProfile() {
  const { student } = useStudent();
  if (!student.authenticated) return <Navigate to="/login" replace />;
  return <DashboardLayout><ProfilePage /></DashboardLayout>;
}

function ProtectedDashboard() {
  const { student } = useStudent();
  if (!student.authenticated) return <Navigate to="/login" replace />;
  if (!student.profile) return <Navigate to="/profile" replace />;
  return <DashboardLayout><DashboardPage /></DashboardLayout>;
}

function ProtectedAdmin() {
  const [access, setAccess] = useState("checking");
  useEffect(() => {
    let active = true;
    async function verifyAdmin() {
      try {
        const client = getSupabaseClient();
        const { data: { user }, error: userError } = await client.auth.getUser();
        if (userError) throw userError;
        if (!user) {
          if (active) setAccess("denied");
          return;
        }
        const { data: isAdmin, error: roleError } = await client.rpc("is_admin");
        if (roleError) throw roleError;
        if (active) setAccess(isAdmin === true ? "allowed" : "denied");
      } catch (error) {
        console.error("Could not verify admin access.", error);
        if (active) setAccess("denied");
      }
    }
    verifyAdmin();
    return () => { active = false; };
  }, []);
  if (access === "checking") return <main className="route-loading" role="status">Checking administrator access...</main>;
  if (access !== "allowed") return <Navigate to="/" replace />;
  return <><AdminLogoutButton /><Outlet /></>;
}

export default function App() {
  return (
    <Suspense fallback={<main className="route-loading" role="status">Loading page...</main>}>
      <ScrollToTop />
      <Routes>
        <Route element={<RedirectAdminsToAdmin />}>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/courses" element={<CourseCatalogPage />} />
            <Route path="/booking/:subjectId/:level" element={<ProtectedBooking />} />
            <Route path="/payment" element={<PaymentPendingPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="/profile" element={<ProtectedProfile />} />
          <Route path="/dashboard" element={<ProtectedDashboard />} />
        </Route>
        <Route path="/admin" element={<ProtectedAdmin />}>
          <Route index element={<AdminPage />} />
          <Route path="students/:studentId" element={<AdminStudentDetailPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
