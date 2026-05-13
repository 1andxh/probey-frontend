const CONFIGURED_BASE = import.meta.env.VITE_API_URL?.trim();
const BASE =
  CONFIGURED_BASE || (import.meta.env.DEV ? '' : 'https://pulse-vlkw.onrender.com');
const TOKEN_KEY = 'probey_access_token';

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

async function req(method, path, body) {
  let res;
  const token = getAuthToken();
  const headers = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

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

  if (res.status === 204) return null;

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch (error) {
    console.error(error);
    throw new ApiError(text || 'Invalid response from server', res.status);
  }

  if (!res.ok) {
    throw new ApiError(extractMessage(data), res.status);
  }

  return data;
}

function getAuthToken() {
  return window.sessionStorage.getItem(TOKEN_KEY);
}

function setAuthToken(token) {
  if (token) {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY);
  }
}

function setRefreshToken(token) {
  if (token) {
    window.sessionStorage.setItem('probey_refresh_token', token);
  } else {
    window.sessionStorage.removeItem('probey_refresh_token');
  }
}

function extractToken(data) {
  return (
    data?.access_token ||
    data?.accessToken ||
    data?.token ||
    data?.access ||
    data?.data?.access_token ||
    null
  );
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

async function login(body) {
  const data = await req('POST', '/auth/login', body);
  const token = extractToken(data);
  setAuthToken(token);

  if (data?.user || data?.email || data?.full_name) {
    return normalizeUser(data);
  }
  if (token) {
    return normalizeUser(await req('GET', '/auth/me'));
  }
  const profile = await req('GET', '/auth/me');
  return normalizeUser(profile);
}

async function register(body) {
  const payload = {
    full_name: body.full_name ?? body.name,
    email: body.email,
    password: body.password,
  };
  const data = await req('POST', '/auth/register', payload);
  const token = extractToken(data);
  setAuthToken(token);

  if (token) {
    return normalizeUser(data?.user ? data.user : await req('GET', '/auth/me'));
  }

  try {
    return await login({ email: payload.email, password: payload.password });
  } catch (error) {
    console.error(error);
    return normalizeUser(data);
  }
}

async function logout() {
  try {
    await req('POST', '/auth/logout');
  } finally {
    setAuthToken(null);
    setRefreshToken(null);
  }
}

function completeOAuthCallback({ accessToken, refreshToken }) {
  setAuthToken(accessToken);
  setRefreshToken(refreshToken);
}

function redirect(path) {
  window.location.assign(BASE + path);
}

export const api = {
  auth: {
    me: async () => normalizeUser(await req('GET', '/auth/me')),
    login,
    register,
    logout,
    completeOAuthCallback,
    googleStart: () => redirect('/auth/google'),
  },
  quickCheck: (body) => req('GET', `/quick-check?url=${encodeURIComponent(body.url)}`),
  userStats: () => req('GET', '/stats'),
  getStats: () => req('GET', '/stats'),
  listMonitors: () => req('GET', '/monitors/'),
  createMonitor: (body) => req('POST', '/monitors/', body),
  getMonitor: (id) => req('GET', `/monitors/${id}`),
  updateMonitor: (id, body) => req('PATCH', `/monitors/${id}`, body),
  deleteMonitor: (id) => req('DELETE', `/monitors/${id}`),
  getHistory: (id) => req('GET', `/history/${id}/`),
  adminStats: () => req('GET', '/admin/stats'),
  adminUsers: () => req('GET', '/admin/users'),
  adminDeleteUser: (id) => req('DELETE', `/admin/users/${id}`),
};
