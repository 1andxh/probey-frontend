import { useToast } from '../../hooks/useToast.js';

export function Toast() {
  const { toast } = useToast();

  return (
    <div role="status" className="nd-toast">
      {toast.visible ? <p>{toast.message}</p> : null}
    </div>
  );
}
