import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { Container } from '../components/layout/Container.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function formatLatency(value) {
  return value == null ? '-' : `${Math.round(Number(value))}ms`;
}

const quickExamples = ['google', 'github.com', 'https://openai.com'];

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
              <span className="font-light">Pro</span>
              <span className="font-semibold">bey</span>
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
        <section className="grid gap-8 py-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="pt-2">
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-muted">
              Public check now, saved monitors after sign-in
            </p>
            <h1 className="mt-5 max-w-2xl font-serif text-5xl font-light leading-none text-text sm:text-[3.75rem]">
              Know if a service is alive before your users do.
            </h1>
            <p className="mt-6 max-w-xl font-sans text-[0.95rem] leading-7 text-text-sub">
              Probey checks websites and APIs, tracks uptime and latency, and keeps probe history
              tidy enough to scan when something starts acting strange.
            </p>
            <div className="mt-8 grid max-w-xl border-l border-t border-border sm:grid-cols-3">
              {[
                ['1', 'Run a quick check'],
                ['2', 'Save monitors'],
                ['3', 'Review probe history'],
              ].map(([step, label]) => (
                <div key={step} className="border-b border-r border-border p-4">
                  <div className="font-mono text-[0.62rem] text-muted">0{step}</div>
                  <div className="mt-2 font-mono text-[0.7rem] uppercase tracking-widest text-text">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <section className="border border-border bg-surface" aria-labelledby="quick-check">
            <div className="border-b border-border p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="quick-check"
                    className="font-mono text-[0.72rem] uppercase tracking-widest text-text"
                  >
                    Quick Check
                  </h2>
                  <p className="mt-3 max-w-md font-sans text-[0.82rem] leading-6 text-text-sub">
                    Try any URL or domain once. Nothing gets saved until you sign in.
                  </p>
                </div>
                <span className="border border-border px-2 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  Live
                </span>
              </div>
            </div>

            <form onSubmit={onSubmit} className="grid gap-4 p-5">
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

              <div className="flex flex-wrap gap-2">
                {quickExamples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setUrl(example);
                      setError('');
                      setResult(null);
                    }}
                    className="border border-border px-2.5 py-1 font-mono text-[0.62rem] text-text-sub transition-colors duration-150 hover:bg-bg hover:text-text"
                  >
                    {example}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                <p className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                  {checking ? 'Probe in progress' : result ? 'Latest result' : 'Ready to probe'}
                </p>
                <Button type="submit" disabled={!canSubmit}>
                  {checking ? 'Checking' : 'Run check'}
                </Button>
              </div>
            </form>

            {error ? (
              <div className="border-t border-border bg-bg p-4 font-mono text-xs text-text-sub">
                {error}
              </div>
            ) : null}

            {result ? (
              <div className="grid border-t border-border bg-bg font-mono text-xs text-text-sub sm:grid-cols-3">
                <div className="border-b border-border p-4 sm:border-b-0 sm:border-r">
                  <div className="text-[0.62rem] uppercase tracking-widest text-muted">Status</div>
                  <div className="mt-2 text-lg uppercase text-text">{result.is_up ? 'Up' : 'Down'}</div>
                </div>
                <div className="border-b border-border p-4 sm:border-b-0 sm:border-r">
                  <div className="text-[0.62rem] uppercase tracking-widest text-muted">Latency</div>
                  <div className="mt-2 text-lg text-text">{formatLatency(result.latency_ms)}</div>
                </div>
                <div className="border-b border-border p-4 sm:border-b-0">
                  <div className="text-[0.62rem] uppercase tracking-widest text-muted">HTTP</div>
                  <div className="mt-2 text-lg text-text">{result.status_code ?? '-'}</div>
                </div>
                <div className="p-4 sm:col-span-3">
                  <div className="break-all text-text">{result.url}</div>
                  {result.error || result.error_message ? (
                    <div className="mt-2">{result.error ?? result.error_message}</div>
                  ) : null}
                </div>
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
              <p className="mt-3 font-sans text-[0.82rem] leading-6 text-text-sub">{detail}</p>
            </div>
          ))}
        </section>
      </Container>
    </main>
  );
}
