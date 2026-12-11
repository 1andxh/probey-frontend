import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { AppHeader } from '../components/dashboard/AppHeader.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatMs, formatPercent } from '../lib/format.js';
import '../styles/board.css';
import './dashboard.css';

const statItems = [
  ['Users', (data) => data.total_users],
  ['Monitors', (data) => data.total_monitors],
  ['Checks', (data) => Number(data.total_probes_recorded).toLocaleString('en')],
  ['Uptime', (data) => formatPercent(data.overall_uptime_percentage)],
  ['Average response', (data) => formatMs(data.average_response_time)],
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
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);
  const deleteRef = useRef(null);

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

  async function onDeleteUser(target) {
    if (String(target.id) === String(user?.id)) {
      setError('Admins cannot delete their own account from this screen.');
      return;
    }
    setConfirmUser(null);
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

  const mostMonitors = Math.max(1, ...users.map((item) => item.monitor_count));

  return (
    <div className="pb nd">
      <AppHeader>
        <Link to="/dashboard" className="pb-button is-plain">
          Dashboard
        </Link>
      </AppHeader>
      <main>
        <div className="nd-wrap">
          <section className="nd-summary" aria-label="Platform summary">
            <h1>Admin</h1>
            <dl className="nd-figures">
              {statItems.map(([label, getter]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{stats ? getter(stats) : '–'}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="nd-sheet" aria-labelledby="users-heading">
            <div className="nd-bar">
              <h2 id="users-heading">Users</h2>
              <button
                type="button"
                className="nd-button"
                onClick={loadAdminData}
                aria-disabled={loading}
              >
                Refresh
              </button>
            </div>

            {error ? (
              <p role="alert" className="pb-bad nd-message">
                {error}
              </p>
            ) : null}

            <div className="nd-table nd-users">
              {users.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th scope="col">User</th>
                      <th scope="col">Role</th>
                      <th scope="col">Monitors</th>
                      <th scope="col">Joined</th>
                      <th scope="col">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="nd-person">
                            <span className="nd-initial" aria-hidden="true">
                              {(item.name || item.email)[0]}
                            </span>
                            <div>
                              <strong>{item.name || item.email}</strong>
                              {item.name ? <small>{item.email}</small> : null}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`nd-role is-${item.role}`}>{item.role}</span>
                        </td>
                        <td>
                          <div className="nd-meter">
                            <span>{item.monitor_count}</span>
                            <i
                              style={{ '--share': `${(item.monitor_count / mostMonitors) * 100}%` }}
                            />
                          </div>
                        </td>
                        <td>{formatDate(item.created_at)}</td>
                        <td>
                          {String(item.id) === String(user?.id) ? null : (
                            <button
                              type="button"
                              className="nd-button is-danger"
                              disabled={busyUserId === item.id}
                              aria-label={`Delete ${item.email}`}
                              onClick={(event) => {
                                deleteRef.current = event.currentTarget;
                                setConfirmUser(item);
                              }}
                            >
                              {busyUserId === item.id ? 'Deleting…' : 'Delete'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {users.length === 0 && !error ? (
                <p className="nd-message">{loading ? 'Loading…' : 'No users found.'}</p>
              ) : null}
            </div>
          </section>
        </div>
      </main>
      <ConfirmDialog
        open={confirmUser !== null}
        title="Delete this user?"
        confirmLabel="Delete user"
        onConfirm={() => onDeleteUser(confirmUser)}
        onClose={() => setConfirmUser(null)}
        returnFocus={deleteRef}
      >
        {confirmUser
          ? `${confirmUser.email} and their ${confirmUser.monitor_count === 1 ? 'monitor' : `${confirmUser.monitor_count} monitors`} will be deleted. This can't be undone.`
          : null}
      </ConfirmDialog>
    </div>
  );
}
