import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getSupabaseClient } from "../auth/authService.js";
import { useStudent } from "../context/StudentContext.jsx";

function getInitialMode() {
  const authType = new URLSearchParams(window.location.hash.slice(1)).get("type");
  return authType === "recovery" ? "update-password" : "login";
}

export default function LoginPage() {
  const {
    student,
    rememberEmail,
    loginWithEmail,
    createEmailAccount,
    requestPasswordReset,
    updatePassword,
  } = useStudent();
  const [email, setEmail] = useState(student.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(getInitialMode);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (student.email) setEmail((current) => current || student.email);
  }, [student.email]);

  useEffect(() => {
    if (!student.authenticated || mode === "update-password") return undefined;

    let active = true;
    async function redirectAfterLogin() {
      try {
        const { data: isAdmin, error: roleError } = await getSupabaseClient().rpc("is_admin");
        if (roleError) throw roleError;
        if (active) {
          navigate(isAdmin === true ? "/admin" : (location.state?.from || (student.profile ? "/dashboard" : "/profile")), { replace: true });
        }
      } catch (roleError) {
        console.error("Could not check admin role after login.", roleError);
        if (active) navigate(location.state?.from || (student.profile ? "/dashboard" : "/profile"), { replace: true });
      }
    }

    redirectAfterLogin();
    return () => { active = false; };
  }, [location.state, mode, navigate, student.authenticated, student.profile]);

  function validateEmail() {
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return null;
    }
    rememberEmail(normalizedEmail);
    return normalizedEmail;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      if (mode === "reset-password") {
        const normalizedEmail = validateEmail();
        if (!normalizedEmail) return;
        await requestPasswordReset(normalizedEmail);
        setMessage("If an account exists for this email, Supabase will send instructions to reset your password.");
        return;
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }

      if (mode === "update-password") {
        await updatePassword(password);
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        setPassword("");
        setMode("login");
        setMessage("Your password has been updated. You can now sign in with your new password.");
        return;
      }

      const normalizedEmail = validateEmail();
      if (!normalizedEmail) return;

      if (mode === "signup") {
        const result = await createEmailAccount(normalizedEmail, password);
        if (result.status === "needs-email-confirmation") {
          setMessage("Supabase requires email confirmation for this signup. Check the project and signup response if confirmation is meant to be disabled.");
        }
      } else {
        await loginWithEmail(normalizedEmail, password);
      }
    } catch (authError) {
      setError(authError.message || "Supabase authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode) {
    setError("");
    setMessage("");
    setPassword("");
    setMode(nextMode);
  }

  const isRecovery = mode === "update-password";
  const isReset = mode === "reset-password";
  const isSignup = mode === "signup";

  return (
    <main className="auth-page min-h-screen text-cloud">
      <div className="auth-glow auth-glow-one" /><div className="auth-glow auth-glow-two" />
      <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link>
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span>DEINAR <small>TUTOR</small></span></div>
        <span className="auth-welcome">{isRecovery ? "PASSWORD RECOVERY" : isReset ? "RESET PASSWORD" : isSignup ? "CREATE ACCOUNT" : "WELCOME BACK"}</span>
        <h1>{isRecovery ? <>Choose a new<br /><span>password.</span></> : isReset ? <>Reset your<br /><span>password.</span></> : <>Your learning journey<br /><span>starts here.</span></>}</h1>
        <p className="auth-lead">
          {isRecovery
            ? "Enter a new password for your Deinar Tutor account."
            : isReset
              ? "Enter your account email and Supabase will send password reset instructions."
              : isSignup
                ? "Create your Deinar Tutor account with Supabase authentication."
                : "Log in to your Deinar Tutor account to continue learning."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {!isRecovery && <>
            <label htmlFor="login-email">Email</label>
            <div className="input-with-icon"><Mail size={17} /><input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          </>}
          {!isReset && <>
            <div className="password-label"><label htmlFor="login-password">{isRecovery ? "New password" : "Password"}</label>
              {!isRecovery && !isSignup && !isReset && <button className="auth-text-button" type="button" onClick={() => changeMode("reset-password")}>Forgot password?</button>}
            </div>
            <div className="input-with-icon"><LockKeyhole size={17} /><input id="login-password" type="password" autoComplete={isRecovery || isSignup ? "new-password" : "current-password"} placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          </>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="auth-lead" role="status">{message}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : isRecovery
                ? "Update password"
                : isReset
                  ? "Send reset email"
                  : isSignup
                    ? "Create account"
                    : "Log in"}
            <ArrowRight size={17} />
          </button>
        </form>

        <p className="auth-note"><ShieldCheck size={15} /> Authentication and account security are managed by Supabase.</p>
        {isReset || isRecovery ? (
          <p className="auth-switch"><button type="button" onClick={() => changeMode("login")}>Back to log in</button></p>
        ) : (
          <p className="auth-switch">
            {isSignup ? "Already have an account? " : "Don’t have an account? "}
            <button type="button" onClick={() => changeMode(isSignup ? "login" : "signup")}>
              {isSignup ? "Log in" : "Create an account"}
            </button>
          </p>
        )}
      </section>
      <p className="auth-footnote">DEINAR TUTOR <span>·</span> FROM CURIOSITY TO MASTERY</p>
    </main>
  );
}
