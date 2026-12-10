import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { brands, brandBySlug, imageSrc, imageSrcSet } from "@/content/brands";
import { capabilities, site } from "@/content/site";
import { Wordmark } from "@/components/Wordmark";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveals } from "@/components/Reveals";
import { brandGraph, ldJson, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = brandBySlug(slug);
  if (!b) return {};
  const hero = b.images[0];
  const w = hero.widths.includes(1600) ? 1600 : hero.widths[hero.widths.length - 1];
  return pageMeta({
    path: `/brands/${b.slug}`,
    title: `${b.name} — ${b.sector}`,
    description: `${b.summary} A ${site.name} brand.`,
    image: { url: imageSrc(hero, 1600), alt: hero.alt, width: w, height: Math.round((w * hero.h) / hero.w) },
  });
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = brandBySlug(slug);
  if (!b) notFound();
  const i = brands.indexOf(b);
  const next = brands[(i + 1) % brands.length];
  const caps = capabilities.filter((c) => b.capabilities.includes(c.id));
  const style = { "--b-world": b.palette.world, "--b-ink": b.palette.ink, "--b-accent": b.palette.accent } as CSSProperties;
  const gallery = b.images.slice(1);

  return (
    <article className={`brand-page brand-page--${b.palette.theme}`} style={style}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(brandGraph(b)) }} />
      <Reveals />
      <style>{`:root{--hdr-light:${b.palette.world};--hdr-dark:${b.palette.world}}`}</style>
      <header className="bp-hero" data-header-theme={b.palette.theme}>
        <div className="wrap bp-hero__grid">
          <div className="bp-hero__text">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Patrons Group</Link>
              <span aria-hidden>/</span>
              <Link href="/brands">Brands</Link>
              <span aria-hidden>/</span>
              <span aria-current="page">{b.index}</span>
            </nav>
            <p className="bp-sector">{b.sector}</p>
            <h1 className="bp-name">
              <Wordmark brand={b} />
            </h1>
            <p className="bp-tagline">{b.tagline}</p>
            <p className="bp-summary">{b.summary}</p>
            <div className="bp-actions">
              <a href="#enquire" className="btn btn--solid">
                Enquire with {b.name} <span aria-hidden>→</span>
              </a>
              {b.website && (
                <a href={b.website} className="btn btn--ghost" target="_blank" rel="noopener noreferrer">
                  Visit website <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </div>
          <figure className="bp-hero__media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc(b.images[0], 1600)} srcSet={imageSrcSet(b.images[0])} sizes="(min-width: 900px) 48vw, 100vw" alt={b.images[0].alt} fetchPriority="high" />
          </figure>
        </div>
        <p className="bp-group">
          <span className="dot" /> A {site.name} brand
        </p>
      </header>

      <section className="bp-section wrap">
        <div className="bp-split">
          <h2 className="bp-h2" data-reveal>
            What {b.name} does
          </h2>
          <ol className="bp-offer">
            {b.offerings.map((o, k) => (
              <li key={o} data-reveal style={{ "--i": k } as CSSProperties}>
                <span className="n">{String(k + 1).padStart(2, "0")}</span>
                <span>{o}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="bp-split bp-split--meta">
          <h2 className="bp-h2" data-reveal>
            Who it serves
          </h2>
          <div data-reveal>
            <p className="bp-lead">{b.audience}</p>
            {caps.length > 0 && (
              <ul className="bp-caps">
                {caps.map((c) => (
                  <li key={c.id}>
                    <strong>{c.title}</strong> — {c.body}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="bp-gallery wrap" aria-label={`${b.name} in pictures`}>
        {gallery.map((g, k) => (
          <figure key={g.base} className={`bp-shot bp-shot--${k % 5}`} data-reveal style={{ "--i": k % 3 } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc(g, 800)} srcSet={imageSrcSet(g)} sizes="(min-width: 900px) 33vw, 50vw" alt={g.alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </section>

      <section className="bp-section wrap">
        <div className="bp-split">
          <h2 className="bp-h2" data-reveal>
            Where it&apos;s heading
          </h2>
          <p className="bp-lead" data-reveal>
            {b.outlook}
          </p>
        </div>
      </section>

      <section id="enquire" className="bp-enquire" data-header-theme={b.palette.theme}>
        <div className="wrap bp-enquire__grid">
          <div>
            <p className="bp-sector">Enquiries</p>
            <h2 className="bp-enquire__title">
              Talk to the <Wordmark brand={b} /> team.
            </h2>
            <p className="bp-lead">Your message goes directly to {b.name} — not a general inbox.</p>
          </div>
          <div className="contact__form">
            <EnquiryForm initialRoute={b.slug} compact />
          </div>
        </div>
      </section>

      <Link href={`/brands/${next.slug}`} className="bp-next" style={{ "--n-world": next.palette.world, "--n-ink": next.palette.ink } as CSSProperties}>
        <div className="wrap bp-next__inner">
          <span className="bp-next__k">Next brand · {next.index}</span>
          <span className="bp-next__name">
            <Wordmark brand={next} />
          </span>
          <span className="bp-next__sector">{next.sector} →</span>
        </div>
      </Link>
    </article>
  );
}
