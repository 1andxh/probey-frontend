const variants = {
  default:
    'border-border bg-transparent text-text hover:bg-text hover:text-bg',
  ghost:
    'border-transparent text-muted hover:bg-surface hover:text-text',
  danger:
    'border-transparent text-muted hover:bg-text hover:text-bg',
};

export function Button({ children, className = '', variant = 'default', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`border px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
