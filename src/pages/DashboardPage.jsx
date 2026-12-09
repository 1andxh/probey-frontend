import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AddMonitor } from '../components/dashboard/AddMonitor.jsx';
import { AppHeader } from '../components/dashboard/AppHeader.jsx';
import { MonitorList } from '../components/dashboard/MonitorList.jsx';
import { Summary } from '../components/dashboard/Summary.jsx';
import { Toast } from '../components/ui/Toast.jsx';
import { AppProvider, useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatTime } from '../lib/format.js';
import '../styles/nightWatch.css';
import './dashboard.css';

function DashboardContent() {
  const { dispatch, loadInitialData, state } = useApp();
  const { isAdmin, user } = useAuth();
  const addRef = useRef(null);
  const wasFormOpen = useRef(false);
  const refreshing = state.loading.stats || state.loading.monitors;

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== 'Escape') return;
      if (state.formOpen) {
        dispatch({ type: 'TOGGLE_FORM', payload: false });
        return;
      }
      if (state.openMonitorId) {
        dispatch({ type: 'SET_OPEN_MONITOR', payload: null });
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, state.formOpen, state.openMonitorId]);

  // Closing the form would otherwise drop keyboard users back at the top of the page.
  useEffect(() => {
    if (wasFormOpen.current && !state.formOpen) addRef.current?.focus();
    wasFormOpen.current = state.formOpen;
  }, [state.formOpen]);

  return (
    <div className="nw nd">
      <AppHeader>{isAdmin ? <Link to="/admin">Admin</Link> : null}</AppHeader>
      <main>
        <div className="nd-band">
          <div className="nd-wrap">
            {user && user.is_verified === false ? (
              <p className="nd-notice">
                Verify your email to start monitoring. The link is in the email we sent you.
              </p>
            ) : null}

            <Summary />
          </div>
        </div>

        <div className="nd-wrap">
          <section className="nd-sheet" aria-labelledby="monitors-heading">
            <div className="nd-bar">
              <h2 id="monitors-heading">Monitors</h2>
              <p>{state.lastRefreshed ? `Updated ${formatTime(state.lastRefreshed)}` : null}</p>
              {/* The empty list has its own button. */}
              {state.monitors.length > 0 || state.loading.monitors ? (
                <>
                  <button
                    type="button"
                    className="nd-button"
                    onClick={loadInitialData}
                    aria-disabled={refreshing}
                  >
                    Refresh
                  </button>
                  <button
                    ref={addRef}
                    type="button"
                    className="nd-button is-main"
                    aria-expanded={state.formOpen}
                    onClick={() => dispatch({ type: 'TOGGLE_FORM' })}
                  >
                    Add monitor
                  </button>
                </>
              ) : null}
            </div>
            {state.formOpen ? <AddMonitor /> : null}
            <MonitorList />
          </section>
        </div>
      </main>
      <Toast />
    </div>
  );
}

export function DashboardPage() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
