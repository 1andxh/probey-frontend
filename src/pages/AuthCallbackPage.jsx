import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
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
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md border border-border bg-surface p-6">
        <Link to="/" className="font-serif text-[1.8rem] uppercase tracking-[0.12em] text-text">
          <span className="font-light">Pro</span>
          <span className="font-semibold">bey</span>
        </Link>
        <p className="mt-8 animate-softFade font-mono text-[0.72rem] uppercase tracking-widest text-muted">
          {message}
        </p>
      </section>
    </main>
  );
}
