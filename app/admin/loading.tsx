export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-4 w-28 animate-pulse rounded bg-neg-tint-2" />
      <div className="h-9 w-64 animate-pulse rounded-xl bg-neg-tint-2" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl border border-neg-ink/10 bg-white" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl border border-neg-ink/10 bg-white lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl border border-neg-ink/10 bg-white" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-neg-ink/10 bg-white" />
    </div>
  );
}
