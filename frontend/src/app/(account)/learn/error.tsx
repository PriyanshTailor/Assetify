"use client";

export default function LearningError({ reset }: { reset: () => void }) {
  return (
    <section className="learning-error" role="alert">
      <h2>Learning content could not be loaded</h2>
      <p>Your course progress is safe. Try loading this page again.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
