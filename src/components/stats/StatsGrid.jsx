import { useApp } from '../../context/AppContext.jsx';

const stats = [
  {
    label: 'Total Monitors',
    value: (data) => data.total_monitors,
  },
  {
    label: 'Total Probes',
    value: (data) => data.total_probes_recorded,
  },
  {
    label: 'Overall Uptime',
    value: (data) => `${Number(data.overall_uptime_percentage ?? 0).toFixed(1)}%`,
  },
  {
    label: 'Avg Latency',
    value: (data) => `${Math.round(Number(data.average_response_time ?? 0))}ms`,
  },
];

export function StatsGrid() {
  const { state } = useApp();
  const loading = state.loading.stats || !state.stats;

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
              loading ? 'animate-pulseFade' : ''
            }`}
          >
            {loading ? '-' : stat.value(state.stats)}
          </span>
        </div>
      ))}
    </section>
  );
}
