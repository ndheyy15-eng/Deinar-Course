import { Suspense, lazy, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useStudent } from "./context/StudentContext.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const CourseCatalogPage = lazy(() => import("./pages/CourseCatalogPage.jsx"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage.jsx"));
const PaymentPendingPage = lazy(() => import("./pages/PaymentPendingPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function PublicLayout() {
  return (
    <>
      <SiteHeader />
      <Outlet />
    </>
  );
}

function ProtectedBooking() {
  const { student } = useStudent();
  const location = useLocation();

  if (!student.authenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
        replace
      />
    );
  }

  return <CourseDetailPage />;
}

function ProtectedProfile() {
  const { student } = useStudent();
  if (!student.authenticated) return <Navigate to="/login" replace />;
  return (
    <DashboardLayout>
      <ProfilePage />
    </DashboardLayout>
  );
}

function ProtectedDashboard() {
  const { student } = useStudent();
  if (!student.authenticated) return <Navigate to="/login" replace />;
  if (!student.profile) return <Navigate to="/profile" replace />;
  return (
    <DashboardLayout>
      <DashboardPage />
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <Suspense fallback={<main className="route-loading" role="status">Loading page...</main>}>
      <ScrollToTop />
      <Routes>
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
      </Routes>
    </Suspense>
  );
}
