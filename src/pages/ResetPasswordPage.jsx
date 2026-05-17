import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';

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
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md border border-border bg-surface p-6">
        <Link to="/" className="font-serif text-[1.8rem] font-light uppercase tracking-[0.12em] text-text">
          Probey
        </Link>
        <h1 className="mt-8 font-mono text-[0.78rem] uppercase tracking-widest text-text">
          New password
        </h1>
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
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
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
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
            />
          </label>
          {error ? <p className="font-mono text-xs text-text-sub">{error}</p> : null}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving' : 'Save password'}
          </Button>
        </form>
      </section>
    </main>
  );
}
