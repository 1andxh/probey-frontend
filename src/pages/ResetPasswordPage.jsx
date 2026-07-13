import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { AuthShell, authInputClass } from '../components/layout/AuthShell.jsx';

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
      <form onSubmit={onSubmit} className="mt-5 grid gap-4">
        <label className="grid gap-2">
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            Password
          </span>
          <input
            value={form.new_password}
            onChange={(event) =>
              setForm((current) => ({ ...current, new_password: event.target.value }))
            }
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={authInputClass}
          />
        </label>
        <label className="grid gap-2">
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            Confirm password
          </span>
          <input
            value={form.confirm_new_password}
            onChange={(event) =>
              setForm((current) => ({ ...current, confirm_new_password: event.target.value }))
            }
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={authInputClass}
          />
        </label>
        {error ? <p className="font-sans text-sm text-danger">{error}</p> : null}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Saving' : 'Save password'}
        </Button>
      </form>
    </AuthShell>
  );
}
