import { useEffect, useState, useCallback } from "react";
import { api } from "./api.js";
import Login from "./pages/Login.jsx";
import Employee from "./pages/Employee.jsx";
import Admin from "./pages/Admin.jsx";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(sessionStorage.getItem("token")),
  );

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("token");
    setUser(null);
  }, []);

  const handleLogin = useCallback(({ token, user: loggedInUser }) => {
    sessionStorage.setItem("token", token);
    setUser(loggedInUser);
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) return;

    let isMounted = true;
    api("/auth/me")
      .then((data) => {
        if (isMounted) setUser(data.user);
      })
      .catch(() => {
        if (isMounted) handleLogout();
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [handleLogout]);

  if (loading) {
    return (
      <div className="app-loader">
        <div className="spinner" aria-hidden="true" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const isAdmin = user.role?.toLowerCase() === "admin";
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <svg
              width="20"
              height="20"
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
            <h1 className="brand-title">Attendance Tracker</h1>
            <p className="brand-subtitle">
              {isAdmin ? "Admin Console" : "Employee Portal"}
            </p>
          </div>
        </div>

        <div className="header-actions">
          <div className="user-profile">
            <div className="user-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="user-meta">
              <span className="user-name">{user.name}</span>
              <span
                className={`role-badge ${isAdmin ? "role-admin" : "role-employee"}`}
              >
                {user.role}
              </span>
            </div>
          </div>

          <button type="button" className="btn-logout" onClick={handleLogout}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Log out
          </button>
        </div>
      </header>

      <main className="app-content">
        {isAdmin ? <Admin user={user} /> : <Employee user={user} />}
      </main>
    </div>
  );
}
