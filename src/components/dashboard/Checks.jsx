import { useState } from 'react';
import { formatMs, formatWhen } from '../../lib/format.js';

/**
 * Draws checks from oldest to newest, with a tooltip on each.
 * `blocks` are brighter for faster answers. `bars` are taller for slower ones. Failures are
 * red and stand taller than the rest, so they don't rely on telling red from green.
 */
export function Checks({ probes, shape }) {
  const [hovered, setHovered] = useState(null);
  const checks = [...probes].reverse();
  const latencies = checks.filter((probe) => probe.is_up).map((probe) => Number(probe.latency_ms));
  const fastest = Math.max(1, Math.min(...latencies));
  const slowest = Math.max(1, ...latencies);

  function style(probe) {
    if (!probe.is_up) return undefined;
    const latency = Math.max(1, Number(probe.latency_ms));
    return shape === 'bars'
      ? { '--size': `${Math.max(4, (latency / slowest) * 80)}%` }
      : { opacity: Math.max(0.6, fastest / latency) };
  }

  const probe = checks[hovered];
  const position = checks.length > 1 ? (hovered / (checks.length - 1)) * 100 : 50;

  return (
    <div className="nd-checks" aria-hidden="true" onPointerLeave={() => setHovered(null)}>
      <div className={`nd-${shape}`}>
        {checks.map((check, i) => (
          <span key={check.id} onPointerEnter={() => setHovered(i)}>
            <i className={check.is_up ? undefined : 'is-failed'} style={style(check)} />
          </span>
        ))}
      </div>
      {probe ? (
        <div
          className="nd-tip"
          style={{ left: `${position}%`, transform: `translateX(-${position}%)` }}
        >
          <strong>{probe.is_up ? formatMs(probe.latency_ms) : 'Failed'}</strong>{' '}
          {formatWhen(probe.timestamp)}
        </div>
      ) : null}
    </div>
  );
}
