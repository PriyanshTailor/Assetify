"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="dashboard-home">
      <section className="dash-panel" role="alert">
        <div className="dash-state-note">
          <span className="dash-state-icon" aria-hidden="true">
            <AlertTriangle size={18} />
          </span>
          <div>
            <strong>Something went wrong loading this page</strong>
            <p>
              Please try again. Your account session remains safe and no partial
              data was saved.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className="ui-button ui-button-primary"
                onClick={() => reset()}
              >
                <RotateCcw size={15} aria-hidden="true" /> Try again
              </button>
              <Link href="/dashboard" className="ui-button ui-button-secondary">
                Return to dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
