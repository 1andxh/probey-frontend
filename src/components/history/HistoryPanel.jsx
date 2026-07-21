import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client.js';
import { useApp } from '../../context/AppContext.jsx';
import { Button } from '../ui/Button.jsx';
import { LatencyTrace } from '../ui/LatencyTrace.jsx';

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

export function HistoryPanel() {
  const { dispatch, showToast, state, summarizeHistory } = useApp();
  const [historyState, setHistoryState] = useState({
    loading: false,
    error: '',
    data: null,
  });

  const monitor = useMemo(
    () => state.monitors.find((item) => item.id === state.openMonitorId),
    [state.monitors, state.openMonitorId],
  );

  useEffect(() => {
    if (!state.openMonitorId) {
      setHistoryState({ loading: false, error: '', data: null });
      return undefined;
    }

    let cancelled = false;
    setHistoryState({ loading: true, error: '', data: null });

    api
      .getHistory(state.openMonitorId)
      .then((data) => {
        if (!cancelled) {
          setHistoryState({ loading: false, error: '', data });
          dispatch({
            type: 'SET_MONITOR_HEALTH',
            payload: { id: state.openMonitorId, health: summarizeHistory(data) },
          });
        }
      })
      .catch((error) => {
        console.error(error);
        showToast(error.message);
        if (!cancelled) {
          setHistoryState({ loading: false, error: 'Failed to load history', data: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, showToast, state.openMonitorId, summarizeHistory]);

  if (!state.openMonitorId || !monitor) return null;

  const probes = Array.isArray(historyState.data)
    ? historyState.data
    : historyState.data?.history ?? [];
  const latest = probes.slice(0, 20);
  const summary = state.healthById[monitor.id];

  return (
    <section
      role="region"
      aria-label={`Probe history for ${monitor.name}`}
      className="mt-4 rounded-none border border-border bg-surface animate-panelIn"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-mono text-sm font-semibold text-text">{monitor.name}</h2>
          <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-widest text-muted">
            {historyState.loading
              ? 'Loading...'
              : summary?.latestStatus
                ? `Latest ${summary.latestStatus}`
                : 'Probe history'}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          title="Close history"
          onClick={() => dispatch({ type: 'SET_OPEN_MONITOR', payload: null })}
        >
          Close
        </Button>
      </div>

      <div className="px-5 py-5">
        {historyState.loading ? (
          <p className="animate-softFade py-10 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
            Fetching probe history...
          </p>
        ) : historyState.error ? (
          <p className="py-10 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
            {historyState.error}
          </p>
        ) : probes.length === 0 ? (
          <p className="py-10 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
            No probe data recorded yet.
          </p>
        ) : (
          <>
            <div className="mb-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-sm border border-border bg-bg p-4">
                <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  Recent Uptime
                </div>
                <div className="mt-2 font-mono text-xl font-bold text-text">
                  {summary?.recentUptime == null ? '-' : `${summary.recentUptime.toFixed(1)}%`}
                </div>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  Avg Latency
                </div>
                <div className="mt-2 font-mono text-xl font-bold text-text">
                  {summary?.averageLatency == null ? '-' : `${summary.averageLatency}ms`}
                </div>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  Failures
                </div>
                <div className="mt-2 font-mono text-xl font-bold text-danger">
                  {summary?.failures ?? '-'}
                </div>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  Last Checked
                </div>
                <div className="mt-2 font-mono text-sm font-semibold text-text">
                  {summary?.checkedAt ? formatTime(summary.checkedAt) : '-'}
                </div>
              </div>
            </div>
            {summary?.latestError ? (
              <div className="mb-6 rounded-sm border border-danger/20 bg-danger/5 p-4">
                <div className="font-mono text-[0.62rem] uppercase tracking-widest text-danger">
                  Latest Error
                </div>
                <div className="mt-2 font-mono text-xs text-text-sub">{summary.latestError}</div>
              </div>
            ) : null}
            <div className="overflow-x-auto rounded-none border border-border bg-bg p-3" aria-label="Latency trace, last 60 probes">
              <LatencyTrace probes={probes} width={560} height={56} />
            </div>
            <div className="mt-6 overflow-x-auto rounded-sm border border-border">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className="py-2 px-5 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
                      Time
                    </th>
                    <th scope="col" className="py-2 px-5 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
                      State
                    </th>
                    <th scope="col" className="py-2 px-5 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
                      Latency
                    </th>
                    <th scope="col" className="py-2 px-5 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
                      Error
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {latest.map((probe) => (
                    <tr key={probe.id}>
                      <td className="border-t border-border py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {formatTime(probe.checked_at ?? probe.timestamp)}
                      </td>
                      <td
                        className={`border-t border-border py-2.5 px-5 font-mono text-[0.75rem] font-medium ${
                          probe.is_up ? 'text-success' : 'text-danger'
                        }`}
                      >
                        {probe.is_up ? 'UP' : 'DOWN'}
                      </td>
                      <td className="border-t border-border py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {probe.is_up ? `${Math.round(probe.latency_ms)}ms` : '-'}
                      </td>
                      <td className="border-t border-border py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {probe.error_message ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
