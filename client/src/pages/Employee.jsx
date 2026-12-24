import { useCallback, useEffect, useMemo, useState } from "react";
import { api, time, today } from "../api.js";
import axios from "axios";

export default function Employee() {
  const [month, setMonth] = useState(today().slice(0, 7));
  const [data, setData] = useState({ today: null, records: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api(`/attendance/me?month=${month}`);

      setData({
        today: res.today || null,
        records: res.records || [],
      });

      setError("");
    } catch (e) {
      setError(e?.message || "Failed to load attendance records.");
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  async function punch(action) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await api(`/attendance/${action}`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e?.message || `Unable to ${action.replace("-", " ")}.`);
    } finally {
      setBusy(false);
    }
  }

  const t = data.today;

  const stats = useMemo(() => {
    const records = data.records || [];
    const present = records.length;
    const late = records.filter((r) => r.late).length;
    const hours = records
      .reduce((sum, r) => sum + (Number(r.hours) || 0), 0)
      .toFixed(2);
    return { present, late, hours };
  }, [data.records]);

  const todayStatus = !t
    ? { label: "Not Checked In", className: "Absent" }
    : !t.checkOut
      ? { label: "Checked In", className: "Present" }
      : { label: "Shift Complete", className: "Late" };

  return (
    <div className="stack">
      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="card">
        <div className="row toolbar">
          <div>
            <h2>Today's Attendance</h2>
            <p className="muted">{today()}</p>
          </div>
          <span className={`tag ${todayStatus.className}`}>
            {todayStatus.label}
          </span>
        </div>

        <div className="grid punch-times">
          <div className="punch-box">
            <span className="stat-label">Check In</span>
            <strong className="punch-value">{time(t?.checkIn) || "—"}</strong>
          </div>
          <div className="punch-box">
            <span className="stat-label">Check Out</span>
            <strong className="punch-value">{time(t?.checkOut) || "—"}</strong>
          </div>
        </div>

        <div className="punch-actions">
          <button
            type="button"
            disabled={!!t || busy || loading}
            onClick={() => punch("check-in")}
          >
            {busy && !t ? "Checking in..." : "Check In"}
          </button>
          <button
            type="button"
            className="secondary"
            disabled={!t || !!t.checkOut || busy || loading}
            onClick={() => punch("check-out")}
          >
            {busy && t && !t.checkOut ? "Checking out..." : "Check Out"}
          </button>
        </div>
      </section>

      <section className="stats" aria-label="Monthly attendance summary">
        <div className="card stat-card stat-present">
          <span className="stat-label">Days Present</span>
          <strong>{loading ? "—" : stats.present}</strong>
        </div>
        <div className="card stat-card stat-late">
          <span className="stat-label">Late Days</span>
          <strong>{loading ? "—" : stats.late}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Total Hours</span>
          <strong>{loading ? "—" : stats.hours}</strong>
        </div>
      </section>

      <section className="card">
        <div className="row toolbar">
          <div>
            <h2>My Attendance History</h2>
            <p className="muted">Records for {month}</p>
          </div>
          <div className="toolbar-controls">
            <input
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              aria-label="Select month"
            />
          </div>
        </div>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    Loading records...
                  </td>
                </tr>
              ) : data.records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No attendance records for this month.
                  </td>
                </tr>
              ) : (
                data.records.map((r) => (
                  <tr key={r._id}>
                    <td className="cell-strong">{r.date}</td>
                    <td>{time(r.checkIn) || "—"}</td>
                    <td>{time(r.checkOut) || "—"}</td>
                    <td>{r.hours ?? "—"}</td>
                    <td>
                      <span className={`tag ${r.late ? "Late" : "Present"}`}>
                        {r.late ? "Late" : "Present"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
