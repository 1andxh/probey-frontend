import { useToast } from '../../hooks/useToast.js';

export function Toast() {
  const { toast } = useToast();

  if (!toast.visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-20 max-w-[calc(100vw-3rem)] rounded-sm border-2 border-border-strong bg-surface-2 px-4 py-3 font-mono text-sm text-text shadow-[4px_4px_0_0_rgba(0,0,0,0.55)] animate-toastIn"
    >
      {toast.message}
    </div>
  );
}
