import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { AuthShell, authInputClass } from '../components/layout/AuthShell.jsx';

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
    <AuthShell title="Reset password">
      <p className="mt-3 font-sans text-sm leading-6 text-text-sub">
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
            className={authInputClass}
          />
        </label>
        {message ? <p className="font-sans text-sm text-success">{message}</p> : null}
        {error ? <p className="font-sans text-sm text-danger">{error}</p> : null}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Sending' : 'Send reset link'}
        </Button>
      </form>
      <p className="mt-6 font-sans text-sm text-text-sub">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-accent hover:underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
