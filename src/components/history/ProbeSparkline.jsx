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

export function ProbeSparkline({ probes }) {
  const visible = probes.slice(0, 60).reverse();
  const maxLatency = Math.max(
    1,
    ...visible.filter((probe) => probe.is_up).map((probe) => Number(probe.latency_ms) || 0),
  );

  return (
    <div className="overflow-x-auto pb-2" aria-label="Last 60 probes">
      <div className="flex h-12 min-w-max items-end gap-0.5">
        {visible.map((probe) => {
          const height = probe.is_up
            ? Math.max(4, Math.round((Number(probe.latency_ms) / maxLatency) * 36))
            : 4;

          return (
            <div key={probe.id} className="group relative flex h-12 w-2 items-end justify-center">
              <div
                className={`${probe.is_up ? 'bg-text' : 'bg-border'} w-2`}
                style={{ height: `${height}px` }}
              />
              <div className="pointer-events-none absolute bottom-11 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-text px-2 py-1 font-mono text-[0.62rem] text-bg group-hover:block">
                {formatTooltip(probe)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
