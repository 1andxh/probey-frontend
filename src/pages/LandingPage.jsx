import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { Container } from '../components/layout/Container.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function formatLatency(value) {
  return value == null ? '-' : `${Math.round(Number(value))}ms`;
}

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const trimmedUrl = url.trim();
  const hasSpaces = /\s/.test(url);
  const validationMessage =
    trimmedUrl.length === 0
      ? 'Enter a URL or domain to run a quick check.'
      : hasSpaces
        ? 'URLs cannot contain spaces.'
        : '';
  const canSubmit = !checking && !validationMessage;

  async function onSubmit(event) {
    event.preventDefault();
    if (!canSubmit) {
      setResult(null);
      return;
    }

    setChecking(true);
    setError('');
    setResult(null);
    try {
      const data = await api.quickCheck({ url: trimmedUrl });
      setResult(data);
    } catch (requestError) {
      console.error(requestError);
      setError(requestError.message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-border bg-bg">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <Link to="/" className="font-serif text-[1.7rem] uppercase tracking-[0.12em] text-text">
              <span className="font-light">Pul</span>
              <span className="font-semibold">se</span>
            </Link>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="border border-border px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-text transition-colors duration-150 hover:bg-text hover:text-bg"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="border border-transparent px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-muted transition-colors duration-150 hover:bg-surface hover:text-text"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="border border-border px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-text transition-colors duration-150 hover:bg-text hover:text-bg"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          </div>
        </Container>
      </header>

      <Container>
        <section className="grid gap-10 py-14 lg:grid-cols-[1fr_0.9fr] lg:items-start">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-muted">
              Uptime, latency, and probe history
            </p>
            <h1 className="mt-5 max-w-3xl font-serif text-5xl font-light leading-none text-text sm:text-6xl">
              Monitor the services that keep your work alive.
            </h1>
            <p className="mt-6 max-w-2xl font-mono text-sm leading-7 text-text-sub">
              Pulse tracks websites and APIs, records every probe, and turns service health into a
              focused dashboard for quick triage.
            </p>
          </div>

          <section className="border border-border bg-surface p-5" aria-labelledby="quick-check">
            <h2
              id="quick-check"
              className="font-mono text-[0.72rem] uppercase tracking-widest text-text"
            >
              Quick Check
            </h2>
            <p className="mt-3 font-mono text-xs leading-6 text-text-sub">
              Test a URL once without saving it. Sign in for monitors, stats, and probe history.
            </p>

            <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3">
              <label className="grid gap-2">
                <input
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setError('');
                  }}
                  placeholder="https://google.com or google.com or google"
                  aria-describedby="quick-check-hint quick-check-validation"
                  aria-invalid={Boolean(validationMessage && url.length > 0)}
                  className={`w-full max-w-[23rem] border bg-bg px-3 py-2 font-mono text-xs text-text placeholder:text-[0.68rem] placeholder:text-muted focus:outline-none ${
                    validationMessage && url.length > 0
                      ? 'border-text-sub focus:border-text'
                      : 'border-border focus:border-text'
                  }`}
                />
                <span id="quick-check-hint" className="font-mono text-[0.62rem] text-muted">
                  Enter a full URL or domain. We'll handle the rest.
                </span>
                {validationMessage && url.length > 0 ? (
                  <span id="quick-check-validation" className="font-mono text-[0.62rem] text-text-sub">
                    {validationMessage}
                  </span>
                ) : null}
              </label>
              <Button type="submit" disabled={!canSubmit}>
                {checking ? 'Checking' : 'Run check'}
              </Button>
            </form>

            {error ? (
              <div className="mt-5 border border-border bg-bg p-4 font-mono text-xs text-text-sub">
                {error}
              </div>
            ) : null}

            {result ? (
              <div className="mt-5 grid gap-3 border border-border bg-bg p-4 font-mono text-xs text-text-sub">
                <div className="flex items-center justify-between gap-4">
                  <span>Status</span>
                  <span className="uppercase text-text">{result.is_up ? 'Up' : 'Down'}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Latency</span>
                  <span className="text-text">{formatLatency(result.latency_ms)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>HTTP</span>
                  <span className="text-text">{result.status_code ?? '-'}</span>
                </div>
                <div className="break-all text-text">{result.url}</div>
                {result.error_message ? <div>{result.error_message}</div> : null}
              </div>
            ) : null}
          </section>
        </section>

        <section className="grid border-l border-t border-border md:grid-cols-3">
          {[
            ['Saved monitors', 'Create ongoing checks for each user account.'],
            ['Probe history', 'Inspect recent results, latency, uptime, and failures.'],
            ['Admin oversight', 'Review users, monitor counts, and platform health.'],
          ].map(([label, detail]) => (
            <div key={label} className="border-b border-r border-border p-5">
              <div className="font-mono text-[0.68rem] uppercase tracking-widest text-muted">
                {label}
              </div>
              <p className="mt-3 font-mono text-xs leading-6 text-text-sub">{detail}</p>
            </div>
          ))}
        </section>
      </Container>
    </main>
  );
}
