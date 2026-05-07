import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client.js';
import { useApp } from '../../context/AppContext.jsx';
import { Button } from '../ui/Button.jsx';
import { ProbeSparkline } from './ProbeSparkline.jsx';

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
  const { dispatch, showToast, state } = useApp();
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
  }, [showToast, state.openMonitorId]);

  if (!state.openMonitorId || !monitor) return null;

  const probes = historyState.data?.history ?? [];
  const latest = probes.slice(-20).reverse();

  return (
    <section
      role="region"
      aria-label={`Probe history for ${monitor.name}`}
      className="mt-4 border border-border bg-bg animate-panelIn"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-mono text-sm font-medium text-text">{monitor.name}</h2>
          <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-widest text-muted">
            {historyState.loading ? 'Loading...' : historyState.data?.latest_status ?? 'Probe history'}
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
          <p className="animate-pulseFade py-10 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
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
            <ProbeSparkline probes={probes} />
            <div className="mt-6 overflow-x-auto border border-border">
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
                      <td className="border-t border-surface py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {formatTime(probe.timestamp)}
                      </td>
                      <td className="border-t border-surface py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {probe.is_up ? 'UP' : 'DOWN'}
                      </td>
                      <td className="border-t border-surface py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
                        {probe.is_up ? `${Math.round(probe.latency_ms)}ms` : '-'}
                      </td>
                      <td className="border-t border-surface py-2.5 px-5 font-mono text-[0.75rem] text-text-sub">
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
