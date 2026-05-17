import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');

    try {
      const data = await api.requestPasswordReset({ email: email.trim() });
      setMessage(data?.message || 'Password reset link sent.');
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
          Reset password
        </h1>
        <p className="mt-3 font-sans text-[0.82rem] leading-6 text-text-sub">
          Enter your email and we will send a reset link if the account exists.
        </p>
        <form onSubmit={onSubmit} className="mt-5 grid gap-4">
          <label className="grid gap-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              Email
            </span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
              required
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
            />
          </label>
          {message ? <p className="font-mono text-xs text-text-sub">{message}</p> : null}
          {error ? <p className="font-mono text-xs text-text-sub">{error}</p> : null}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Sending' : 'Send reset link'}
          </Button>
        </form>
        <p className="mt-6 font-mono text-xs text-text-sub">
          Remembered it?{' '}
          <Link to="/login" className="text-text underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
