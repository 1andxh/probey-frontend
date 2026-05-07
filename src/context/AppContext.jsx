import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import { api } from '../api/client.js';

const AppContext = createContext(null);

const initialState = {
  monitors: [],
  stats: null,
  openMonitorId: null,
  formOpen: false,
  loading: {
    monitors: true,
    stats: true,
  },
  lastRefreshed: null,
  toast: { message: '', visible: false },
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_MONITORS':
      return { ...state, monitors: action.payload };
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
    try {
      const stats = await api.getStats();
      dispatch({ type: 'SET_STATS', payload: stats });
    } catch (error) {
      console.error(error);
      showToast(error.message);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: false } });
    }
  }, [showToast]);

  const loadInitialData = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: true } });
    dispatch({ type: 'SET_LOADING', payload: { key: 'monitors', value: true } });

    const [statsResult, monitorsResult] = await Promise.allSettled([
      api.getStats(),
      api.listMonitors(),
    ]);

    if (statsResult.status === 'fulfilled') {
      dispatch({ type: 'SET_STATS', payload: statsResult.value });
    } else {
      console.error(statsResult.reason);
      showToast(statsResult.reason.message);
    }

    if (monitorsResult.status === 'fulfilled') {
      dispatch({ type: 'SET_MONITORS', payload: monitorsResult.value });
    } else {
      console.error(monitorsResult.reason);
      showToast(monitorsResult.reason.message);
    }

    dispatch({ type: 'SET_LOADING', payload: { key: 'stats', value: false } });
    dispatch({ type: 'SET_LOADING', payload: { key: 'monitors', value: false } });
  }, [showToast]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      loadInitialData,
      refreshStats,
      showToast,
      hideToast,
    }),
    [state, loadInitialData, refreshStats, showToast, hideToast],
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
