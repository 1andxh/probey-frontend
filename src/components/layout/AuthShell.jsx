import { Logo } from './Logo.jsx';

export const authInputClass =
  'rounded-sm border border-border bg-bg px-3.5 py-2.5 font-mono text-sm text-text focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent';

export function AuthShell({ title, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-none border border-border-strong bg-surface p-7">
        <Logo size="lg" />
        {title ? <h1 className="mt-8 font-mono text-lg font-semibold text-text">{title}</h1> : null}
        {children}
      </section>
    </main>
  );
}
