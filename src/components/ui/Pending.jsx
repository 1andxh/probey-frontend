/** A whole page waiting on something short: loading the app, or finishing Google sign-in. */
export function Pending({ children }) {
  return (
    <main className="pb pb-loading">
      <p role="status">
        <span className="pb-spinner" aria-hidden="true" />
        {children}
      </p>
    </main>
  );
}
