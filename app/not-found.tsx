import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section page-top not-found">
      <div className="wrap">
        <p className="section-label">
          <span className="n">404</span>
          <span className="rule" />
          <span>Page not found</span>
        </p>
        <h1 className="section-title">This page has drifted out of the universe.</h1>
        <div className="u-actions" style={{ marginTop: "2rem" }}>
          <Link href="/" className="btn btn--solid">
            Back to the group <span aria-hidden>→</span>
          </Link>
          <Link href="/brands" className="btn btn--ghost">
            See all brands
          </Link>
        </div>
      </div>
    </section>
  );
}
