import Link from "next/link";
import { brands } from "@/content/brands";
import { nav, site } from "@/content/site";
import { LogoMark } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer" data-header-theme="dark">
      <div className="wrap">
        <div className="site-footer__top">
          <p className="site-footer__statement">
            One Group. Diverse Businesses. <em className="serif">Boundless Possibilities.</em>
          </p>
          <Link href="/contact" className="btn btn--gold">
            Start a conversation <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="site-footer__grid">
          <div>
            <p className="f-label">The brands</p>
            <ul>
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/brands/${b.slug}`}>
                    <span className="f-dot" style={{ background: b.palette.accent }} /> {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="f-label">The group</p>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/brands">Brand directory</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="f-label">Contact</p>
            <ul>
              <li>
                <a href={site.contact.phoneHref}>{site.contact.phone}</a>
              </li>
              <li>
                <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              {site.contact.email && (
                <li>
                  <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                </li>
              )}
              <li className="muted">
                {site.contact.city}, {site.contact.country}
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__mega" aria-hidden>
          <LogoMark size={64} />
          <span>Patrons</span>
        </div>

        <div className="site-footer__base">
          <span>
            © {year} {site.name}
          </span>
          <Link href="/privacy">Privacy</Link>
          <span className="muted">English · العربية — coming soon</span>
        </div>
      </div>
    </footer>
  );
}
