const BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'https://pulse-vlkw.onrender.com');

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

  try {
    res = await fetch(BASE + path, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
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

function redirect(path) {
  window.location.assign(BASE + path);
}

export const api = {
  auth: {
    me: () => req('GET', '/auth/me'),
    login: (body) => req('POST', '/auth/login', body),
    register: (body) => req('POST', '/auth/register', body),
    logout: () => req('POST', '/auth/logout'),
    googleStart: () => redirect('/auth/google/login'),
  },
  quickCheck: (body) => req('POST', '/quick-check', body),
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
