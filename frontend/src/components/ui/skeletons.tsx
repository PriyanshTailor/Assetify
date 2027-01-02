export function DashboardSkeleton() {
  return (
    <div
      className="dashboard-home tf-skeleton-wrap"
      role="status"
      aria-label="Loading dashboard"
    >
      <div className="tf-skeleton-hero ui-skeleton" />
      <div className="tf-skeleton-grid-4">
        <div className="tf-skeleton-card ui-skeleton" />
        <div className="tf-skeleton-card ui-skeleton" />
        <div className="tf-skeleton-card ui-skeleton" />
        <div className="tf-skeleton-card ui-skeleton" />
      </div>
      <div className="tf-skeleton-main">
        <div className="tf-skeleton-panel ui-skeleton" />
        <div className="tf-skeleton-panel ui-skeleton" />
      </div>
      <span className="sr-only">Loading your dashboard</span>
    </div>
  );
}

export function PageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <div className="dashboard-home tf-skeleton-wrap" role="status" aria-label={label}>
      <div className="tf-skeleton-title ui-skeleton" />
      <div className="tf-skeleton-grid-3">
        <div className="tf-skeleton-card ui-skeleton" />
        <div className="tf-skeleton-card ui-skeleton" />
        <div className="tf-skeleton-card ui-skeleton" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
