import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const verified = params.get('verified');
  const reset = params.get('reset');
  const registered = params.get('registered');

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate('/dashboard');
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.status === 403
          ? 'Please verify your email before using the dashboard.'
          : requestError.message,
      );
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
          Sign in
        </h1>
        {verified ? (
          <p className="mt-4 border border-border bg-bg p-3 font-mono text-xs text-text-sub">
            {verified === 'already' ? 'Email already verified.' : 'Email verified. You can now sign in.'}
          </p>
        ) : null}
        {reset === 'success' ? (
          <p className="mt-4 border border-border bg-bg p-3 font-mono text-xs text-text-sub">
            Password reset successful. Sign in with your new password.
          </p>
        ) : null}
        {registered === 'verify' ? (
          <p className="mt-4 border border-border bg-bg p-3 font-mono text-xs text-text-sub">
            Account created. Check your email for the verification link before continuing.
          </p>
        ) : null}
        <form onSubmit={onSubmit} className="mt-5 grid gap-4">
          <label className="grid gap-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              Email
            </span>
            <input
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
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
              autoComplete="current-password"
              required
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
            />
          </label>
          {error ? <p className="font-mono text-xs text-text-sub">{error}</p> : null}
          <Link to="/forgot-password" className="font-mono text-xs text-text underline underline-offset-4">
            Forgot password?
          </Link>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Signing in' : 'Sign in'}
          </Button>
        </form>
        <Button type="button" variant="ghost" className="mt-4 w-full" onClick={api.auth.googleStart}>
          Continue with Google
        </Button>
        <p className="mt-6 font-mono text-xs text-text-sub">
          New to Probey?{' '}
          <Link to="/register" className="text-text underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
