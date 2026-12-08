/**
 * Proves that the browser finishing a Google sign-in is the one that started it, so
 * nobody can be signed in to someone else's account by opening a link (PKCE, RFC 7636).
 *
 * We keep a random verifier and send the backend only its hash. Swapping the sign-in
 * code for tokens then takes the verifier itself.
 */
const COOKIE = 'google_sign_in_verifier';

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// A cookie, because sign-in can start on probey.io and finish on www.probey.io, which
// don't share other storage.
function setCookie(value, maxAge) {
  const { hostname, protocol } = window.location;
  const sharedDomain = /\.[a-z]+$/i.test(hostname)
    ? `; Domain=${hostname.replace(/^www\./, '')}`
    : '';
  const secure = protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax${sharedDomain}${secure}`;
}

export async function challengeFor(verifier) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(hash));
}

/** Remembers a new verifier and returns its challenge. */
export async function createChallenge() {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = await challengeFor(verifier);
  setCookie(verifier, 600);
  return challenge;
}

/** Returns the verifier and forgets it, or null if this browser didn't start a sign-in. */
export function takeVerifier() {
  const verifier = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1] ?? null;
  setCookie('', 0);
  return verifier;
}
