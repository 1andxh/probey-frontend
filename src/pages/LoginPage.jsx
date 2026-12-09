import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { AuthField, AuthSubmit } from '../components/ui/AuthField.jsx';
import { GoogleIcon } from '../components/ui/GoogleIcon.jsx';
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
    <AuthShell
      title="Sign in to Probey"
      footer={
        <>
          New to Probey? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {verified ? (
        <p role="status" className="nw-notice">
          {verified === 'already'
            ? 'Email already verified.'
            : 'Email verified. You can now sign in.'}
        </p>
      ) : null}
      {reset === 'success' ? (
        <p role="status" className="nw-notice">
          Password reset successful. Sign in with your new password.
        </p>
      ) : null}
      {registered === 'verify' ? (
        <p role="status" className="nw-notice">
          Account created. Check your email for the verification link before continuing.
        </p>
      ) : null}
      <form onSubmit={onSubmit}>
        <AuthField
          label="Email"
          value={form.email}
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          type="email"
          autoComplete="email"
        />
        <AuthField
          label="Password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          type="password"
          autoComplete="current-password"
          action={<Link to="/forgot-password">Forgot password?</Link>}
        />
        <p role="alert" className="nw-auth-error">
          {error}
        </p>
        <AuthSubmit submitting={submitting} busyLabel="Signing in…">
          Sign in
        </AuthSubmit>
      </form>
      <div className="nw-auth-or">or</div>
      <button type="button" className="nw-button is-quiet" onClick={api.auth.googleStart}>
        <GoogleIcon />
        Continue with Google
      </button>
    </AuthShell>
  );
}
