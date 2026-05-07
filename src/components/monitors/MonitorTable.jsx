import { useApp } from '../../context/AppContext.jsx';
import { Button } from '../ui/Button.jsx';
import { MonitorRow } from './MonitorRow.jsx';

export function MonitorTable() {
  const { dispatch, loadInitialData, state } = useApp();
  const colSpan = 6;

  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className="py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Monitor
            </th>
            <th scope="col" className="hidden py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted sm:table-cell">
              URL
            </th>
            <th scope="col" className="py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Health
            </th>
            <th scope="col" className="py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Activity
            </th>
            <th scope="col" className="hidden py-2 px-3 text-left font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted md:table-cell">
              Interval
            </th>
            <th scope="col" className="py-2 px-3 text-right font-mono text-[0.62rem] font-normal uppercase tracking-widest text-muted">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {state.loading.monitors ? (
            Array.from({ length: 4 }).map((_, index) => (
              <tr key={index} className="animate-pulseFade">
                <td className="border-t border-surface py-4 px-3">
                  <div className="h-4 w-32 bg-surface" />
                </td>
                <td className="hidden border-t border-surface py-4 px-3 sm:table-cell">
                  <div className="h-3 w-56 bg-surface" />
                </td>
                <td className="border-t border-surface py-4 px-3">
                  <div className="h-5 w-16 bg-surface" />
                </td>
                <td className="border-t border-surface py-4 px-3">
                  <div className="h-5 w-20 bg-surface" />
                </td>
                <td className="hidden border-t border-surface py-4 px-3 md:table-cell">
                  <div className="h-3 w-10 bg-surface" />
                </td>
                <td className="border-t border-surface py-4 px-3">
                  <div className="ml-auto h-5 w-24 bg-surface" />
                </td>
              </tr>
            ))
          ) : state.errors.monitors ? (
            <tr>
              <td colSpan={colSpan} className="py-12 px-5 text-center">
                <p className="font-mono text-[0.75rem] uppercase tracking-widest text-text">
                  Monitors unavailable
                </p>
                <p className="mt-2 font-mono text-xs text-text-sub">{state.errors.monitors}</p>
                <Button type="button" className="mt-5" onClick={loadInitialData}>
                  Retry
                </Button>
              </td>
            </tr>
          ) : state.monitors.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-14 px-5 text-center">
                <p className="font-mono text-[0.75rem] uppercase tracking-widest text-muted">
                  No monitors yet
                </p>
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
