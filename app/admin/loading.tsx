export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="h-4 w-32 animate-pulse rounded bg-sand" />
      <div className="h-10 w-64 animate-pulse rounded bg-sand" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-72 animate-pulse rounded-xl border border-ocean-mid/10 bg-white lg:col-span-8" />
        <div className="h-72 animate-pulse rounded-xl border border-ocean-mid/10 bg-white lg:col-span-4" />
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-ocean-mid/10 bg-white" />
    </div>
  );
}
