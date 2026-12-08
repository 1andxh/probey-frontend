import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!api.auth.hasAccessToken()) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const profile = await api.auth.me();
      setUser(profile);
      return profile;
    } catch (error) {
      if (error.status !== 401) {
        console.error(error);
      }
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (body) => {
    const profile = await api.auth.login(body);
    setUser(profile);
    return profile;
  }, []);

  const loginWithGoogle = useCallback(async (code) => {
    const profile = await api.auth.completeGoogle(code);
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (body) => {
    const profile = await api.auth.register(body);
    setUser(profile?.is_verified === false ? null : profile);
    return profile;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const clearSession = useCallback(() => {
    api.auth.clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      loadUser,
      login,
      loginWithGoogle,
      register,
      logout,
      clearSession,
    }),
    [user, loading, loadUser, login, loginWithGoogle, register, logout, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
