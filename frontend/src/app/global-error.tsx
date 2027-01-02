"use client";

import { ErrorState } from "@/components/ui";
import "./globals.css";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <main className="app-error-page">
          <ErrorState
            description="The application encountered an unexpected error."
            onRetry={reset}
            title="ASSETIFY is taking a moment"
          />
        </main>
      </body>
    </html>
  );
}
