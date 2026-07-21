import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md' }) {
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2 font-mono font-bold uppercase tracking-[0.15em] text-text">
      <span className="h-2 w-2 bg-accent" aria-hidden="true" />
      <span className={textSize}>Probey</span>
    </Link>
  );
}
