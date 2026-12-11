import { Link } from 'react-router-dom';
import { Logo } from '../home/Logo.jsx';
import '../../styles/board.css';
import './auth.css';

export function AuthShell({ title, intro, footer, children }) {
  return (
    <div className="pb pb-auth">
      <header className="pb-top">
        <div className="pb-wrap">
          <Link to="/" className="pb-brand">
            <Logo />
            Probey
          </Link>
        </div>
      </header>
      <main>
        <div className="pb-auth-panel">
          <h1>{title}</h1>
          {intro ? <p className="pb-auth-intro">{intro}</p> : null}
          {children}
        </div>
        {footer ? <p className="pb-auth-foot">{footer}</p> : null}
      </main>
    </div>
  );
}
