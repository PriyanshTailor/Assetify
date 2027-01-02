import Link from "next/link";

export default function NotFound() {
  return (
    <main className="app-error-page">
      <div className="ui-state">
        <span className="ui-state-icon">404</span>
        <h1>We couldn’t find that page</h1>
        <p>The page may have moved or the address may be incorrect.</p>
        <Link className="ui-button ui-button-outline ui-button-md" href="/">
          Return to ASSETIFY
        </Link>
      </div>
    </main>
  );
}
