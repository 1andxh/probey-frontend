import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../ui/Button.jsx';
import { Logo } from './Logo.jsx';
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
    navigate('/login');
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-10 h-16 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between px-6 sm:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <div className="hidden font-mono text-xs text-muted sm:block">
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
              <div className="font-sans text-xs font-medium text-text">
                {user?.name || user?.email || 'Profile'}
              </div>
              <div className="font-mono text-[0.68rem] text-muted">{user?.email}</div>
            </div>
            {isAdmin ? (
              <Link
                to="/admin"
                className="rounded-lg border border-transparent px-3.5 py-2 font-sans text-sm font-medium text-text-sub transition-colors duration-150 hover:bg-surface-2 hover:text-text"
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
