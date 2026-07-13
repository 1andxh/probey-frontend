const variants = {
  default:
    'border-transparent bg-accent text-accent-contrast hover:brightness-110 shadow-[0_0_0_1px_rgba(198,255,92,0.15)]',
  ghost:
    'border-transparent bg-transparent text-text-sub hover:bg-surface-2 hover:text-text',
  outline:
    'border-border bg-transparent text-text hover:border-text-sub hover:bg-surface-2',
  danger:
    'border-transparent bg-transparent text-danger hover:bg-danger/10',
};

export function Button({ children, className = '', variant = 'default', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 font-sans text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
