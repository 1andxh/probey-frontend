import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md' }) {
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2 font-sans font-bold tracking-tight text-text">
      <span className="h-2 w-2 rounded-full bg-accent shadow-glow" aria-hidden="true" />
      <span className={textSize}>Probey</span>
    </Link>
  );
}
