export function Badge({ active }) {
  return (
    <span
      aria-label={`Status: ${active ? 'Active' : 'Paused'}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-xs font-medium ${
        active
          ? 'border-success/20 bg-success/10 text-success'
          : 'border-border bg-surface-2 text-muted'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full bg-current ${active ? 'animate-pulseDot' : ''}`}
        aria-hidden="true"
      />
      {active ? 'Active' : 'Paused'}
    </span>
  );
}
