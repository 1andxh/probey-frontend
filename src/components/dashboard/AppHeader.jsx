import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export function AppHeader({ children }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  async function onSignOut() {
    try {
      await logout();
    } catch (error) {
      // This browser is signed out either way.
      console.error(error);
    }
    navigate('/login');
  }

  return (
    <header className="nd-top">
      <div className="nd-wrap">
        <Link to="/dashboard" className="nw-brand">
          Probey
        </Link>
        <nav aria-label="Account">
          <span className="nd-who">{user?.name || user?.email}</span>
          {children}
          <button type="button" onClick={onSignOut}>
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
