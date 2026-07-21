import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { loadUser } = useAuth();
  const [message, setMessage] = useState('Finishing sign in');

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (!accessToken) {
        setMessage('Missing access token from OAuth callback.');
        return;
      }

      api.auth.completeOAuthCallback({ accessToken, refreshToken });
      const user = await loadUser();

      if (!cancelled) {
        navigate(user ? '/dashboard' : '/login', { replace: true });
      }
    }

    finish().catch((error) => {
      console.error(error);
      if (!cancelled) {
        setMessage(error.message || 'OAuth sign in failed.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loadUser, navigate, params]);

  return (
    <AuthShell title="">
      <p className="mt-8 font-mono text-sm text-text-sub">
        {message}
        <span className="ml-1 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-accent animate-blink" aria-hidden="true" />
      </p>
    </AuthShell>
  );
}
