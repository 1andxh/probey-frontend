import { useState } from 'react';
import { failureReason, formatMs, formatPercent, formatTime } from '../../lib/format.js';
import { Checks } from '../dashboard/Checks.jsx';

const CHECKS = 50;

/** Sample checks, newest first like the API's. `failed` counts back from the newest, 0. */
function sampleChecks(latency, failed, every) {
  return Array.from({ length: CHECKS }, (_, i) => {
    const isUp = !failed.includes(i);
    const wobble = 0.35 * Math.abs(Math.sin(i * 1.7)) + 0.2 * Math.abs(Math.sin(i * 0.31));
    const sinceFailure = i - Math.max(-Infinity, ...failed);
    const slowdown = sinceFailure > 0 && sinceFailure < 6 ? 6 - sinceFailure : 0;
    return {
      id: i,
      timestamp: new Date(Date.now() - i * every * 1000).toISOString(),
      is_up: isUp,
      latency_ms: isUp ? latency * (1 + wobble + slowdown * 0.4) : null,
      error_message: isUp ? null : 'No answer within 5 seconds',
    };
  });
}

const sites = [
  {
    name: 'Online shop',
    url: 'shop.yoursite.com',
    every: '1 min',
    probes: sampleChecks(96, [0, 1], 60),
  },
  { name: 'Company website', url: 'yoursite.com', every: '30 s', probes: sampleChecks(84, [], 30) },
  {
    name: 'Public API',
    url: 'api.yoursite.com/health',
    every: '10 s',
    probes: sampleChecks(120, [17], 10),
  },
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

/** A working miniature of the dashboard. One site is always open, so the page doesn't jump. */
export function SitesBoard() {
  const [open, setOpen] = useState(sites[0].name);

  return (
    <div className="pb-sites">
      <div className="pb-sites-head" aria-hidden="true">
        <span>Monitor</span>
        <span>Every</span>
        <span>Last {CHECKS} checks</span>
        <span>Uptime</span>
        <span>Average</span>
      </div>
      <ul>
        {sites.map((site, i) => {
          const isOpen = site.name === open;
          const choose = () => setOpen(site.name);
          return (
            <li key={site.name} className={`is-${site.status}${isOpen ? ' is-open' : ''}`}>
              <div className="pb-site-row">
                <div className="pb-site-name">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`site-${i}`}
                      onClick={choose}
                    >
                      {site.name}
                    </button>
                  </h3>
                  <p>
                    <span className="pb-state">{site.status === 'up' ? 'Up' : 'Down'}</span>
                    <span className="pb-mono">{site.url}</span>
                  </p>
                </div>
                <p className="pb-mono pb-every">{site.every}</p>
                <div className="pb-strip" onClick={choose}>
                  <Checks probes={site.probes} shape="blocks" />
                </div>
                <p className="pb-mono pb-num">
                  <span className="sr-only">Uptime </span>
                  {site.uptime}
                </p>
                <p className="pb-mono pb-num">
                  <span className="sr-only">Average </span>
                  {site.average}
                </p>
              </div>
              {isOpen ? (
                <div id={`site-${i}`} className="pb-site-detail">
                  <div>
                    <Checks probes={site.probes} shape="bars" />
                    <p className="pb-axis pb-mono" aria-hidden="true">
                      <span>{formatTime(site.probes.at(-1).timestamp)}</span>
                      <span>{formatTime(site.probes[0].timestamp)}</span>
                    </p>
                  </div>
                  <dl>
                    <div>
                      <dt>Last check</dt>
                      <dd className="pb-mono">
                        {site.probes[0].is_up
                          ? `Up, ${formatMs(site.probes[0].latency_ms)}`
                          : 'Down'}
                      </dd>
                    </div>
                    <div>
                      <dt>Failed checks</dt>
                      <dd className="pb-mono">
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
              ) : (
                <div id={`site-${i}`} />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
