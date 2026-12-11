import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/client.js';
import { useApp } from '../../context/AppContext.jsx';
import { useMonitors } from '../../hooks/useMonitors.js';
import {
  failureReason,
  formatInterval,
  formatMs,
  formatPercent,
  formatTime,
  formatWhen,
} from '../../lib/format.js';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { Checks } from './Checks.jsx';

const FIRST_ROWS = 8;

function Actions({ monitor }) {
  const { showToast } = useApp();
  const { deleteMonitor, toggleMonitor } = useMonitors();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const deleteRef = useRef(null);

  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      console.error(error);
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  function onDelete() {
    setConfirming(false);
    run(() => deleteMonitor(monitor.id));
  }

  return (
    <div className="nd-actions">
      <p>{monitor.is_active ? `Checked ${formatInterval(monitor.check_interval)}` : 'Paused'}</p>
      <a className="nd-button" href={monitor.url} target="_blank" rel="noreferrer">
        Visit site
      </a>
      <button
        type="button"
        className="nd-button"
        disabled={busy}
        onClick={() => run(() => toggleMonitor(monitor))}
      >
        {monitor.is_active ? 'Pause' : 'Resume'}
      </button>
      <button
        ref={deleteRef}
        type="button"
        className="nd-button is-danger"
        disabled={busy}
        onClick={() => setConfirming(true)}
      >
        Delete
      </button>
      <ConfirmDialog
        open={confirming}
        title={`Delete ${monitor.name}?`}
        confirmLabel="Delete monitor"
        onConfirm={onDelete}
        onClose={() => setConfirming(false)}
        returnFocus={deleteRef}
      >
        Its checks and history go with it. This can't be undone.
      </ConfirmDialog>
    </div>
  );
}

function History({ health }) {
  const [showAll, setShowAll] = useState(false);
  const { probes } = health;

  return (
    <>
      <dl className="nd-figures">
        <div>
          <dt>Uptime</dt>
          <dd>{formatPercent(health.recentUptime)}</dd>
        </div>
        <div>
          <dt>Average response</dt>
          <dd>{formatMs(health.averageLatency)}</dd>
        </div>
        <div>
          <dt>Failed checks</dt>
          <dd>{health.failures}</dd>
        </div>
        <div>
          <dt>Last check</dt>
          <dd>{formatWhen(health.checkedAt)}</dd>
        </div>
      </dl>

      <Checks probes={probes} shape="bars" />
      <div className="nd-axis" aria-hidden="true">
        <span>{formatWhen(probes.at(-1).timestamp)}</span>
        <span>{formatTime(probes[0].timestamp)}</span>
      </div>

      <div className="nd-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">State</th>
              <th scope="col">Response</th>
              <th scope="col">Error</th>
            </tr>
          </thead>
          <tbody>
            {probes.slice(0, showAll ? undefined : FIRST_ROWS).map((probe) => (
              <tr key={probe.id} className={probe.is_up ? 'is-up' : 'is-down'}>
                <td>{formatWhen(probe.timestamp)}</td>
                <td className={probe.is_up ? 'pb-good' : 'pb-bad'}>
                  {probe.is_up ? 'Up' : 'Down'}
                </td>
                <td>{probe.is_up ? formatMs(probe.latency_ms) : '–'}</td>
                <td className="nd-error">{failureReason(probe)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {probes.length > FIRST_ROWS ? (
        <button type="button" className="nd-more" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show fewer' : `Show all ${probes.length} checks`}
        </button>
      ) : null}
    </>
  );
}

export function MonitorHistory({ monitor }) {
  const { dispatch, state, summarizeHistory } = useApp();
  const [problem, setProblem] = useState(null);
  const health = state.healthById[monitor.id];

  // Shows what we have straight away, while fetching anything newer.
  useEffect(() => {
    let cancelled = false;
    setProblem(null);

    api
      .getHistory(monitor.id)
      .then((data) => {
        if (cancelled) return;
        dispatch({
          type: 'SET_MONITOR_HEALTH',
          payload: { id: monitor.id, health: summarizeHistory(data) },
        });
      })
      .catch((error) => {
        console.error(error);
        if (cancelled) return;
        // The API answers 404 until the first check.
        setProblem(error.status === 404 ? 'No checks yet.' : error.message);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, monitor.id, summarizeHistory]);

  return (
    <section className="nd-panel nd-history" aria-label={`History of ${monitor.name}`}>
      {health?.probes.length ? <History health={health} /> : <p>{problem ?? 'Loading…'}</p>}
      {problem && health?.probes.length ? (
        <p role="alert" className="pb-bad">
          Couldn't get the latest checks: {problem}
        </p>
      ) : null}
      <Actions monitor={monitor} />
    </section>
  );
}
