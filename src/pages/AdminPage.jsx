import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { Container } from '../components/layout/Container.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const statItems = [
  ['Users', (data) => data.total_users],
  ['Monitors', (data) => data.total_monitors],
  ['Probes', (data) => data.total_probes_recorded],
  ['Uptime', (data) => `${Number(data.overall_uptime_percentage ?? 0).toFixed(1)}%`],
  ['Avg latency', (data) => `${Math.round(Number(data.average_response_time ?? 0))}ms`],
];

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

export function AdminPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  async function loadAdminData() {
    setLoading(true);
    setError('');
    try {
      const [statsData, usersData] = await Promise.all([api.adminStats(), api.adminUsers()]);
      setStats(statsData);
      setUsers(usersData);
    } catch (requestError) {
      console.error(requestError);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function onLogout() {
    await logout();
    navigate('/');
  }

  async function onDeleteUser(target) {
    if (String(target.id) === String(user?.id)) {
      setError('Admins cannot delete their own account from this screen.');
      return;
    }
    if (!window.confirm(`Delete ${target.email} and all of their monitors?`)) return;

    setBusyUserId(target.id);
    setError('');
    try {
      await api.adminDeleteUser(target.id);
      await loadAdminData();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError.message);
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <main className="min-h-screen pb-16">
      <header className="border-b border-border bg-bg">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <Link to="/dashboard" className="font-serif text-[1.7rem] uppercase tracking-[0.12em] text-text">
              <span className="font-light">Pro</span>
              <span className="font-semibold">bey</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="border border-transparent px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-muted transition-colors duration-150 hover:bg-surface hover:text-text"
              >
                Dashboard
              </Link>
              <Button type="button" variant="ghost" onClick={loadAdminData} disabled={loading}>
                {loading ? 'Refreshing' : 'Refresh'}
              </Button>
              <Button type="button" variant="ghost" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        </Container>
      </header>

      <Container>
        <section className="py-10">
          <p className="font-mono text-[0.72rem] uppercase tracking-widest text-muted">
            Admin dashboard
          </p>
          <h1 className="mt-3 font-serif text-4xl font-light text-text">Platform overview</h1>
        </section>

        {error ? (
          <div className="mb-5 border border-border bg-surface p-4 font-mono text-xs text-text-sub">
            {error}
          </div>
        ) : null}

        <section className="grid border-l border-t border-border md:grid-cols-5" aria-label="Admin stats">
          {statItems.map(([label, getter]) => (
            <div key={label} className="border-b border-r border-border p-5">
              <div className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
                {label}
              </div>
              <div className="mt-3 font-mono text-2xl font-light text-text">
                {loading || !stats ? '-' : getter(stats)}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-10 overflow-x-auto border border-border" aria-label="Users">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['User', 'Role', 'Monitors', 'Created', 'Actions'].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted last:text-right"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center font-mono text-xs uppercase tracking-widest text-muted">
                    Loading users
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center font-mono text-xs uppercase tracking-widest text-muted">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((item) => (
                  <tr key={item.id}>
                    <td className="border-t border-surface py-3 px-3">
                      <div className="font-mono text-sm text-text">{item.name || item.email}</div>
                      <div className="mt-1 font-mono text-[0.68rem] text-muted">{item.email}</div>
                    </td>
                    <td className="border-t border-surface py-3 px-3 font-mono text-xs uppercase tracking-widest text-text-sub">
                      {item.role}
                    </td>
                    <td className="border-t border-surface py-3 px-3 font-mono text-sm text-text-sub">
                      {item.monitor_count}
                    </td>
                    <td className="border-t border-surface py-3 px-3 font-mono text-sm text-text-sub">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="border-t border-surface py-3 px-3 text-right">
                      <Button
                        type="button"
                        variant="danger"
                        disabled={busyUserId === item.id}
                        onClick={() => onDeleteUser(item)}
                      >
                        {busyUserId === item.id ? 'Deleting' : 'Delete'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </Container>
    </main>
  );
}
