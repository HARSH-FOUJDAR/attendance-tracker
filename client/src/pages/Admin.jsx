import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, time, today } from '../api.js';

export default function Admin() {
  const [date, setDate] = useState(today());
  const [daily, setDaily] = useState({ summary: {}, rows: [] });
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, e] = await Promise.all([
        api(`/admin/daily?date=${date}`),
        api('/admin/employees'),
      ]);
      setDaily(d);
      setEmployees(e);
      setError('');
    } catch (err) {
      setError(err?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(fn) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e?.message || 'Action failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function addEmployee(e) {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    run(async () => {
      await api('/admin/employees', { method: 'POST', body });
      form.reset();
    });
  }

  const exportCsv = () =>
    run(async () => {
      const month = date.slice(0, 7);
      const blob = await api(`/admin/export?month=${month}`, { raw: true });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-${month}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

  const q = search.trim().toLowerCase();

  const filteredRows = useMemo(() => {
    if (!q) return daily.rows;
    return daily.rows.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q) ||
        r.status?.toLowerCase().includes(q)
    );
  }, [daily.rows, q]);

  const filteredEmployees = useMemo(() => {
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.department?.toLowerCase().includes(q)
    );
  }, [employees, q]);
  

  const s = daily.summary || {};

  return (
    <div className="stack">
      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="stats" aria-label="Daily attendance summary">
        {[
          { label: 'Total Employees', value: s.total, tone: '' },
          { label: 'On Time', value: s.present, tone: 'stat-present' },
          { label: 'Late', value: s.late, tone: 'stat-late' },
          { label: 'Absent', value: s.absent, tone: 'stat-absent' },
        ].map(({ label, value, tone }) => (
          <div className={`card stat-card ${tone}`} key={label}>
            <span className="stat-label">{label}</span>
            <strong>{value ?? '—'}</strong>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="row toolbar">
          <div>
            <h2>Daily Attendance</h2>
            <p className="muted">Showing records for {date}</p>
          </div>
          <div className="toolbar-controls">
            <input
              type="search"
              placeholder="Search name, dept, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search attendance and employees"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              aria-label="Select date"
            />
            <button type="button" onClick={exportCsv} disabled={busy}>
              Export CSV
            </button>
          </div>
        </div>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="empty-cell">Loading attendance...</td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    {q ? 'No matching attendance records.' : 'No attendance records for this date.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-strong">{r.name}</td>
                    <td>{r.department || '—'}</td>
                    <td>{time(r.checkIn) || '—'}</td>
                    <td>{time(r.checkOut) || '—'}</td>
                    <td>{r.hours ?? '—'}</td>
                    <td>
                      <span className={`tag ${r.status}`}>{r.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="row toolbar">
          <div>
            <h2>Employees</h2>
            <p className="muted">{employees.length} total accounts</p>
          </div>
        </div>

        <form className="grid add-employee-form" onSubmit={addEmployee}>
          <input name="name" placeholder="Full name" required disabled={busy} />
          <input name="email" type="email" placeholder="Work email" required disabled={busy} />
          <input name="department" placeholder="Department" disabled={busy} />
          <input
            name="password"
            type="password"
            placeholder="Password (8+ chars)"
            minLength={8}
            required
            autoComplete="new-password"
            disabled={busy}
          />
          <button type="submit" disabled={busy}>
            {busy ? 'Saving...' : 'Add Employee'}
          </button>
        </form>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    {q ? 'No matching employees.' : 'No employees added yet.'}
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((e) => (
                  <tr key={e._id}>
                    <td className="cell-strong">{e.name}</td>
                    <td>{e.email}</td>
                    <td>{e.department || '—'}</td>
                    <td>
                      <span className={`tag ${e.active ? 'Present' : 'Absent'}`}>
                        {e.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary btn-sm"
                        disabled={busy}
                        onClick={() =>
                          run(() =>
                            api(`/admin/employees/${e._id}`, {
                              method: 'PATCH',
                              body: { active: !e.active },
                            })
                          )
                        }
                      >
                        {e.active ? 'Deactivate' : 'Activate'}
                      </button>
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