import { createChallenge, takeVerifier } from '../lib/googleSignIn.js';

const CONFIGURED_BASE = import.meta.env.VITE_API_URL?.trim();
const BASE =
  CONFIGURED_BASE || (import.meta.env.DEV ? '' : 'https://pulse-vlkw.onrender.com');
const AUTH_BASE =
  CONFIGURED_BASE || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : 'https://pulse-vlkw.onrender.com');
const ACCESS_TOKEN_KEY = 'probey_access_token';
const REFRESH_TOKEN_KEY = 'probey_refresh_token';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function extractMessage(data) {
  if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
    return data.detail[0].msg;
  }
  if (typeof data?.detail === 'string') {
    return data.detail;
  }
  if (typeof data?.message === 'string') {
    return data.message;
  }
  return data ? JSON.stringify(data) : 'Request failed';
}

function getAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

function getRefreshToken() {
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setTokens({ accessToken, refreshToken }) {
  if (accessToken) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  if (refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

function clearTokens() {
  setTokens({ accessToken: null, refreshToken: null });
}

function extractTokens(data) {
  return {
    accessToken:
      data?.access_token ||
      data?.accessToken ||
      data?.token ||
      data?.access ||
      data?.data?.access_token ||
      null,
    refreshToken:
      data?.refresh_token ||
      data?.refreshToken ||
      data?.refresh ||
      data?.data?.refresh_token ||
      null,
  };
}

function normalizeUser(data) {
  if (!data) return null;
  const source = data.user ?? data;
  return {
    ...source,
    name: source.name ?? source.full_name ?? source.email,
    role: source.role ?? 'user',
    avatar_url: source.avatar_url ?? null,
  };
}

async function parseResponse(res) {
  if (res.status === 204) return null;

  const text = await res.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (error) {
    console.error(error);
    throw new ApiError(text || 'Invalid response from server', res.status);
  }
}

async function send(method, path, body, token) {
  const headers = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: 'include',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    console.error(error);
    throw new Error('Network error - check your connection');
  }

  const data = await parseResponse(res);
  if (!res.ok) {
    throw new ApiError(extractMessage(data), res.status);
  }

  return data;
}

async function refreshTokens() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new ApiError('Session expired. Please sign in again.', 401);
  }

  const data = await send('POST', '/auth/refresh', null, refreshToken);
  const tokens = extractTokens(data);
  if (!tokens.accessToken || !tokens.refreshToken) {
    throw new ApiError('Could not refresh session. Please sign in again.', 401);
  }

  setTokens(tokens);
  return tokens.accessToken;
}

async function req(method, path, body, options = {}) {
  const token = options.token ?? (options.auth === false ? null : getAccessToken());

  try {
    return await send(method, path, body, token);
  } catch (error) {
    if (error.status !== 401 || options.skipRefresh || options.auth === false) {
      throw error;
    }

    try {
      const refreshedAccessToken = await refreshTokens();
      return await send(method, path, body, refreshedAccessToken);
    } catch (refreshError) {
      clearTokens();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
      throw refreshError;
    }
  }
}

function persistAuthResponse(data) {
  const tokens = extractTokens(data);
  setTokens(tokens);
  return normalizeUser(data?.user ?? data);
}

async function login(body) {
  const data = await req('POST', '/auth/login', body, { auth: false });
  return persistAuthResponse(data);
}

async function register(body) {
  const data = await req(
    'POST',
    '/auth/register',
    {
      name: body.name,
      email: body.email,
      password: body.password,
    },
    { auth: false },
  );
  return persistAuthResponse(data);
}

async function logout() {
  try {
    await req('POST', '/auth/logout', null, { skipRefresh: true });
  } finally {
    clearTokens();
  }
}

async function startGoogle() {
  redirect(`/auth/google?challenge=${await createChallenge()}`);
}

async function completeGoogle(code) {
  const verifier = takeVerifier();
  if (!code || !verifier) {
    throw new Error('Please start signing in with Google again.');
  }
  return persistAuthResponse(
    await req('POST', '/auth/google/exchange', { code, verifier }, { auth: false }),
  );
}

function clearSession() {
  clearTokens();
}

function redirect(path) {
  window.location.assign(AUTH_BASE + path);
}

export const api = {
  auth: {
    me: async () => normalizeUser(await req('GET', '/auth/me')),
    login,
    register,
    logout,
    completeGoogle,
    clearSession,
    hasAccessToken: () => Boolean(getAccessToken()),
    googleStart: startGoogle,
  },
  quickCheck: (body) => req('GET', `/quick-check?url=${encodeURIComponent(body.url)}`, null, { auth: false }),
  userStats: () => req('GET', '/monitors/stats'),
  getStats: () => req('GET', '/monitors/stats'),
  listMonitors: () => req('GET', '/monitors/'),
  createMonitor: (body) => req('POST', '/monitors/', body),
  getMonitor: (id) => req('GET', `/monitors/${id}`),
  updateMonitor: (id, body) => req('PATCH', `/monitors/${id}`, body),
  deleteMonitor: (id) => req('DELETE', `/monitors/${id}`),
  getHistory: (id) => req('GET', `/history/${id}/`),
  requestPasswordReset: (body) => req('POST', '/auth/request-password-reset/', body, { auth: false }),
  resetPassword: (token, body) => req('POST', `/auth/reset-password/${token}`, body, { auth: false }),
  adminStats: () => req('GET', '/admin/stats'),
  adminUsers: () => req('GET', '/admin/users'),
  adminDeleteUser: (id) => req('DELETE', `/admin/users/${id}`),
};
