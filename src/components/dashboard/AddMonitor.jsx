import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { useMonitors } from '../../hooks/useMonitors.js';
import { formatInterval } from '../../lib/format.js';
import { joinUrl, normalizeUrl } from '../../lib/normalizeUrl.js';

const INTERVALS = [10, 30, 60, 300, 900, 1800, 3600];

/** Returns what's wrong, and which field to go to, or null. */
function findProblem({ name, url }) {
  const parts = normalizeUrl(url);
  if (!parts || /\s/.test(url.trim())) return ['url', 'Enter a web address, such as yoursite.com.'];
  if (parts.protocol === 'http://')
    return ['url', 'Monitors need a secure address, starting with https://.'];
  if (name.trim().length < 8) return ['name', 'Give it a name of at least 8 characters.'];
  return null;
}

export function AddMonitor() {
  const { dispatch } = useApp();
  const { createMonitor } = useMonitors();
  const [form, setForm] = useState({ name: '', url: '', check_interval: 30 });
  const [problem, setProblem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const parts = normalizeUrl(form.url);

  useEffect(() => {
    formRef.current.elements.url.focus();
  }, []);

  function onChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setProblem(null);
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const found = findProblem(form);
    setProblem(found);
    if (found) {
      formRef.current.elements[found[0]].focus();
      return;
    }

    setSubmitting(true);
    try {
      // Closes the form.
      await createMonitor({
        name: form.name.trim(),
        url: joinUrl(normalizeUrl(form.url)),
        check_interval: Number(form.check_interval),
      });
    } catch (error) {
      console.error(error);
      setProblem(['form', error.message]);
      setSubmitting(false);
    }
  }

  const invalid = (field) => (problem?.[0] === field ? true : undefined);

  return (
    <form
      ref={formRef}
      className="nd-panel nd-add"
      onSubmit={onSubmit}
      noValidate
      aria-label="Add a monitor"
    >
      <div className="nd-fields">
        <label>
          Address
          <input
            name="url"
            value={form.url}
            onChange={onChange}
            placeholder="yoursite.com"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={invalid('url')}
            aria-describedby="add-monitor-note"
          />
        </label>
        <label>
          Name
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="My website"
            maxLength={255}
            autoComplete="off"
            aria-invalid={invalid('name')}
            aria-describedby="add-monitor-note"
          />
        </label>
        <label>
          Check
          <select name="check_interval" value={form.check_interval} onChange={onChange}>
            {INTERVALS.map((seconds) => (
              <option key={seconds} value={seconds}>
                {formatInterval(seconds)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="nd-add-end">
        <p id="add-monitor-note" className={problem ? 'nw-bad' : undefined}>
          {problem ? (
            <span role="alert">{problem[1]}</span>
          ) : parts && !/\s/.test(form.url.trim()) ? (
            <>Will check {joinUrl(parts)}</>
          ) : (
            "We'll add https:// and .com if you leave them out."
          )}
        </p>
        <button
          type="button"
          className="nd-button"
          onClick={() => dispatch({ type: 'TOGGLE_FORM', payload: false })}
        >
          Cancel
        </button>
        <button type="submit" className="nd-button is-main" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add monitor'}
        </button>
      </div>
    </form>
  );
}
