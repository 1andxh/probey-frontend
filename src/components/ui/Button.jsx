const variants = {
  default:
    'border-accent bg-accent text-accent-contrast hover:bg-transparent hover:text-accent',
  ghost:
    'border-transparent bg-transparent text-text-sub hover:border-border hover:text-text',
  outline:
    'border-border bg-transparent text-text hover:border-accent hover:text-accent',
  danger:
    'border-transparent text-danger hover:border-danger hover:bg-danger/10',
};

export function Button({ children, className = '', variant = 'default', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wide transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
