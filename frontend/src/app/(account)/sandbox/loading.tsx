export default function SandboxLoading() {
  return (
    <div className="sandbox-page dash-loading-grid" role="status" aria-label="Loading virtual sandbox">
      <span className="ui-skeleton" />
      <span className="ui-skeleton" />
      <span className="ui-skeleton" />
      <span className="sr-only">Loading virtual sandbox</span>
    </div>
  );
}
