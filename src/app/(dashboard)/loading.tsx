export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="h-8 w-48 rounded-lg bg-border" />
      <div className="mt-3 h-4 w-32 rounded bg-border" />
      <div className="mt-8 space-y-px overflow-hidden rounded-2xl border bg-border">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-16 bg-card" />
        ))}
      </div>
    </div>
  );
}
