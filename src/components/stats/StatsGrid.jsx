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
      <section className="border border-border bg-surface p-5" aria-label="Dashboard stats error">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-widest text-text">
              Stats unavailable
            </p>
            <p className="mt-2 font-mono text-xs text-text-sub">{state.errors.stats}</p>
          </div>
          <button
            type="button"
            onClick={refreshStats}
            className="border border-border px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-text transition-colors duration-150 hover:bg-text hover:text-bg"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Dashboard stats"
      className="grid grid-cols-2 border-l border-t border-border md:grid-cols-4"
    >
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="flex flex-col gap-1.5 border-b border-r border-border bg-bg p-5 opacity-0 animate-reveal"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            {stat.label}
          </span>
          <span
            className={`font-mono text-[1.8rem] font-light leading-none text-text ${
              loading ? 'animate-softFade' : ''
            }`}
          >
            {loading ? '-' : stat.value(state.stats)}
          </span>
          <span className="font-mono text-[0.68rem] text-text-sub">{stat.detail}</span>
        </div>
      ))}
    </section>
  );
}
