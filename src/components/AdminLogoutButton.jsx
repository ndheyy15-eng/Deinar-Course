import { LogOut } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";

export default function AdminLogoutButton() {
  const { logout } = useStudent();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Could not sign out administrator.", error);
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      aria-label="Keluar dari akun administrator"
      title={busy ? "Sedang keluar..." : "Keluar"}
      style={{
        position: "fixed",
        right: 24,
        bottom: 22,
        zIndex: 20,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        minHeight: 40,
        padding: "0 15px",
        border: "1px solid rgba(203,213,225,.24)",
        borderRadius: 9,
        background: "#18283a",
        color: "#e7edf5",
        font: "600 12px Inter, sans-serif",
        cursor: busy ? "wait" : "pointer",
        opacity: busy ? 0.65 : 1,
        boxShadow: "0 8px 24px rgba(0,0,0,.28)",
      }}
    >
      <LogOut size={16} /> {busy ? "Keluar..." : "Keluar"}
    </button>
  );
}
