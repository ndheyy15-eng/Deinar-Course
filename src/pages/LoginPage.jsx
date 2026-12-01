import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";

export default function LoginPage() {
  const { student, rememberEmail, loginWithEmail, createEmailAccount } = useStudent();
  const [email, setEmail] = useState(student.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (student.email) setEmail((current) => current || student.email);
  }, [student.email]);

  useEffect(() => {
    if (student.authenticated) {
      navigate(student.profile ? "/dashboard" : "/profile", { replace: true });
    }
  }, [navigate, student.authenticated, student.profile]);

  function validateCredentials() {
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return null;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return null;
    }
    rememberEmail(normalizedEmail);
    return normalizedEmail;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const normalizedEmail = validateCredentials();
    if (!normalizedEmail) return;
    setBusy(true);
    try {
      await loginWithEmail(normalizedEmail, password);
    } catch (authError) {
      setError(authError.message || "Unable to log in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateAccount() {
    setError("");
    const normalizedEmail = validateCredentials();
    if (!normalizedEmail) return;
    setBusy(true);
    try {
      const authenticated = await createEmailAccount(normalizedEmail, password);
      if (!authenticated) {
        setError("Account created. Check your email to confirm it before logging in.");
      }
    } catch (authError) {
      setError(authError.message || "Unable to create an account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page min-h-screen text-cloud">
      <div className="auth-glow auth-glow-one" /><div className="auth-glow auth-glow-two" />
      <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link>
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span>DEINAR <small>TUTOR</small></span></div>
        <span className="auth-welcome">WELCOME BACK</span>
        <h1>Your learning journey<br /><span>starts here.</span></h1>
        <p className="auth-lead">Log in to your Deinar Tutor account to continue learning.</p>

        <button className="identity-button" type="submit" form="login-form" disabled={busy}>
          <span className="identity-mark">S</span> Log in with Supabase <ArrowRight size={16} />
        </button>
        <div className="auth-divider"><span />or continue with email<span /></div>
        <form id="login-form" className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="login-email">Email</label>
          <div className="input-with-icon"><Mail size={17} /><input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          <div className="password-label"><label htmlFor="login-password">Password</label><a href="#help" onClick={(event) => event.preventDefault()}>Forgot password?</a></div>
          <div className="input-with-icon"><LockKeyhole size={17} /><input id="login-password" type="password" autoComplete="current-password" placeholder="At least 6 characters" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} /></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? "Signing in..." : "Log in"} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-note"><ShieldCheck size={15} /> Your account and learning data are securely stored with Supabase.</p>
        <p className="auth-switch">Don’t have an account? <button type="button" onClick={handleCreateAccount}>Create an account</button></p>
      </section>
      <p className="auth-footnote">DEINAR TUTOR <span>·</span> FROM CURIOSITY TO MASTERY</p>
    </main>
  );
}
