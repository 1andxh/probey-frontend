import { useToast } from '../../hooks/useToast.js';

export function Toast() {
  const { toast } = useToast();

  if (!toast.visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-20 max-w-[calc(100vw-3rem)] rounded-xl border border-border bg-surface-2 px-4 py-3 font-sans text-sm text-text shadow-popover animate-toastIn"
    >
      {toast.message}
    </div>
  );
}
