function formatTooltip(probe) {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(probe.checked_at ?? probe.timestamp));

  if (!probe.is_up) {
    return `${time} DOWN`;
  }

  return `${time} ${Math.round(probe.latency_ms)}ms`;
}

function buildTrace(probes, width, height, padding = 4) {
  const visible = probes.slice(0, 60).reverse();
  const maxLatency = Math.max(
    1,
    ...visible.filter((probe) => probe.is_up).map((probe) => Number(probe.latency_ms) || 0),
  );
  const usableHeight = height - padding * 2;

  const points = visible.map((probe, index) => {
    const x = visible.length <= 1 ? width / 2 : (index / (visible.length - 1)) * width;

    if (!probe.is_up) {
      return { x, y: height - padding, isUp: false, probe };
    }

    const ratio = (Number(probe.latency_ms) || 0) / maxLatency;
    const y = height - padding - ratio * usableHeight;
    return { x, y, isUp: true, probe };
  });

  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
  const drops = points.filter((point) => !point.isUp).map((point) => point.x);

  return { points, linePath, drops };
}

export function LatencyTrace({ probes, width = 240, height = 48, showGlow = true, className = '' }) {
  if (!probes || probes.length === 0) {
    return (
      <div
        className={`flex items-center justify-center font-mono text-[0.65rem] uppercase tracking-widest text-muted ${className}`}
        style={{ height }}
      >
        No signal
      </div>
    );
  }

  const { points, linePath, drops } = buildTrace(probes, width, height);
  const filterId = showGlow ? `trace-glow-${width}x${height}` : undefined;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={{ width: '100%', maxWidth: width, height }}
      role="img"
      aria-label="Latency trace, last 60 probes"
    >
      {showGlow ? (
        <defs>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      ) : null}

      {drops.map((x, index) => (
        <line
          key={`drop-${index}`}
          x1={x}
          x2={x}
          y1={0}
          y2={height}
          stroke="rgb(var(--danger))"
          strokeWidth="1.5"
        />
      ))}

      <path
        d={linePath}
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth="1.5"
        filter={showGlow ? `url(#${filterId})` : undefined}
      />

      {points.map((point, index) => (
        <circle key={index} cx={point.x} cy={point.y} r="5" fill="transparent">
          <title>{formatTooltip(point.probe)}</title>
        </circle>
      ))}
    </svg>
  );
}
