import { useEffect, useId, useRef } from 'react';

/**
 * Asks before something that can't be undone. Built on <dialog>, so the browser keeps focus
 * inside it, closes it on Escape and makes the page behind inert. `returnFocus` is the button
 * that opened it: Safari doesn't focus a clicked button, so the browser can't be left to find it.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
  returnFocus,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="pb-dialog"
      aria-labelledby={titleId}
      onClose={() => {
        onClose();
        // Next frame, after React has removed anything the action deleted.
        requestAnimationFrame(() => {
          if (returnFocus?.current?.isConnected) returnFocus.current.focus();
        });
      }}
      // A click on the dialog element itself is a click on the backdrop around the panel.
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      // Escape closes this dialog only, not whatever is open on the page behind it.
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation();
      }}
    >
      <div className="pb-dialog-body">
        <h2 id={titleId}>{title}</h2>
        <p>{children}</p>
      </div>
      <div className="pb-dialog-actions">
        {/* Cancel takes focus first, so a stray Enter doesn't delete anything. */}
        <button type="button" className="pb-button is-line" autoFocus onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="pb-button is-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
