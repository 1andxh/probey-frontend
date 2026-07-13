import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { AuthShell, authInputClass } from '../components/layout/AuthShell.jsx';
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
    <AuthShell title="Sign in">
      {verified ? (
        <p className="mt-4 rounded-lg border border-success/20 bg-success/10 p-3 font-sans text-sm text-success">
          {verified === 'already' ? 'Email already verified.' : 'Email verified. You can now sign in.'}
        </p>
      ) : null}
      {reset === 'success' ? (
        <p className="mt-4 rounded-lg border border-success/20 bg-success/10 p-3 font-sans text-sm text-success">
          Password reset successful. Sign in with your new password.
        </p>
      ) : null}
      {registered === 'verify' ? (
        <p className="mt-4 rounded-lg border border-border bg-bg p-3 font-sans text-sm text-text-sub">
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
            className={authInputClass}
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
            className={authInputClass}
          />
        </label>
        {error ? <p className="font-sans text-sm text-danger">{error}</p> : null}
        <Link to="/forgot-password" className="font-sans text-xs text-text-sub underline underline-offset-4 hover:text-text">
          Forgot password?
        </Link>
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Signing in' : 'Sign in'}
        </Button>
      </form>
      <Button
        type="button"
        variant="outline"
        className="mt-4 w-full"
        onClick={api.auth.googleStart}
      >
        Continue with Google
      </Button>
      <p className="mt-6 font-sans text-sm text-text-sub">
        New to Probey?{' '}
        <Link to="/register" className="font-medium text-accent hover:underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
