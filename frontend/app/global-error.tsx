"use client";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto flex min-h-screen max-w-[960px] items-center px-4 py-10">
          <section className="mono-panel w-full p-6 sm:p-8">
            <p className="mono-kicker">Critical Error</p>
            <h1 className="section-title">REVANTA AI could not load.</h1>
            <p className="mono-copy max-w-3xl">
              {error.message || "A critical rendering error occurred."}
            </p>
            <button type="button" onClick={reset} className="btn-black mt-5">
              Reload
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
