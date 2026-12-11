import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { AuthField, AuthSubmit } from '../components/ui/AuthField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function RegisterPage() {
  const { clearSession, register } = useAuth();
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

  if (successEmail) {
    return (
      <AuthShell title="Check your email" intro={`We sent a verification link to ${successEmail}.`}>
        <Link to="/login?registered=verify" className="pb-button is-solid pb-auth-next">
          Go to sign in
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create account"
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit}>
        <AuthField
          label="Name"
          value={form.name}
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          autoComplete="name"
        />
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
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters"
        />
        <p role="alert" className="pb-auth-error">
          {error}
        </p>
        <AuthSubmit submitting={submitting} busyLabel="Creating…">
          Create account
        </AuthSubmit>
      </form>
    </AuthShell>
  );
}
