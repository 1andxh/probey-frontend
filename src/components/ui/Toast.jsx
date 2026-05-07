import { useToast } from '../../hooks/useToast.js';

export function Toast() {
  const { toast } = useToast();

  if (!toast.visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 max-w-[calc(100vw-3rem)] border border-border bg-text px-4 py-3 font-mono text-[0.75rem] text-bg animate-toastIn"
    >
      {toast.message}
    </div>
  );
}
