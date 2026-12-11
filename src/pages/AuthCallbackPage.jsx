import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../components/layout/AuthShell.jsx';
import { Pending } from '../components/ui/Pending.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { loginWithGoogle } = useAuth();
  const [failure, setFailure] = useState('');
  const started = useRef(false);

  useEffect(() => {
    // The code works once, and StrictMode runs effects twice in development.
    if (started.current) return;
    started.current = true;

    loginWithGoogle(params.get('code'))
      .then(() => navigate('/dashboard', { replace: true }))
      .catch((error) => {
        console.error(error);
        setFailure(error.message);
      });
  }, [loginWithGoogle, navigate, params]);

  if (failure) {
    return (
      <AuthShell title="Sign in failed" intro={failure}>
        <Link to="/login" className="pb-button is-solid pb-auth-next">
          Back to sign in
        </Link>
      </AuthShell>
    );
  }

  return <Pending>Signing you in…</Pending>;
}
