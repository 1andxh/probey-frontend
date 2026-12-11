import { Link } from 'react-router-dom';
import { Logo } from '../components/home/Logo.jsx';
import { SitesBoard } from '../components/home/SitesBoard.jsx';
import { Timetable } from '../components/home/Timetable.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/board.css';
import './home.css';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="pb">
      <header className="pb-top">
        <div className="pb-wrap">
          <Link to="/" className="pb-brand">
            <Logo />
            Probey
          </Link>
          <nav aria-label="Account">
            {isAuthenticated ? (
              <Link to="/dashboard" className="pb-button is-solid">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="pb-button is-plain">
                  Sign in
                </Link>
                <Link to="/register" className="pb-button is-solid">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <div className="pb-wrap pb-first">
          <div className="pb-intro">
            <h1>Every check, on record.</h1>
            <p>
              Probey checks your websites and APIs as often as every 10 seconds, and keeps the time,
              status and response time of each check. Try it on any site, no account needed.
            </p>
          </div>
          <Timetable />
        </div>

        <section className="pb-wrap pb-second" aria-labelledby="sites-title">
          <div className="pb-second-head">
            <div>
              <h2 id="sites-title">Every site on one board.</h2>
              <p>Pick a site to read its last 50 checks. Sample data.</p>
            </div>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="pb-button is-solid">
              {isAuthenticated ? 'Open your dashboard' : 'Create account'}
            </Link>
          </div>
          <SitesBoard />
        </section>
      </main>

      <footer className="pb-footer">
        <div className="pb-wrap">
          <p>&copy; {new Date().getFullYear()} Probey</p>
          <nav aria-label="Footer">
            <a href="#quick-check">Quick check</a>
            {isAuthenticated ? (
              <Link to="/dashboard">Dashboard</Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/register">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}
