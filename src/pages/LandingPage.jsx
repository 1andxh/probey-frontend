import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { DashboardDemo } from '../components/landing/DashboardDemo.jsx';
import { HistoryPreview } from '../components/landing/HistoryPreview.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { joinUrl, normalizeUrl } from '../lib/normalizeUrl.js';
import '../styles/nightWatch.css';
import './landing.css';

const reasons = {
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  303: 'See Other',
  304: 'Not Modified',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  410: 'Gone',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

function headline(result) {
  if (result.status_code == null) return 'No response';
  return `${result.status_code} ${reasons[result.status_code] ?? ''}`.trim();
}

/** Says what an address will become, highlighting the parts Probey adds. */
function Hint({ url }) {
  if (/\s/.test(url.trim())) return "Web addresses can't contain spaces.";

  const parts = normalizeUrl(url);
  if (!parts) {
    return (
      <>
        Just type a name. We'll add <em>https://</em> and <em>.com</em> for you.
      </>
    );
  }
  return (
    <>
      Will check <em>{parts.addedProtocol}</em>
      {parts.protocol}
      {parts.host}
      <em>{parts.addedSuffix}</em>
      {parts.rest}
    </>
  );
}

function ResultDetails({ result, checkedAt }) {
  const answered = result.status_code != null;
  return (
    <dl className="nw-result">
      <div>
        <dt>Status</dt>
        <dd className={result.is_up ? 'nw-good' : 'nw-bad'}>{result.is_up ? 'Up' : 'Down'}</dd>
      </div>
      <div>
        <dt>{answered ? 'Response time' : 'Error'}</dt>
        <dd className={answered ? undefined : 'nw-bad'}>
          {answered
            ? `${Math.round(Number(result.latency_ms)).toLocaleString('en')} ms`
            : result.error?.replace(/^\[Errno -?\d+\]\s*/, '') || 'Connection failed'}
        </dd>
      </div>
      <div>
        <dt>Checked at</dt>
        <dd>{checkedAt.toISOString().slice(11, 19)} UTC</dd>
      </div>
    </dl>
  );
}

/** Shows what a check reports, and holds its space until there's a result. */
function ResultPlaceholder() {
  return (
    <dl className="nw-result is-empty" aria-hidden="true">
      {['Status', 'Response time', 'Checked at'].map((label) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>–</dd>
        </div>
      ))}
    </dl>
  );
}

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [url, setUrl] = useState('');
  // idle, checking, done (with result) or failed (with message)
  const [check, setCheck] = useState({ state: 'idle' });
  const inputRef = useRef(null);
  const checking = check.state === 'checking';

  async function runCheck(event) {
    event.preventDefault();
    if (checking) return;

    const parts = normalizeUrl(url);
    if (!parts || /\s/.test(url.trim())) {
      inputRef.current?.focus();
      return;
    }

    setCheck({ state: 'checking', url: joinUrl(parts) });
    try {
      const result = await api.quickCheck({ url: url.trim() });
      setCheck({ state: 'done', url: result.url, result, checkedAt: new Date() });
    } catch (error) {
      console.error(error);
      setCheck({ state: 'failed', message: error.message });
    }
  }

  return (
    <div className="nw">
      <div className="nw-hero">
        <header className="nw-wrap nw-top">
          <Link to="/" className="nw-brand">
            Probey
          </Link>
          <nav aria-label="Account">
            {isAuthenticated ? (
              <Link to="/dashboard" className="is-solid">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/register" className="is-solid">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </header>

        <main className="nw-wrap nw-main">
          <div className="nw-say">
            {/* The intro keeps its space during a check, so the form below doesn't move. */}
            <div className="nw-headline">
              <div className={check.url ? 'is-hidden' : undefined}>
                <h1>See when your site goes dark.</h1>
                <p>Probey monitors websites and APIs, recording the status and response time of every check.</p>
              </div>
              <div role="status">
                {check.url ? (
                  <>
                    <h1>{checking ? 'Checking…' : headline(check.result)}</h1>
                    <p>GET {check.url}</p>
                  </>
                ) : null}
              </div>
            </div>

            <form onSubmit={runCheck} noValidate>
              <label htmlFor="quick-check">
                Quick check <span>No account needed</span>
              </label>
              <div className="nw-field">
                <input
                  id="quick-check"
                  ref={inputRef}
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setCheck({ state: 'idle' });
                  }}
                  readOnly={checking}
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Try github"
                  aria-describedby="quick-check-hint"
                />
                <button type="submit" aria-disabled={checking}>
                  {checking ? 'Checking' : 'Run check'}
                </button>
              </div>
              <p className="nw-hint" id="quick-check-hint">
                {check.state === 'failed' ? <span role="alert">{check.message}</span> : <Hint url={url} />}
              </p>
            </form>

            <div className="nw-outcome">
              {check.state === 'done' ? (
                <>
                  <ResultDetails result={check.result} checkedAt={check.checkedAt} />
                  <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                    {isAuthenticated ? 'Monitor it from your dashboard' : 'Create an account to keep monitoring it'}
                  </Link>
                </>
              ) : (
                <ResultPlaceholder />
              )}
            </div>
          </div>

          <HistoryPreview />
        </main>
      </div>

      <section className="nw-log">
        <div className="nw-wrap">
          <div>
            <h2>Every site, at a glance.</h2>
            <p>Checked as often as every 10 seconds. Pick a site to see what happened.</p>
          </div>
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="nw-button">
            {isAuthenticated ? 'Open your dashboard' : 'Create account'}
          </Link>
          <DashboardDemo />
        </div>
      </section>

      <footer className="nw-footer">
        <div className="nw-wrap">
          <p>&copy; {new Date().getFullYear()} Probey</p>
          <nav aria-label="Footer">
            <a href="#quick-check">Quick check</a>
            {isAuthenticated ? (
              <Link to="/dashboard">Dashboard</Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/register">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}
