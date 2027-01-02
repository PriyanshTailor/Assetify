"use client";

import { ErrorState } from "@/components/ui";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="app-error-page">
      <ErrorState
        description="This page could not be displayed. Please try again."
        onRetry={reset}
        title="We hit a snag"
      />
    </main>
  );
}
