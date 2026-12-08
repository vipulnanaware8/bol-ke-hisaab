// Shown while a route's code is loading: a ledger-paper skeleton instead of a blank screen.
// Plain markup only (no strings, no store), so it can live in the entry file.

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div role="status" className="mx-auto flex max-w-[720px] flex-col gap-4 p-6">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="flex animate-pulse flex-col gap-4">
        <div className="h-9 w-2/3 rounded-md bg-border" />
        <div className="h-5 w-1/2 rounded-md bg-border" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-32 rounded-lg bg-border" />
          <div className="h-32 rounded-lg bg-border" />
        </div>
        <div className="h-48 rounded-lg bg-border" />
      </div>
    </div>
  );
}
