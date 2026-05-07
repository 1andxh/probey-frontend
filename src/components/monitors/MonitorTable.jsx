import { useApp } from '../../context/AppContext.jsx';
import { MonitorRow } from './MonitorRow.jsx';

export function MonitorTable() {
  const { state } = useApp();
  const colSpan = 5;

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
              Status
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
            <tr>
              <td colSpan={colSpan} className="animate-pulseFade py-16 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
                Loading monitors...
              </td>
            </tr>
          ) : state.monitors.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="py-16 text-center font-mono text-[0.75rem] uppercase tracking-widest text-muted">
                No monitors yet - add one above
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
