import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { AuthField, AuthSubmit } from '../components/ui/AuthField.jsx';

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
    <AuthShell
      title="Reset password"
      footer={
        <>
          Remembered it? <Link to="/login">Sign in</Link>
        </>
      }
      intro="Enter your email and we'll send a reset link if the account exists."
    >
      <form onSubmit={onSubmit}>
        <AuthField
          label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          autoComplete="email"
        />
        {message ? (
          <p role="status" className="pb-good">
            {message}
          </p>
        ) : null}
        <p role="alert" className="pb-auth-error">
          {error}
        </p>
        <AuthSubmit submitting={submitting} busyLabel="Sending…">
          Send reset link
        </AuthSubmit>
      </form>
    </AuthShell>
  );
}
