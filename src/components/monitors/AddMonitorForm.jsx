import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { useMonitors } from '../../hooks/useMonitors.js';
import { Button } from '../ui/Button.jsx';

const initialForm = {
  name: '',
  url: '',
  check_interval: 30,
};

function validate(form) {
  const name = form.name.trim();
  const interval = Number(form.check_interval);

  if (name.length < 8 || name.length > 255) {
    return 'Name must be 8 to 255 characters';
  }

  try {
    const url = new URL(form.url);
    if (url.protocol !== 'https:') {
      return 'URL must start with https://';
    }
  } catch {
    return 'Enter a valid https:// URL';
  }

  if (!Number.isInteger(interval) || interval < 10 || interval > 3600) {
    return 'Interval must be between 10 and 3600 seconds';
  }

  return '';
}

export function AddMonitorForm() {
  const { dispatch, showToast, state } = useApp();
  const { createMonitor } = useMonitors();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const validationMessage = validate(form);

    if (validationMessage) {
      showToast(validationMessage);
      return;
    }

    setSubmitting(true);
    try {
      await createMonitor({
        name: form.name.trim(),
        url: form.url.trim(),
        check_interval: Number(form.check_interval),
      });
      setForm(initialForm);
    } catch (error) {
      console.error(error);
      showToast(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`overflow-hidden transition-[max-height,opacity] duration-150 ease-out ${
        state.formOpen ? 'mb-4 max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      <form onSubmit={onSubmit} className="border border-border bg-surface p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_1.5fr_10rem_auto] md:items-end">
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              Name
            </span>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
              minLength={8}
              maxLength={255}
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              URL
            </span>
            <input
              value={form.url}
              onChange={(event) => setForm((current) => ({ ...current, url: event.target.value }))}
              placeholder="https://example.com"
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
              type="url"
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">
              Interval
            </span>
            <input
              value={form.check_interval}
              onChange={(event) =>
                setForm((current) => ({ ...current, check_interval: event.target.value }))
              }
              className="border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-text focus:outline-none"
              type="number"
              min={10}
              max={3600}
              required
            />
          </label>

          <div className="flex gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving' : 'Save'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => dispatch({ type: 'TOGGLE_FORM', payload: false })}
            >
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
