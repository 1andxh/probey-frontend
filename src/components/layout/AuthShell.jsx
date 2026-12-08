import { Link } from 'react-router-dom';
import '../../styles/nightWatch.css';
import './auth.css';

export function AuthShell({ title, intro, footer, children }) {
  return (
    <div className="nw nw-auth">
      <header className="nw-wrap nw-top">
        <Link to="/" className="nw-brand">
          Probey
        </Link>
      </header>
      <main>
        <div className="nw-auth-panel">
          <h1>{title}</h1>
          {intro ? <p className="nw-auth-intro">{intro}</p> : null}
          {children}
        </div>
        {footer ? <p className="nw-auth-foot">{footer}</p> : null}
      </main>
    </div>
  );
}
