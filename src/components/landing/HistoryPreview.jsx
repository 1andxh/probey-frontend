// Sample data: 50 checks (as many as the history API returns), 30 seconds apart.
// The site slows down, fails twice (null), then recovers.
const latencies = Array.from({ length: 50 }, (_, i) => {
  if (i === 46 || i === 47) return null;
  const slowdown = i > 39 && i < 46 ? (i - 39) * 34 : 0;
  return Math.round(92 + 30 * Math.abs(Math.sin(i * 1.7)) + 18 * Math.abs(Math.sin(i * 0.31)) + slowdown);
});

const answered = latencies.filter((latency) => latency != null);
const slowest = Math.max(...answered);
const average = Math.round(answered.reduce((total, latency) => total + latency, 0) / answered.length);

const stats = [
  ['Recent uptime', `${((answered.length / latencies.length) * 100).toFixed(1)}%`],
  ['Average latency', `${average} ms`],
  ['Failures', latencies.length - answered.length],
];

const latestChecks = latencies
  .map((latency, i) => ({
    latency,
    time: new Date(Date.UTC(2026, 0, 1, 22, 14, 30) - (latencies.length - 1 - i) * 30_000)
      .toISOString()
      .slice(11, 19),
  }))
  .reverse()
  .slice(0, 6);

export function HistoryPreview() {
  return (
    <figure className="nw-shot">
      <div className="nw-panel">
        <div className="nw-panel-head">
          <div>
            <strong>api.yoursite.com</strong>
            <small>Checked every 30 seconds</small>
          </div>
          <span className="nw-up-dot">Up</span>
        </div>

        <dl className="nw-stats">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div aria-hidden="true">
          <div className="nw-chart">
            {latencies.map((latency, i) =>
              latency == null ? (
                <i key={i} className="is-failed" />
              ) : (
                <i key={i} style={{ height: `${(latency / slowest) * 100}%` }} />
              ),
            )}
          </div>
          <div className="nw-axis">
            <span>25 minutes ago</span>
            <span>Now</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th scope="col">Time (UTC)</th>
              <th scope="col">State</th>
              <th scope="col">Latency</th>
              <th scope="col">Error</th>
            </tr>
          </thead>
          <tbody>
            {latestChecks.map(({ time, latency }) => (
              <tr key={time}>
                <td>{time}</td>
                <td className={latency == null ? 'nw-bad' : 'nw-good'}>{latency == null ? 'Down' : 'Up'}</td>
                <td>{latency == null ? '–' : `${latency} ms`}</td>
                <td>{latency == null ? 'Connection failed' : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>Probe history for one monitor. Sample data.</figcaption>
    </figure>
  );
}
