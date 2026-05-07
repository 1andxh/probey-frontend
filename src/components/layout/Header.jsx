import { useApp } from '../../context/AppContext.jsx';

function formatTime(value) {
  if (!value) return '--:--:--';
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

export function Header() {
  const { state } = useApp();

  return (
    <header className="fixed left-0 right-0 top-0 z-10 h-14 border-b border-border bg-bg">
      <div className="flex h-full items-center justify-between px-8">
        <div className="font-serif text-[1.6rem] uppercase tracking-[0.12em] text-text">
          <span className="font-light">Pul</span>
          <span className="font-semibold">se</span>
        </div>
        <div className="font-mono text-[0.72rem] text-muted">
          Last refreshed {formatTime(state.lastRefreshed)}
        </div>
      </div>
    </header>
  );
}
