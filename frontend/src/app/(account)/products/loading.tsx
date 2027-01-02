export default function ProductsLoading() {
  return (
    <div className="product-directory-page dash-loading-grid" role="status" aria-label="Loading Product Check">
      <span className="ui-skeleton" />
      <span className="ui-skeleton" />
      <span className="sr-only">Loading Product Check</span>
    </div>
  );
}
