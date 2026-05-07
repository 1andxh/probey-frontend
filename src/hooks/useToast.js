import { useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';

export function useToast() {
  const { state, hideToast, showToast } = useApp();

  useEffect(() => {
    if (!state.toast.visible) return undefined;

    const timeout = window.setTimeout(() => {
      hideToast();
    }, 2800);

    return () => window.clearTimeout(timeout);
  }, [hideToast, state.toast.visible, state.toast.message]);

  return {
    toast: state.toast,
    showToast,
    hideToast,
  };
}
