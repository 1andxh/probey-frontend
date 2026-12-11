import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/client.js';
import { formatTime } from '../../lib/format.js';
import { joinUrl, normalizeUrl } from '../../lib/normalizeUrl.js';

// Sample data: four sites, checked in turn, one new check every 10 seconds.
const SITES = [
  { site: 'api.yoursite.com/health', every: 10, base: 118 },
  { site: 'yoursite.com', every: 30, base: 84 },
  { site: 'shop.yoursite.com', every: 60, base: 96 },
  { site: 'docs.yoursite.com', every: 300, base: 142 },
];
const ROWS = 8;
const TICK = 10_000;

const REASONS = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  304: 'Not Modified',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone?.replace(/_/g, ' ') ?? 'local time';

/** The nth sample check. Every ninth fails, so the board shows what a failure looks like. */
function sampleCheck(n, time) {
  const { site, every, base } = SITES[n % SITES.length];
  const failed = n % 9 === 4;
  const slow = n % 9 === 3;
  return {
    id: `sample-${n}`,
    time,
    site,
    every: every < 60 ? `${every} s` : `${every / 60} min`,
    up: !failed,
    code: failed ? null : 200,
    ms: failed
      ? null
      : Math.round(base * (1 + 0.3 * Math.abs(Math.sin(n * 1.7))) * (slow ? 6.5 : 1)),
    note: failed ? 'No answer within 5 seconds' : slow ? 'Slow answer' : '',
  };
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Says what an address will become, so people know they can type just a name. */
function Hint({ url }) {
  if (/\s/.test(url.trim()))
    return <span className="is-wrong">Web addresses can't contain spaces.</span>;
  const parts = normalizeUrl(url);
  if (!parts)
    return (
      <>
        Type just a name. We add <b>https://</b> and <b>.com</b> for you.
      </>
    );
  return (
    <>
      Will check <b>{parts.addedProtocol}</b>
      {parts.protocol}
      {parts.host}
      <b>{parts.addedSuffix}</b>
      {parts.rest}
    </>
  );
}

function Row({ row }) {
  const state = row.pending ? 'checking' : row.up ? 'up' : 'down';
  return (
    <tr className={`is-${state}${row.yours ? ' is-yours' : ''}`}>
      <td className="pb-mono">{formatTime(row.time)}</td>
      <td className="pb-site">
        <span className="pb-mono">{row.site}</span>
        {row.yours ? <span className="pb-tag">Your check</span> : null}
      </td>
      <td className="pb-mono pb-every">{row.every}</td>
      <td className="pb-status">
        <span>{row.pending ? 'Checking' : row.up ? 'Up' : 'Down'}</span>
        {row.code ? <span className="pb-mono">{row.code}</span> : null}
      </td>
      <td className="pb-mono pb-ms">
        {row.ms == null ? '–' : `${row.ms.toLocaleString('en')} ms`}
      </td>
      <td className="pb-note">{row.note}</td>
    </tr>
  );
}

export function Timetable() {
  const now = useNow();
  const count = useRef(ROWS);
  const [rows, setRows] = useState(() =>
    Array.from({ length: ROWS }, (_, i) =>
      sampleCheck(ROWS - 1 - i, new Date(Date.now() - i * TICK)),
    ),
  );
  const [url, setUrl] = useState('');
  const [problem, setProblem] = useState('');
  const [checking, setChecking] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef(null);

  // A new sample check arrives every 10 seconds, unless motion is reduced or the tab is hidden.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const row = sampleCheck(count.current++, new Date());
      setRows((current) => [row, ...current].slice(0, ROWS));
    }, TICK);
    return () => clearInterval(timer);
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    if (checking) return;
    const parts = normalizeUrl(url);
    if (!parts || /\s/.test(url.trim())) {
      setProblem(url.trim() ? '' : 'Type a site to check, such as github.');
      inputRef.current?.focus();
      return;
    }

    const id = `yours-${Date.now()}`;
    const site = joinUrl(parts).replace(/^https?:\/\//, '');
    setChecking(true);
    setProblem('');
    setRows((current) =>
      [
        { id, time: new Date(), site, every: 'once', pending: true, yours: true, note: '' },
        ...current,
      ].slice(0, ROWS),
    );

    try {
      const result = await api.quickCheck({ url: url.trim() });
      const answered = result.status_code != null;
      const done = {
        id,
        time: new Date(),
        site: (result.url ?? site).replace(/^https?:\/\//, ''),
        every: 'once',
        yours: true,
        up: result.is_up,
        code: result.status_code ?? null,
        ms: answered ? Math.round(Number(result.latency_ms)) : null,
        note: answered
          ? (REASONS[result.status_code] ?? '')
          : result.error?.replace(/^\[Errno -?\d+\]\s*/, '') || 'No answer',
      };
      setRows((current) => current.map((row) => (row.id === id ? done : row)));
      setAnnouncement(
        `${done.site} is ${done.up ? 'up' : 'down'}${done.ms != null ? `, ${done.ms} milliseconds` : ''}.`,
      );
    } catch (error) {
      console.error(error);
      setRows((current) => current.filter((row) => row.id !== id));
      setProblem(error.message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <section className="pb-board" aria-labelledby="board-title">
      <div className="pb-board-head">
        <h2 id="board-title">Checks</h2>
        <p className="pb-clock">
          <span className="pb-now" aria-hidden="true" />
          <time className="pb-mono" dateTime={now.toISOString()}>
            {formatTime(now)}
          </time>
          <span>{zone}</span>
        </p>
      </div>

      <form className="pb-check" onSubmit={onSubmit} noValidate>
        <label htmlFor="quick-check">Check a site now</label>
        <div className="pb-check-field">
          <input
            id="quick-check"
            ref={inputRef}
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setProblem('');
            }}
            placeholder="github"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-describedby="quick-check-hint"
          />
          <button type="submit" className="pb-button is-solid" aria-disabled={checking}>
            {checking ? 'Checking' : 'Run check'}
          </button>
        </div>
        <p id="quick-check-hint" className="pb-hint">
          {problem ? (
            <span className="is-wrong" role="alert">
              {problem}
            </span>
          ) : (
            <Hint url={url} />
          )}
        </p>
      </form>

      <div className="pb-table">
        <table>
          <caption className="sr-only">
            Recent checks, newest first. Sample data until you run your own.
          </caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Site</th>
              <th scope="col">Every</th>
              <th scope="col">Status</th>
              <th scope="col">Response</th>
              <th scope="col">Note</th>
            </tr>
          </thead>
          <tbody key={rows[0].id}>
            {rows.map((row) => (
              <Row key={row.id} row={row} />
            ))}
          </tbody>
        </table>
      </div>

      <p className="pb-board-foot">
        <span>Sample checks, apart from yours.</span>
        <span>Up means an answer within 5 seconds with a status below 400.</span>
      </p>
      <p className="sr-only" role="status">
        {announcement}
      </p>
    </section>
  );
}
