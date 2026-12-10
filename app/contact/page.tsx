import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SectionHead } from "@/components/SectionHead";
import { Reveals } from "@/components/Reveals";
import { brands } from "@/content/brands";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/contact",
  title: "Contact",
  description: `Contact ${site.name} in ${site.contact.city}, ${site.contact.country}, or send an enquiry straight to any of its seven brands. Call ${site.contact.phone} or WhatsApp us.`,
});

export default function ContactPage() {
  return (
    <section className="section page-top contact">
      <Reveals />
      <div className="wrap contact__grid">
        <div>
          <SectionHead as="h1" n="—" label="Contact" title={<>Connect with the right business.</>}>
            <p>Choose who you&apos;d like to reach and your message goes straight to that team.</p>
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
          <div className="contact__brands" data-reveal>
            <p className="f-label">Brand enquiry routes</p>
            <ul>
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/contact?brand=${b.slug}`} scroll={false}>
                    <span className="dot" style={{ background: b.palette.accent }} />
                    <span>{b.name}</span>
                    <span className="muted">{b.sector}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="contact__form" data-reveal>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
