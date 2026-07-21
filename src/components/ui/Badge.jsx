export function StatusTag({ tone = 'muted', label, active = false, bare = false }) {
  const toneClass =
    tone === 'success'
      ? 'text-success'
      : tone === 'danger'
        ? 'text-danger'
        : tone === 'accent'
          ? 'text-accent'
          : 'text-muted';

  const boxClass = bare
    ? ''
    : tone === 'success'
      ? 'rounded-sm border border-success/40 bg-success/10 px-2 py-1'
      : tone === 'danger'
        ? 'rounded-sm border border-danger/40 bg-danger/10 px-2 py-1'
        : tone === 'accent'
          ? 'rounded-sm border border-accent/40 bg-accent/10 px-2 py-1'
          : 'rounded-sm border border-border bg-surface-2 px-2 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-medium uppercase tracking-widest ${toneClass} ${boxClass}`}
    >
      <span className={`h-1.5 w-1.5 bg-current ${active ? 'animate-blip' : ''}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function Badge({ active }) {
  return (
    <span aria-label={`Status: ${active ? 'Active' : 'Paused'}`}>
      <StatusTag tone={active ? 'success' : 'muted'} active={active} label={active ? 'Active' : 'Paused'} />
    </span>
  );
}
