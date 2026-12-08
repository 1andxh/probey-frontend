const CHECKS = 32;

// Sample data.
const monitors = [
  { name: 'yoursite.com', color: '#ffcf4a', failed: [], average: '84 ms' },
  { name: 'api.yoursite.com', color: '#ff9d7a', failed: [20, 21], average: '142 ms' },
  { name: 'shop.yoursite.com', color: '#a5e3b8', failed: [], average: '117 ms' },
].map((monitor, row) => ({
  ...monitor,
  uptime: `${+(((CHECKS - monitor.failed.length) / CHECKS) * 100).toFixed(1)}%`,
  brightness: Array.from({ length: CHECKS }, (_, i) =>
    monitor.failed.includes(i) ? null : 0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + row * 4)),
  ),
}));

export function MonitorsPreview() {
  return (
    <table className="nw-monitors">
      <thead>
        <tr>
          <th scope="col">Monitor</th>
          <th scope="col">Last {CHECKS} checks</th>
          <th scope="col">Uptime</th>
          <th scope="col">Average</th>
        </tr>
      </thead>
      <tbody>
        {monitors.map((monitor) => (
          <tr key={monitor.name}>
            <th scope="row">{monitor.name}</th>
            <td>
              <span className="sr-only">{monitor.failed.length} failed</span>
              <div className="nw-blocks" style={{ '--block': monitor.color }} aria-hidden="true">
                {monitor.brightness.map((opacity, i) =>
                  opacity == null ? <i key={i} className="is-failed" /> : <i key={i} style={{ opacity }} />,
                )}
              </div>
            </td>
            <td>{monitor.uptime}</td>
            <td>{monitor.average}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
