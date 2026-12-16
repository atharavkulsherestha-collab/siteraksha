export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-3 w-32 rounded bg-subtle" />
        <div className="h-7 w-64 rounded bg-subtle" />
        <div className="h-4 w-96 max-w-full rounded bg-subtle" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card h-28 rounded-2xl p-5" />
        <div className="surface-card h-28 rounded-2xl p-5" />
        <div className="surface-card h-28 rounded-2xl p-5" />
      </div>

      <div className="surface-card h-44 rounded-2xl p-6" />
    </div>
  );
}
