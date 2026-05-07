import { api } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';

export function useMonitors() {
  const { dispatch, refreshStats, showToast, state } = useApp();

  async function createMonitor(body) {
    const monitor = await api.createMonitor(body);
    dispatch({ type: 'ADD_MONITOR', payload: monitor });
    dispatch({ type: 'TOGGLE_FORM', payload: false });
    showToast('Monitor added');
    refreshStats();
    return monitor;
  }

  async function toggleMonitor(monitor) {
    const updated = await api.updateMonitor(monitor.id, {
      name: monitor.name,
      url: monitor.url,
      is_active: !monitor.is_active,
      check_interval: monitor.check_interval,
    });
    dispatch({ type: 'UPDATE_MONITOR', payload: updated });
    showToast(updated.is_active ? 'Monitor resumed' : 'Monitor paused');
    refreshStats();
    return updated;
  }

  async function deleteMonitor(id) {
    try {
      await api.deleteMonitor(id);
    } catch (error) {
      if (error.status !== 404) {
        throw error;
      }
    }
    dispatch({ type: 'REMOVE_MONITOR', payload: id });
    showToast('Monitor deleted');
    refreshStats();
  }

  return {
    monitors: state.monitors,
    createMonitor,
    toggleMonitor,
    deleteMonitor,
  };
}
