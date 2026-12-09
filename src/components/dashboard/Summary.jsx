import { useApp } from '../../context/AppContext.jsx';
import { formatMs, formatPercent } from '../../lib/format.js';

/** The one thing you came to find out, in a sentence. */
function headline({ errors, healthById, loading, monitors }) {
  if (errors.monitors) return 'Monitors unavailable.';
  if (loading.monitors && monitors.length === 0) return 'Loading…';
  if (monitors.length === 0) return 'Nothing to watch yet.';

  const active = monitors.filter((monitor) => monitor.is_active);
  const count = (status) =>
    active.filter((monitor) => healthById[monitor.id]?.latestStatus === status).length;
  const up = count('up');
  const down = count('down');

  if (active.length === 0) return 'Everything is paused.';
  if (up + down === 0) return loading.health ? 'Loading…' : 'Waiting for the first check.';
  if (active.length === 1) return `${active[0].name} is ${up ? 'up' : 'down'}.`;
  if (down > 0) return `${down} of ${active.length} monitors ${down === 1 ? 'is' : 'are'} down.`;
  if (up < active.length)
    return `${up} of ${active.length} monitors ${up === 1 ? 'is' : 'are'} up.`;
  return `All ${active.length} monitors are up.`;
}

export function Summary() {
  const { state } = useApp();
  const { stats } = state;
  const hasChecks = Number(stats?.average_response_time) > 0;

  return (
    <section className="nd-summary" aria-label="Summary">
      <h1 role="status">{headline(state)}</h1>
      {state.monitors.length > 0 ? (
        <dl className="nd-figures">
          <div>
            <dt>Uptime, all time</dt>
            <dd>{hasChecks ? formatPercent(stats.uptime_percentage) : '–'}</dd>
          </div>
          <div>
            <dt>Average response</dt>
            <dd>{hasChecks ? formatMs(stats.average_response_time) : '–'}</dd>
          </div>
          <div>
            <dt>Active monitors</dt>
            <dd>{stats ? `${stats.active_monitors} of ${stats.total_monitors}` : '–'}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}
