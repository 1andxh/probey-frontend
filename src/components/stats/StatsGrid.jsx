import { useApp } from '../../context/AppContext.jsx';

const stats = [
  {
    label: 'Total Monitors',
    value: (data) => data.total_monitors,
    detail: 'Configured services',
  },
  {
    label: 'Active Monitors',
    value: (data) => data.active_monitors ?? '-',
    detail: 'Currently running',
  },
  {
    label: 'Overall Uptime',
    value: (data) => `${Number(data.uptime_percentage ?? data.overall_uptime_percentage ?? 0).toFixed(1)}%`,
    detail: 'Across all probes',
    accent: true,
  },
  {
    label: 'Avg Latency',
    value: (data) => `${Math.round(Number(data.average_response_time ?? 0))}ms`,
    detail: 'Successful probes',
  },
];

export function StatsGrid() {
  const { refreshStats, state } = useApp();
  const loading = state.loading.stats || !state.stats;

  if (state.errors.stats && !state.stats) {
    return (
      <section
        className="rounded-2xl border border-danger/20 bg-danger/5 p-5"
        aria-label="Dashboard stats error"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-sans text-sm font-semibold text-text">Stats unavailable</p>
            <p className="mt-2 font-sans text-sm text-text-sub">{state.errors.stats}</p>
          </div>
          <button
            type="button"
            onClick={refreshStats}
            className="rounded-lg border border-border px-3.5 py-2 font-sans text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-2"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Dashboard stats" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="flex flex-col gap-1.5 rounded-2xl border border-border bg-surface p-5 opacity-0 shadow-card animate-reveal"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            {stat.label}
          </span>
          <span
            className={`font-sans text-3xl font-bold leading-none ${stat.accent ? 'text-accent' : 'text-text'} ${
              loading ? 'animate-softFade' : ''
            }`}
          >
            {loading ? '-' : stat.value(state.stats)}
          </span>
          <span className="font-sans text-xs text-text-sub">{stat.detail}</span>
        </div>
      ))}
    </section>
  );
}
