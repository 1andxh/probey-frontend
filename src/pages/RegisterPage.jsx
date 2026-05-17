import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function RegisterPage() {
  const { clearSession, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [successEmail, setSuccessEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessEmail('');
    try {
      const profile = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      clearSession();
      setSuccessEmail(profile?.email || form.email.trim());
    } catch (requestError) {
      console.error(requestError);
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md border border-border bg-surface p-6">
        <Link to="/" className="font-serif text-[1.8rem] font-light uppercase tracking-[0.12em] text-text">
          Probey
        </Link>
        <h1 className="mt-8 font-mono text-[0.78rem] uppercase tracking-widest text-text">
          Create account
        </h1>
        {successEmail ? (
          <div className="mt-5 border border-border bg-bg p-4">
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-text">
              Account created
            </p>
            <p className="mt-3 font-sans text-[0.85rem] leading-6 text-text-sub">
              Check your email to verify your account before signing in.
            </p>
            <p className="mt-3 break-all font-mono text-xs text-text">{successEmail}</p>
            <Button
              type="button"
              className="mt-5"
              onClick={() => navigate('/login?registered=verify')}
            >
              Go to sign in
            </Button>
          </div>
        ) : (
          <>
            <form onSubmit={onSubmit} className="mt-5 grid gap-4">
              <label className="grid gap-2">
                <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
                  Name
                </span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  autoComplete="name"
                  required
                  className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
                />
              </label>
              <label className="grid gap-2">
                <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
                  Email
                </span>
                <input
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, email: event.target.value }))
                  }
                  type="email"
                  autoComplete="email"
                  required
                  className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
                />
              </label>
              <label className="grid gap-2">
                <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
                  Password
                </span>
                <input
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, password: event.target.value }))
                  }
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
                />
              </label>
              {error ? <p className="font-mono text-xs text-text-sub">{error}</p> : null}
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating' : 'Create account'}
              </Button>
            </form>
            <p className="mt-6 font-mono text-xs text-text-sub">
              Already have an account?{' '}
              <Link to="/login" className="text-text underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
