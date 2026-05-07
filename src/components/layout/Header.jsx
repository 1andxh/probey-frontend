import { useApp } from '../../context/AppContext.jsx';
import { Button } from '../ui/Button.jsx';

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
  const refreshing = state.loading.stats || state.loading.monitors;

  return (
    <header className="fixed left-0 right-0 top-0 z-10 h-14 border-b border-border bg-bg">
      <div className="flex h-full items-center justify-between px-8">
        <div className="font-serif text-[1.6rem] uppercase tracking-[0.12em] text-text">
          <span className="font-light">Pul</span>
          <span className="font-semibold">se</span>
        </div>
        <div className="flex items-center gap-4">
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
        </div>
      </div>
    </header>
  );
}
