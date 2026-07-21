import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { useMonitors } from '../../hooks/useMonitors.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

export function MonitorRow({ monitor }) {
  const { dispatch, showToast, state } = useApp();
  const { deleteMonitor, toggleMonitor } = useMonitors();
  const [busy, setBusy] = useState(false);
  const selected = state.openMonitorId === monitor.id;
  const health = state.healthById[monitor.id];
  const healthLabel =
    health?.latestStatus === 'up' ? 'Up' : health?.latestStatus === 'down' ? 'Down' : 'Unknown';
  const healthColor =
    health?.latestStatus === 'up'
      ? 'text-success'
      : health?.latestStatus === 'down'
        ? 'text-danger'
        : 'text-muted';

  function onRowClick() {
    dispatch({ type: 'SET_OPEN_MONITOR', payload: selected ? null : monitor.id });
  }

  async function onToggle(event) {
    event.stopPropagation();
    setBusy(true);
    try {
      await toggleMonitor(monitor);
    } catch (error) {
      console.error(error);
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(event) {
    event.stopPropagation();
    if (!window.confirm('Delete this monitor?')) return;

    setBusy(true);
    try {
      await deleteMonitor(monitor.id);
    } catch (error) {
      console.error(error);
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr
      className={`cursor-pointer transition-colors duration-100 hover:bg-surface-2 ${
        selected ? 'bg-surface-2' : ''
      }`}
      onClick={onRowClick}
    >
      <td className="border-t border-border py-3.5 px-4 font-mono text-sm font-medium text-text">
        <div className="max-w-[13rem] truncate">{monitor.name}</div>
        {health?.checkedAt ? (
          <div className="mt-1 font-mono text-[0.68rem] text-muted">
            Last check {new Date(health.checkedAt).toLocaleTimeString()}
          </div>
        ) : null}
      </td>
      <td className="hidden border-t border-border py-3.5 px-4 font-mono text-xs text-muted sm:table-cell">
        <div className="max-w-[20rem] truncate">{monitor.url}</div>
      </td>
      <td className="border-t border-border py-3.5 px-4">
        <div className={`font-mono text-sm font-semibold ${healthColor}`}>{healthLabel}</div>
        {health?.latency ? (
          <div className="mt-1 font-mono text-[0.68rem] text-muted">{health.latency}ms</div>
        ) : null}
      </td>
      <td className="border-t border-border py-3.5 px-4">
        <Badge active={monitor.is_active} />
      </td>
      <td className="hidden border-t border-border py-3.5 px-4 font-mono text-sm text-text-sub md:table-cell">
        {monitor.check_interval}s
      </td>
      <td className="border-t border-border py-3.5 px-4">
        <div className="flex justify-end gap-2">
          {busy ? (
            <span className="self-center font-mono text-[0.68rem] uppercase tracking-widest text-muted">
              Updating
            </span>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            title={monitor.is_active ? 'Pause monitor' : 'Resume monitor'}
            onClick={onToggle}
            disabled={busy}
          >
            {monitor.is_active ? 'Pause' : 'Resume'}
          </Button>
          <Button
            type="button"
            variant="danger"
            title="Delete monitor"
            onClick={onDelete}
            disabled={busy}
          >
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}
