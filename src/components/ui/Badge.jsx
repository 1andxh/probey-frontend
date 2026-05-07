export function Badge({ active }) {
  return (
    <span
      aria-label={`Status: ${active ? 'Active' : 'Paused'}`}
      className={`inline-flex items-center gap-1 border border-border px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider ${
        active ? 'text-text' : 'text-muted opacity-60'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {active ? 'Active' : 'Paused'}
    </span>
  );
}
