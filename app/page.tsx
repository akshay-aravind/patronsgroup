import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { abs, ldJson, pageMeta } from "@/lib/seo";
import { Universe } from "@/components/universe/Universe";
import { BrandIndex } from "@/components/home/BrandIndex";
import { WorldMap } from "@/components/home/WorldMap";
import { SectionHead } from "@/components/SectionHead";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveals } from "@/components/Reveals";
import { brands, imageSrc, imageSrcSet } from "@/content/brands";
import { areas, capabilities, news, outlook, partnerTypes, principles, site, steps } from "@/content/site";

const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export const metadata: Metadata = pageMeta({
  path: "/",
  title: `${site.name} — ${site.tagline}`,
  description: `${site.description} Based in ${site.contact.city}, ${site.contact.country}.`,
  absoluteTitle: true,
});

export default function Home() {
  // The group's Organization and WebSite JSON-LD is emitted by the root layout; here, the brand list.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${site.name} brands`,
    itemListElement: brands.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: abs(`/brands/${b.slug}`) })),
  };

  return (
    <>
      <Reveals />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <Universe />

      {/* 02 — About the group */}
      <section id="group" className="section about">
        <div className="wrap">
          <SectionHead n="02" label="About the group" title={<>The digital headquarters of a diversified business group.</>} />
          <div className="about__grid">
            <p className="about__statement" data-reveal>
              Patrons Group International is the parent company behind seven specialised businesses. We give each of them the
              strength of a group — and the freedom to be <em className="serif">its own brand.</em>
            </p>
            <div className="about__body" data-reveal>
              <p>
                Our brands work across packaging, construction products, uniforms, stationery, fashion and B2B commerce. Each
                one keeps its own name, its own market and its own customers, while sharing the standards, relationships and
                long-term ambition of the group.
              </p>
              <p>We are building deliberately: launching every business properly, then growing the ones that are ready.</p>
            </div>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.n} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="steps__n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <dl className="facts" data-reveal>
            <div>
              <dt>Brands</dt>
              <dd>7</dd>
            </div>
            <div>
              <dt>Business areas</dt>
              <dd>3</dd>
            </div>
            <div>
              <dt>Capabilities</dt>
              <dd>4</dd>
            </div>
            <div>
              <dt>Group</dt>
              <dd>1</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 03 — Portfolio */}
      <section id="brands" className="section portfolio">
        <div className="wrap">
          <SectionHead n="03" label="Our business portfolio" title={<>Seven brands. Each with its own name, market and customers.</>}>
            <p>Independent businesses — not departments. Open any brand to see what it does and reach its team directly.</p>
          </SectionHead>
          <BrandIndex />
        </div>
      </section>

      {/* 04 — Industries */}
      <section id="industries" className="section industries">
        <div className="wrap">
          <SectionHead n="04" label="Explore our industries" title={<>Three business areas, one standard of work.</>} />
          <div className="areas">
            {areas.map((a, i) => {
              const inArea = brands.filter((b) => b.area === a.id);
              const pics = [1, 2, 3].flatMap((k) => inArea.map((b) => b.images[k])).slice(0, 3);
              return (
                <article key={a.id} className="area" data-reveal style={{ "--i": i } as CSSProperties}>
                  <div className="area__pics" aria-hidden>
                    {pics.map((p, k) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={k} src={imageSrc(p, 800)} alt="" loading="lazy" decoding="async" />
                    ))}
                  </div>
                  <p className="area__n">0{i + 1}</p>
                  <h3>{a.title}</h3>
                  <p className="area__body">{a.body}</p>
                  <ul className="chips">
                    {a.industries.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <ul className="area__brands">
                    {inArea.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/brands/${b.slug}`}>
                          <span className="dot" style={{ background: b.palette.accent }} />
                          {b.name}
                          <span aria-hidden>→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 05 — Approach */}
      <section id="approach" className="section approach">
        <div className="wrap">
          <SectionHead n="05" label="Our business approach" title={<>Four capabilities. Each brand uses the ones its market needs.</>} />
          <ol className="caps">
            {capabilities.map((c, i) => (
              <li key={c.id} className="cap" data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="cap__n">0{i + 1}</span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                <ul>
                  {brands
                    .filter((b) => b.capabilities.includes(c.id))
                    .map((b) => (
                      <li key={b.slug}>
                        <Link href={`/brands/${b.slug}`}>
                          <span className="dot" style={{ background: b.palette.accent }} />
                          {b.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 06 — Vision, mission & values */}
      <section id="vision" className="section principles" data-header-theme="dark">
        <div className="wrap">
          <SectionHead n="06" label="Vision, mission & values" title={<>What we are building, and how we intend to build it.</>} />
          <div className="vm">
            <div data-reveal>
              <p className="vm__k">Vision</p>
              <p className="vm__v">{principles.vision}</p>
            </div>
            <div data-reveal>
              <p className="vm__k">Mission</p>
              <p className="vm__v">{principles.mission}</p>
            </div>
          </div>
          <ol className="values">
            {principles.values.map((v, i) => (
              <li key={v.title} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="values__n">0{i + 1}</span>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 07 — Global outlook */}
      <section id="outlook" className="section outlook">
        <div className="wrap">
          <SectionHead n="07" label="Global business outlook" title={<>Rooted in the UAE. Built for international business.</>}>
            <p>
              The group is based in {outlook.base.city}, {outlook.base.country}. We add markets and platforms progressively — as each brand
              is ready for them.
            </p>
          </SectionHead>
          <div data-reveal>
            <WorldMap />
          </div>
          <ol className="stages">
            {outlook.stages.map((s, i) => (
              <li key={s.label} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="stages__k">{s.label}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 08 — Partnerships */}
      <section id="partnerships" className="section partners">
        <div className="wrap partners__grid">
          <div className="partners__text">
            <SectionHead n="08" label="Partnerships" title={<>Grow with the group.</>}>
              <p>
                We work with suppliers, manufacturers, distributors and strategic partners who share our standards. Tell us what you
                do — we&apos;ll connect you with the brands it matters to.
              </p>
            </SectionHead>
            <ul className="partner-types">
              {partnerTypes.map((p, i) => (
                <li key={p.title} data-reveal style={{ "--i": i } as CSSProperties}>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ul>
            <Link href="/contact?type=partnership" className="btn btn--solid" data-reveal>
              Propose a partnership <span aria-hidden>→</span>
            </Link>
          </div>
          <figure className="partners__media" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc(brands[5].images[1], 1600)} srcSet={imageSrcSet(brands[5].images[1])} sizes="(min-width: 900px) 45vw, 100vw" alt={brands[5].images[1].alt} loading="lazy" decoding="async" />
          </figure>
        </div>
      </section>

      {/* 09 — News */}
      <section id="news" className="section news">
        <div className="wrap">
          <SectionHead n="09" label="News & insights" title={<>From the group.</>} />
          <ul className="news__list">
            {news.map((n, i) => (
              <li key={n.slug} className="news-card" data-reveal style={{ "--i": i } as CSSProperties}>
                <p className="news-card__meta">
                  <span>{n.kind}</span>
                  <time dateTime={n.date}>{fmtDate(n.date)}</time>
                </p>
                <h3>{n.title}</h3>
                <p>{n.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 — Contact */}
      <section id="contact" className="section contact">
        <div className="wrap contact__grid">
          <div>
            <SectionHead n="10" label="Contact" title={<>Connect with the right business.</>}>
              <p>Choose a brand and your enquiry goes straight to its team. For anything else, the group office will help.</p>
            </SectionHead>
            <dl className="contact__details" data-reveal>
              <div>
                <dt>Group office</dt>
                <dd>
                  {site.contact.city}, {site.contact.country}
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={site.contact.phoneHref}>{site.contact.phone}</a>
                </dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer">
                    Message us
                  </a>
                </dd>
              </div>
              {site.contact.email && (
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
          <div className="contact__form" data-reveal>
            <EnquiryForm compact />
          </div>
        </div>
      </section>
    </>
  );
}
