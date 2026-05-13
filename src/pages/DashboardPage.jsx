import { useEffect } from 'react';
import { AppProvider, useApp } from '../context/AppContext.jsx';
import { Container } from '../components/layout/Container.jsx';
import { Header } from '../components/layout/Header.jsx';
import { StatsGrid } from '../components/stats/StatsGrid.jsx';
import { AddMonitorForm } from '../components/monitors/AddMonitorForm.jsx';
import { MonitorTable } from '../components/monitors/MonitorTable.jsx';
import { HistoryPanel } from '../components/history/HistoryPanel.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Toast } from '../components/ui/Toast.jsx';

function DashboardContent() {
  const { dispatch, loadInitialData, state } = useApp();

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

  return (
    <>
      <Header />
      <main className="pt-24 pb-16">
        <Container>
          <StatsGrid />

          <section className="mt-10" aria-labelledby="monitors-heading">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h1
                id="monitors-heading"
                className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-text-sub"
              >
                Monitors
              </h1>
              <Button
                type="button"
                onClick={() => dispatch({ type: 'TOGGLE_FORM' })}
                aria-expanded={state.formOpen}
              >
                {state.formOpen ? 'Close' : '+ Add'}
              </Button>
            </div>

            <AddMonitorForm />
            <MonitorTable />
            <HistoryPanel />
          </section>
        </Container>
      </main>
      <Toast />
    </>
  );
}

export function DashboardPage() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
