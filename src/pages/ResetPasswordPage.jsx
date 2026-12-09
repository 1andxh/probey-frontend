import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { AuthField, AuthSubmit } from '../components/ui/AuthField.jsx';

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ new_password: '', confirm_new_password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await api.resetPassword(token, form);
      navigate('/login?reset=success', { replace: true });
    } catch (requestError) {
      console.error(requestError);
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="New password">
      <form onSubmit={onSubmit}>
        <AuthField
          label="Password"
          value={form.new_password}
          onChange={(event) =>
            setForm((current) => ({ ...current, new_password: event.target.value }))
          }
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters"
        />
        <AuthField
          label="Confirm password"
          value={form.confirm_new_password}
          onChange={(event) =>
            setForm((current) => ({ ...current, confirm_new_password: event.target.value }))
          }
          type="password"
          autoComplete="new-password"
          minLength={8}
        />
        <p role="alert" className="nw-auth-error">
          {error}
        </p>
        <AuthSubmit submitting={submitting} busyLabel="Saving…">
          Save password
        </AuthSubmit>
      </form>
    </AuthShell>
  );
}
