const time = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const day = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export function formatTime(value) {
  return value ? time.format(new Date(value)) : '–';
}

/** The time, with the day in front unless it's today. */
export function formatWhen(value) {
  if (!value) return '–';
  const date = new Date(value);
  const today = date.toDateString() === new Date().toDateString();
  return today ? time.format(date) : `${day.format(date)}, ${time.format(date)}`;
}

export function formatMs(value) {
  return value == null ? '–' : `${Math.round(Number(value)).toLocaleString('en')} ms`;
}

/** At most one decimal, rounded down so that 99.97% never reads as 100%. */
export function formatPercent(value) {
  return value == null ? '–' : `${Math.floor(Number(value) * 10 + 1e-6) / 10}%`;
}

export function formatInterval(seconds) {
  if (seconds === 60) return 'every minute';
  if (seconds === 3600) return 'every hour';
  if (seconds % 60 === 0) return `every ${seconds / 60} minutes`;
  return `every ${seconds} seconds`;
}

export function withoutProtocol(url) {
  return url.replace(/^https?:\/\//, '');
}

/** Why a check failed. The API has no message when the site answered with an error. */
export function failureReason(probe) {
  if (probe.is_up) return '–';
  if (probe.error_message == null) return 'Status 400 or above';
  return probe.error_message.replace(/^\[Errno -?\d+\]\s*/, '') || 'No response';
}
