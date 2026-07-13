import { Logo } from './Logo.jsx';

export const authInputClass =
  'rounded-lg border border-border bg-bg px-3.5 py-2.5 font-mono text-sm text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';

export function AuthShell({ title, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 shadow-card">
        <Logo size="lg" />
        {title ? <h1 className="mt-8 font-sans text-lg font-semibold text-text">{title}</h1> : null}
        {children}
      </section>
    </main>
  );
}
