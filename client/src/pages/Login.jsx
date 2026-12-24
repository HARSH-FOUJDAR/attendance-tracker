import { useState } from "react";
import { api } from "../api.js";

export default function Login({ onLogin }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;

    const formData = new FormData(e.target);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      onLogin(data);
    } catch (err) {
      setError(err?.message || "Unable to sign in. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card stack" onSubmit={submit} noValidate>
        <div className="auth-header">
          <div className="brand-icon auth-icon" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <h1 className="auth-title">Attendance Tracker</h1>
            <p className="auth-subtitle">Sign in to access your workspace</p>
          </div>
        </div>

        <div className="field">
          <label htmlFor="login-email">Work email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            disabled={submitting}
            autoFocus
            required
          />
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="login-password">Password</label>
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={submitting}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={submitting}
            required
          />
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Signing in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}
