import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import { api } from '../api/client.js';

const AppContext = createContext(null);

const initialState = {
  monitors: [],
  stats: null,
  healthById: {},
  openMonitorId: null,
  formOpen: false,
  loading: {
    monitors: true,
    stats: true,
    health: false,
  },
  errors: {
    monitors: '',
    stats: '',
  },
  lastRefreshed: null,
  toast: { message: '', visible: false },
};

function summarizeHistory(response) {
  const history = Array.isArray(response) ? response : response?.history ?? [];
  const latest = history[0] ?? null;
  const visible = history.slice(0, 20);
  const up = visible.filter((probe) => probe.is_up);
  const failures = visible.length - up.length;
  const averageLatency =
    up.length === 0
      ? null
      : Math.round(
          up.reduce((total, probe) => total + Number(probe.latency_ms || 0), 0) / up.length,
        );

  return {
    latest,
    latestStatus: latest ? (latest.is_up ? 'up' : 'down') : 'unknown',
    checkedAt: latest?.checked_at ?? latest?.timestamp ?? null,
    latency: latest?.is_up ? Math.round(Number(latest.latency_ms || 0)) : null,
    recentUptime: visible.length === 0 ? null : Math.round((up.length / visible.length) * 1000) / 10,
    averageLatency,
    failures,
    sampleSize: visible.length,
    latestError: latest?.error_message ?? null,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_MONITORS':
      return { ...state, monitors: action.payload };
    case 'SET_MONITOR_HEALTH':
      return {
        ...state,
        healthById: { ...state.healthById, [action.payload.id]: action.payload.health },
      };
    case 'SET_MONITOR_HEALTH_MAP':
      return { ...state, healthById: { ...state.healthById, ...action.payload } };
    case 'ADD_MONITOR':
      return { ...state, monitors: [action.payload, ...state.monitors] };
    case 'UPDATE_MONITOR':
      return {
        ...state,
        monitors: state.monitors.map((monitor) =>
          monitor.id === action.payload.id ? action.payload : monitor,
        ),
      };
    case 'REMOVE_MONITOR':
      return {
        ...state,
        monitors: state.monitors.filter((monitor) => monitor.id !== action.payload),
        openMonitorId: state.openMonitorId === action.payload ? null : state.openMonitorId,
      };
    case 'SET_STATS':
      return { ...state, stats: action.payload, lastRefreshed: new Date().toISOString() };
    case 'SET_OPEN_MONITOR':
      return { ...state, openMonitorId: action.payload };
    case 'TOGGLE_FORM':
      return { ...state, formOpen: action.payload ?? !state.formOpen };
    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };
    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.payload.key]: action.payload.value },
      };
    case 'SHOW_TOAST':
      return { ...state, toast: { message: action.payload, visible: true } };
    case 'HIDE_TOAST':
      return { ...state, toast: { ...state.toast, visible: false } };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const showToast = useCallback((message) => {
    dispatch({ type: 'SHOW_TOAST', payload: message });
  }, []);

  const hideToast = useCallback(() => {
    dispatch({ type: 'HIDE_TOAST' });
  }, []);

  const refreshStats = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'stats', value: '' } });
    try {
      const stats = await api.getStats();
      dispatch({ type: 'SET_STATS', payload: stats });
    } catch (error) {
      console.error(error);
      dispatch({ type: 'SET_ERROR', payload: { key: 'stats', value: error.message } });
      showToast(error.message);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: false } });
    }
  }, [showToast]);

  const loadMonitorHealth = useCallback(async (monitors) => {
    if (monitors.length === 0) return;

    dispatch({ type: 'SET_LOADING', payload: { key: 'health', value: true } });
    const results = await Promise.allSettled(
      monitors.map(async (monitor) => {
        const data = await api.getHistory(monitor.id);
        return [monitor.id, summarizeHistory(data)];
      }),
    );

    const healthMap = {};
    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const [id, health] = result.value;
        healthMap[id] = health;
      } else {
        console.error(result.reason);
      }
    });

    dispatch({ type: 'SET_MONITOR_HEALTH_MAP', payload: healthMap });
    dispatch({ type: 'SET_LOADING', payload: { key: 'health', value: false } });
  }, []);

  const loadInitialData = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: true } });
    dispatch({ type: 'SET_LOADING', payload: { key: 'monitors', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'stats', value: '' } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'monitors', value: '' } });

    const [statsResult, monitorsResult] = await Promise.allSettled([
      api.getStats(),
      api.listMonitors(),
    ]);

    if (statsResult.status === 'fulfilled') {
      dispatch({ type: 'SET_STATS', payload: statsResult.value });
    } else {
      console.error(statsResult.reason);
      dispatch({ type: 'SET_ERROR', payload: { key: 'stats', value: statsResult.reason.message } });
      showToast(statsResult.reason.message);
    }

    if (monitorsResult.status === 'fulfilled') {
      dispatch({ type: 'SET_MONITORS', payload: monitorsResult.value });
      loadMonitorHealth(monitorsResult.value);
    } else {
      console.error(monitorsResult.reason);
      dispatch({
        type: 'SET_ERROR',
        payload: { key: 'monitors', value: monitorsResult.reason.message },
      });
      showToast(monitorsResult.reason.message);
    }

    dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: false } });
    dispatch({ type: 'SET_LOADING', payload: { key: 'monitors', value: false } });
  }, [loadMonitorHealth, showToast]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      loadInitialData,
      refreshStats,
      loadMonitorHealth,
      summarizeHistory,
      showToast,
      hideToast,
    }),
    [state, loadInitialData, refreshStats, loadMonitorHealth, showToast, hideToast],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return context;
}
