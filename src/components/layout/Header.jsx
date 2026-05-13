import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../ui/Button.jsx';
import { Link, useNavigate } from 'react-router-dom';

function formatTime(value) {
  if (!value) return '--:--:--';
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

export function Header() {
  const { loadInitialData, state } = useApp();
  const { isAdmin, logout, user } = useAuth();
  const navigate = useNavigate();
  const refreshing = state.loading.stats || state.loading.monitors;

  async function onLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-10 h-14 border-b border-border bg-bg">
      <div className="flex h-full items-center justify-between px-8">
        <Link to="/" className="font-serif text-[1.6rem] uppercase tracking-[0.12em] text-text">
          <span className="font-light">Pro</span>
          <span className="font-semibold">bey</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden font-mono text-[0.72rem] text-muted sm:block">
            Last refreshed {formatTime(state.lastRefreshed)}
          </div>
          <Button
            type="button"
            variant="ghost"
            title="Refresh dashboard"
            onClick={loadInitialData}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing' : 'Refresh'}
          </Button>
          <div className="flex items-center gap-2 border-l border-border pl-3">
            <div className="hidden text-right sm:block">
              <div className="font-mono text-[0.68rem] uppercase tracking-widest text-text">
                {user?.name || user?.email || 'Profile'}
              </div>
              <div className="font-mono text-[0.65rem] text-muted">{user?.email}</div>
            </div>
            {isAdmin ? (
              <Link
                to="/admin"
                className="border border-transparent px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-muted transition-colors duration-150 hover:bg-surface hover:text-text"
              >
                Admin
              </Link>
            ) : null}
            <Button type="button" variant="ghost" onClick={onLogout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
