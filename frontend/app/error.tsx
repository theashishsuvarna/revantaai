"use client";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="page-stack">
      <section className="mono-panel p-6 sm:p-8">
        <p className="mono-kicker">Application Error</p>
        <h1 className="section-title">Something went wrong.</h1>
        <p className="mono-copy max-w-3xl">
          {error.message || "The page could not be rendered right now."}
        </p>
        <button type="button" onClick={reset} className="btn-black mt-5">
          Try Again
        </button>
      </section>
    </div>
  );
}
