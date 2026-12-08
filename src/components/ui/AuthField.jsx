import { useId } from 'react';

/** A labelled input. `action` shows beside the label, `hint` below the input. */
export function AuthField({ label, action, hint, ...props }) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="nw-auth-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required aria-describedby={hint ? hintId : undefined} {...props} />
      {action}
      {hint ? (
        <p id={hintId} className="nw-auth-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AuthSubmit({ submitting, busyLabel, children }) {
  return (
    <button type="submit" className="nw-button" disabled={submitting}>
      {submitting ? busyLabel : children}
    </button>
  );
}
