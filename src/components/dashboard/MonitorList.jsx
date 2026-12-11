import { useApp } from '../../context/AppContext.jsx';
import { formatMs, formatPercent, withoutProtocol } from '../../lib/format.js';
import { Checks } from './Checks.jsx';
import { MonitorHistory } from './MonitorHistory.jsx';

export const STATUS_LABELS = {
  up: 'Up',
  down: 'Down',
  paused: 'Paused',
  unknown: 'No checks yet',
  loading: 'Loading',
};

function statusOf(monitor, health, loading) {
  if (!monitor.is_active) return 'paused';
  return health?.latestStatus ?? (loading ? 'loading' : 'unknown');
}

function MonitorRow({ monitor, health, status, open, onToggle }) {
  const panelId = `history-${monitor.id}`;

  return (
    <li className={open ? 'is-open' : undefined}>
      <div className={`nd-row is-${status}`}>
        <div className="nd-name">
          <h3>
            <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
              {monitor.name}
            </button>
          </h3>
          <p>
            <span className="nd-status">{STATUS_LABELS[status]}</span>
            <span className="nd-url">{withoutProtocol(monitor.url)}</span>
          </p>
        </div>
        {/* The name's button covers the row, except here, where pointing shows each check. */}
        <div className="nd-history-cell" onClick={onToggle}>
          {health?.probes.length ? <Checks probes={health.probes} shape="blocks" /> : null}
        </div>
        <p className="nd-number">
          <span className="sr-only">Uptime </span>
          {formatPercent(health?.recentUptime)}
        </p>
        <p className="nd-number">
          <span className="sr-only">Average </span>
          {formatMs(health?.averageLatency)}
        </p>
        <svg className="nd-chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      <div id={panelId}>{open ? <MonitorHistory monitor={monitor} /> : null}</div>
    </li>
  );
}

export function MonitorList() {
  const { dispatch, loadInitialData, state } = useApp();
  const { errors, healthById, loading, monitors, openMonitorId } = state;

  if (errors.monitors) {
    return (
      <div className="nd-empty">
        <p>{errors.monitors}</p>
        <button type="button" className="nd-button is-main" onClick={loadInitialData}>
          Try again
        </button>
      </div>
    );
  }

  if (monitors.length === 0) {
    if (loading.monitors) return <div className="nd-loading" aria-hidden="true" />;
    if (state.formOpen) return null;
    return (
      <div className="nd-empty">
        <p>Add a website or API, and Probey will keep checking it and record every answer.</p>
        <button
          type="button"
          className="nd-button is-main"
          onClick={() => dispatch({ type: 'TOGGLE_FORM', payload: true })}
        >
          Add your first monitor
        </button>
      </div>
    );
  }

  const rows = monitors.map((monitor) => ({
    monitor,
    health: healthById[monitor.id],
    status: statusOf(monitor, healthById[monitor.id], loading.health),
  }));
  // Problems first. Otherwise they keep the order they came in.
  rows.sort((a, b) => (b.status === 'down') - (a.status === 'down'));
  // Until the first histories arrive we can't tell which sites are down, so the rows hold
  // their places hidden. Showing them now would mean moving them once the sort can run.
  const waiting =
    loading.health && monitors.some((monitor) => monitor.is_active && !healthById[monitor.id]);

  return (
    <>
      <div className="nd-row nd-columns" aria-hidden="true">
        <span>Monitor</span>
        <span>Last 50 checks</span>
        <span>Uptime</span>
        <span>Average</span>
      </div>
      <ul className="nd-list" aria-busy={waiting}>
        {rows.map(({ monitor, health, status }, i) => {
          const open = openMonitorId === monitor.id;
          return (
            <MonitorRow
              // While waiting, rows are keyed by place, so sorting draws new rows in place
              // instead of moving these ones, and a move would count as layout shift.
              key={waiting ? `place-${i}` : monitor.id}
              monitor={monitor}
              health={health}
              status={status}
              open={open}
              onToggle={() =>
                dispatch({ type: 'SET_OPEN_MONITOR', payload: open ? null : monitor.id })
              }
            />
          );
        })}
      </ul>
    </>
  );
}
