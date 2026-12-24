export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto max-w-2xl animate-pulse"
    >
      <div className="mt-3.5 h-4 w-24 rounded bg-border" />
      <div className="mt-4 h-8 w-40 rounded-lg bg-border" />
      <div className="mt-5 h-1.5 rounded-full bg-border" />
      <div className="mt-8 h-11 rounded-lg bg-border" />
      <div className="mt-4 space-y-px overflow-hidden rounded-2xl border bg-border">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-14 bg-card" />
        ))}
      </div>
    </div>
  );
}
