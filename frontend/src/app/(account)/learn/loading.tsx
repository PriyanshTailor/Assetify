export default function LearningLoading() {
  return (
    <div
      className="learning-page learning-loading-grid"
      role="status"
      aria-label="Loading learning catalogue"
    >
      <span className="ui-skeleton learning-loading-card" />
      <span className="ui-skeleton learning-loading-card" />
      <span className="ui-skeleton learning-loading-card" />
      <span className="sr-only">Loading published courses</span>
    </div>
  );
}
