"use client";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="shell message-page">
      <h1>Something went wrong.</h1>
      <p>Try loading this view again. You can reopen a saved project in the studio.</p>
      <button className="button button--primary" onClick={reset} type="button">
        Try again
      </button>
    </section>
  );
}
