import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-stack">
      <section className="mono-panel p-6 sm:p-8">
        <p className="mono-kicker">404</p>
        <h1 className="section-title">Page not found.</h1>
        <p className="mono-copy max-w-3xl">
          The page you requested does not exist in the current REVANTA AI workspace.
        </p>
        <div className="action-row mt-5">
          <Link href="/" className="btn-black">
            Go Home
          </Link>
          <Link href="/workspace" className="btn-ghost">
            Open Workspace
          </Link>
        </div>
      </section>
    </div>
  );
}
