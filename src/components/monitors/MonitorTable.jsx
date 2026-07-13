import { useApp } from '../../context/AppContext.jsx';
import { Button } from '../ui/Button.jsx';
import { MonitorRow } from './MonitorRow.jsx';

export function MonitorTable() {
  const { dispatch, loadInitialData, state } = useApp();
  const colSpan = 6;

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className="py-3 px-4 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Monitor
            </th>
            <th scope="col" className="hidden py-3 px-4 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted sm:table-cell">
              URL
            </th>
            <th scope="col" className="py-3 px-4 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Health
            </th>
            <th scope="col" className="py-3 px-4 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Activity
            </th>
            <th scope="col" className="hidden py-3 px-4 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted md:table-cell">
              Interval
            </th>
            <th scope="col" className="py-3 px-4 text-right font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {state.loading.monitors ? (
            Array.from({ length: 4 }).map((_, index) => (
              <tr key={index} className="animate-softFade">
                <td className="border-t border-border py-4 px-4">
                  <div className="h-4 w-32 rounded bg-surface-2" />
                </td>
                <td className="hidden border-t border-border py-4 px-4 sm:table-cell">
                  <div className="h-3 w-56 rounded bg-surface-2" />
                </td>
                <td className="border-t border-border py-4 px-4">
                  <div className="h-5 w-16 rounded bg-surface-2" />
                </td>
                <td className="border-t border-border py-4 px-4">
                  <div className="h-5 w-20 rounded-full bg-surface-2" />
                </td>
                <td className="hidden border-t border-border py-4 px-4 md:table-cell">
                  <div className="h-3 w-10 rounded bg-surface-2" />
                </td>
                <td className="border-t border-border py-4 px-4">
                  <div className="ml-auto h-5 w-24 rounded bg-surface-2" />
                </td>
              </tr>
            ))
          ) : state.errors.monitors ? (
            <tr>
              <td colSpan={colSpan} className="py-12 px-5 text-center">
                <p className="font-sans text-sm font-semibold text-text">Monitors unavailable</p>
                <p className="mt-2 font-sans text-sm text-text-sub">{state.errors.monitors}</p>
                <Button type="button" className="mt-5" onClick={loadInitialData}>
                  Retry
                </Button>
              </td>
            </tr>
          ) : state.monitors.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-14 px-5 text-center">
                <p className="font-sans text-sm text-text-sub">No monitors yet</p>
                <Button
                  type="button"
                  className="mt-5"
                  onClick={() => dispatch({ type: 'TOGGLE_FORM', payload: true })}
                >
                  Add Monitor
                </Button>
              </td>
            </tr>
          ) : (
            state.monitors.map((monitor) => <MonitorRow key={monitor.id} monitor={monitor} />)
          )}
        </tbody>
      </table>
    </div>
  );
}
