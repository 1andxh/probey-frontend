import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button } from '../components/ui/Button.jsx';
import { StatusTag } from '../components/ui/Badge.jsx';
import { Container } from '../components/layout/Container.jsx';
import { Logo } from '../components/layout/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function formatLatency(value) {
  return value == null ? '-' : `${Math.round(Number(value))}ms`;
}

const quickExamples = ['google', 'github.com', 'https://openai.com'];

const features = [
  ['Saved monitors', 'Create ongoing checks for each user account.'],
  ['Probe history', 'Inspect recent results, latency, uptime, and failures.'],
  ['Admin oversight', 'Review users, monitor counts, and platform health.'],
];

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
  const urlInputRef = useRef(null);

  function focusQuickCheck() {
    urlInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    urlInputRef.current?.focus();
  }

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
      <header className="border-b-2 border-border-strong bg-bg">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <Logo />
            <div className="flex items-center gap-1 sm:gap-2">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="whitespace-nowrap rounded-sm bg-accent px-2.5 py-2 font-mono text-sm font-medium text-accent-contrast transition hover:brightness-110 sm:px-3.5"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="whitespace-nowrap rounded-sm px-2 py-2 font-mono text-sm font-medium text-text-sub transition-colors duration-150 hover:bg-surface-2 hover:text-text sm:px-3.5"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="whitespace-nowrap rounded-sm bg-accent px-2.5 py-2 font-mono text-sm font-medium text-accent-contrast transition hover:brightness-110 sm:px-3.5"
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
        <section className="grid gap-10 py-16 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-24">
          <div>
            <StatusTag tone="success" active bare label="Public check now, saved monitors after sign-in" />
            <h1 className="mt-6 max-w-xl font-mono text-5xl font-extrabold leading-[1.05] tracking-tight text-text sm:text-6xl">
              Know if a service is alive{' '}
              <span className="text-accent">before your users do.</span>
            </h1>
            <p className="mt-6 max-w-lg font-mono text-base leading-7 text-text-sub">
              Probey checks websites and APIs, tracks uptime and latency, and keeps probe history
              tidy enough to scan when something starts acting strange.
            </p>
            <div className="mt-10 grid max-w-xl gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={focusQuickCheck}
                className="flex items-center gap-3 border border-border bg-surface p-4 text-left transition-colors hover:border-accent/50"
              >
                <span className="font-mono text-xl text-accent">01</span>
                <span className="h-8 w-px bg-border" aria-hidden="true" />
                <span className="font-mono text-xs uppercase tracking-wide text-text">Run a quick check</span>
              </button>
              {[
                ['02', 'Save monitors'],
                ['03', 'Review probe history'],
              ].map(([step, label]) => (
                <div key={step} className="flex items-center gap-3 border border-border bg-surface p-4">
                  <span className="font-mono text-xl text-muted">{step}</span>
                  <span className="h-8 w-px bg-border" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase tracking-wide text-text-sub">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <section
            className="rounded-none border border-border bg-surface"
            aria-labelledby="quick-check"
          >
            <div className="border-b border-border p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="quick-check" className="font-mono text-sm font-semibold text-text">
                    Quick Check
                  </h2>
                  <p className="mt-2 max-w-md font-mono text-sm leading-6 text-text-sub">
                    Try any URL or domain once. Nothing gets saved until you sign in.
                  </p>
                </div>
                <StatusTag tone="success" label="Live" />
              </div>
            </div>

            <form onSubmit={onSubmit} className="grid gap-4 p-5">
              <label className="grid gap-2">
                <input
                  ref={urlInputRef}
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setError('');
                  }}
                  placeholder="https://google.com or google.com or google"
                  aria-describedby="quick-check-hint quick-check-validation"
                  aria-invalid={Boolean(validationMessage && url.length > 0)}
                  className={`w-full rounded-sm border bg-bg px-3.5 py-2.5 font-mono text-sm text-text placeholder:text-text-sub/60 focus:outline-none focus:ring-1 focus:ring-accent ${
                    validationMessage && url.length > 0 ? 'border-danger/50' : 'border-border'
                  }`}
                />
                <span id="quick-check-hint" className="font-mono text-xs text-muted">
                  Enter a full URL or domain. We'll handle the rest.
                </span>
                {validationMessage && url.length > 0 ? (
                  <span id="quick-check-validation" className="font-mono text-xs text-danger">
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
                    className="rounded-sm border border-border px-3 py-1 font-mono text-xs text-text-sub transition-colors duration-150 hover:border-accent/50 hover:text-text"
                  >
                    {example}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <p className="font-mono text-[0.68rem] uppercase tracking-widest text-muted">
                    {checking ? (
                      'Probe in progress'
                    ) : result ? (
                      'Latest result'
                    ) : (
                      <>
                        Ready to probe
                        <span
                          className="ml-0.5 inline-block h-[0.9em] w-[0.45em] translate-y-[0.15em] bg-accent animate-blink"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </p>
                  {checking ? (
                    <span className="relative h-1 w-16 overflow-hidden bg-border" aria-hidden="true">
                      <span className="absolute inset-y-0 w-1/4 bg-accent animate-sweep" />
                    </span>
                  ) : null}
                </div>
                <Button type="submit" disabled={!canSubmit}>
                  {checking ? 'Checking' : 'Run check'}
                </Button>
              </div>
            </form>

            {error ? (
              <div className="border-t border-border bg-danger/5 p-4 font-mono text-sm text-danger">
                {error}
              </div>
            ) : null}

            {result ? (
              <div className="grid gap-px border-t border-border bg-border sm:grid-cols-3">
                <div className="bg-surface p-4">
                  <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                    Status
                  </div>
                  <div
                    className={`mt-2 text-lg font-semibold ${result.is_up ? 'text-success' : 'text-danger'}`}
                  >
                    {result.is_up ? 'Up' : 'Down'}
                  </div>
                </div>
                <div className="bg-surface p-4">
                  <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                    Latency
                  </div>
                  <div className="mt-2 text-lg font-semibold text-text">
                    {formatLatency(result.latency_ms)}
                  </div>
                </div>
                <div className="bg-surface p-4">
                  <div className="font-mono text-[0.62rem] uppercase tracking-widest text-muted">
                    HTTP
                  </div>
                  <div className="mt-2 text-lg font-semibold text-text">
                    {result.status_code ?? '-'}
                  </div>
                </div>
                <div className="bg-surface p-4 sm:col-span-3">
                  <div className="break-all font-mono text-xs text-text-sub">{result.url}</div>
                  {result.error || result.error_message ? (
                    <div className="mt-2 font-mono text-xs text-danger">
                      {result.error ?? result.error_message}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </section>
        </section>

        <section className="grid gap-4 pb-20 md:grid-cols-3">
          {features.map(([label, detail]) => (
            <div
              key={label}
              className="rounded-sm border border-border bg-surface p-5 transition-colors hover:border-accent/50"
            >
              <div className="font-mono text-[0.68rem] uppercase tracking-widest text-accent">
                {label}
              </div>
              <p className="mt-3 font-mono text-sm leading-6 text-text-sub">{detail}</p>
            </div>
          ))}
        </section>
      </Container>

      <footer className="border-t-2 border-border-strong bg-bg">
        <Container>
          <div className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-mono text-xs uppercase tracking-widest text-muted">
              Probey <span className="mx-1 text-border-strong">|</span> Website &amp; API uptime monitoring.
            </div>
            <span className="font-mono text-xs text-muted">&copy; {new Date().getFullYear()} Probey</span>
          </div>
        </Container>
      </footer>
    </main>
  );
}
