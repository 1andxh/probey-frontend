import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { loginWithGoogle } = useAuth();
  const [message, setMessage] = useState('Finishing sign in');
  const started = useRef(false);

  useEffect(() => {
    // The code works once, and StrictMode runs effects twice in development.
    if (started.current) return;
    started.current = true;

    loginWithGoogle(params.get('code'))
      .then(() => navigate('/dashboard', { replace: true }))
      .catch((error) => {
        console.error(error);
        setMessage(error.message);
      });
  }, [loginWithGoogle, navigate, params]);

  return (
    <AuthShell title="">
      <p className="mt-8 font-mono text-sm text-text-sub">
        {message}
        <span className="ml-1 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-accent animate-blink" aria-hidden="true" />
      </p>
    </AuthShell>
  );
}
