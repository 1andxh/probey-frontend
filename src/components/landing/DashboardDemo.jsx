import { useState } from 'react';
import { failureReason, formatMs, formatPercent, formatTime } from '../../lib/format.js';
import { Checks } from '../dashboard/Checks.jsx';
import '../../pages/dashboard.css';

const CHECKS = 50;
const SECONDS_APART = 30;

/** Sample checks, newest first like the API's. `failed` counts back from the newest, 0. */
function sampleChecks(latency, failed) {
  return Array.from({ length: CHECKS }, (_, i) => {
    const isUp = !failed.includes(i);
    const wobble = 0.35 * Math.abs(Math.sin(i * 1.7)) + 0.2 * Math.abs(Math.sin(i * 0.31));
    // Slows down for the five checks before an outage.
    const checksUntilFailure = i - Math.max(-Infinity, ...failed);
    const slowdown = checksUntilFailure > 0 && checksUntilFailure < 6 ? 6 - checksUntilFailure : 0;
    return {
      id: i,
      timestamp: new Date(Date.now() - i * SECONDS_APART * 1000).toISOString(),
      is_up: isUp,
      latency_ms: isUp ? latency * (1 + wobble + slowdown * 0.4) : null,
      error_message: isUp ? null : 'Connection failed',
    };
  });
}

const sites = [
  { name: 'Online shop', url: 'shop.yoursite.com', probes: sampleChecks(96, [0, 1]) },
  { name: 'Company website', url: 'yoursite.com', probes: sampleChecks(84, []) },
  { name: 'Public API', url: 'api.yoursite.com', probes: sampleChecks(120, [17]) },
].map((site) => {
  const up = site.probes.filter((probe) => probe.is_up);
  return {
    ...site,
    status: site.probes[0].is_up ? 'up' : 'down',
    uptime: formatPercent((up.length / CHECKS) * 100),
    average: formatMs(up.reduce((total, probe) => total + probe.latency_ms, 0) / up.length),
    failures: CHECKS - up.length,
    lastFailure: site.probes.find((probe) => !probe.is_up),
  };
});

const down = sites.filter((site) => site.status === 'down').length;

function Details({ site }) {
  const [latest] = site.probes;

  return (
    <div className="nd-panel nw-demo-details">
      <div>
        <Checks probes={site.probes} shape="bars" />
        <div className="nd-axis" aria-hidden="true">
          <span>{formatTime(site.probes.at(-1).timestamp)}</span>
          <span>{formatTime(latest.timestamp)}</span>
        </div>
      </div>
      <dl>
        <div>
          <dt>Last check</dt>
          <dd>{latest.is_up ? `Up, ${formatMs(latest.latency_ms)}` : 'Down'}</dd>
        </div>
        <div>
          <dt>Failed checks</dt>
          <dd>
            {site.failures} of {CHECKS}
          </dd>
        </div>
        <div>
          <dt>Last error</dt>
          <dd>
            {site.lastFailure
              ? `${failureReason(site.lastFailure)}, ${formatTime(site.lastFailure.timestamp)}`
              : 'None'}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** A working miniature of the dashboard. One site is always open, so the page doesn't jump. */
export function DashboardDemo() {
  const [openSite, setOpenSite] = useState(sites[0].name);

  return (
    <div className="nd nw-demo">
      <div className="nw-demo-head">
        <h3>
          {down} of {sites.length} monitors is down
        </h3>
        <p>Sample data</p>
      </div>
      <div className="nd-row nd-columns" aria-hidden="true">
        <span>Monitor</span>
        <span>Last {CHECKS} checks</span>
        <span>Uptime</span>
        <span>Average</span>
      </div>
      <ul className="nd-list">
        {sites.map((site, i) => {
          const open = site.name === openSite;
          const onOpen = () => setOpenSite(site.name);
          return (
            <li key={site.name} className={open ? 'is-open' : undefined}>
              <div className={`nd-row is-${site.status}`}>
                <div className="nd-name">
                  <h4>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-disabled={open}
                      aria-controls={`demo-${i}`}
                      onClick={onOpen}
                    >
                      {site.name}
                    </button>
                  </h4>
                  <p>
                    <span className="nd-status">{site.status === 'up' ? 'Up' : 'Down'}</span>
                    <span className="nd-url">{site.url}</span>
                  </p>
                </div>
                {/* The name's button covers the row, except here, where pointing shows each check. */}
                <div className="nd-history-cell" onClick={onOpen}>
                  <Checks probes={site.probes} shape="blocks" />
                </div>
                <p className="nd-number">
                  <span className="sr-only">Uptime </span>
                  {site.uptime}
                </p>
                <p className="nd-number">
                  <span className="sr-only">Average response </span>
                  {site.average}
                </p>
                <svg className="nd-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
              <div id={`demo-${i}`}>{open ? <Details site={site} /> : null}</div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
