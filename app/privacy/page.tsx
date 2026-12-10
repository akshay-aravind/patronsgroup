import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/privacy",
  title: "Privacy notice",
  description: `How ${site.name} and its brands handle the information you share through this website, including enquiries and analytics.`,
});

export default function PrivacyPage() {
  return (
    <section className="section page-top prose-page">
      <div className="wrap prose">
        <p className="section-label">
          <span className="n">—</span>
          <span className="rule" />
          <span>Privacy</span>
        </p>
        <h1 className="section-title">Privacy notice</h1>
        <p className="lead">
          This notice explains how {site.name} and its brands use the information you share through this website. It should be
          reviewed by the group before publication.
        </p>
        <h2>What we collect</h2>
        <p>
          When you send an enquiry we receive the details you enter — your name, company, email address, phone number and message —
          and which business you asked to reach.
        </p>
        <h2>How we use it</h2>
        <p>
          We use these details only to respond to your enquiry and to continue the conversation you started. Your enquiry is passed to
          the group business you selected. Enquiries are delivered to us by email through Web3Forms, a form delivery service. We do
          not sell your information.
        </p>
        <h2>Analytics</h2>
        <p>
          If analytics are enabled, we use Google Analytics to understand how the website is used, with IP anonymisation switched on.
          This information is aggregated and does not identify you.
        </p>
        <h2>How long we keep it</h2>
        <p>We keep enquiry details for as long as needed to handle the enquiry and any business relationship that follows.</p>
        <h2>Your choices</h2>
        <p>
          You can ask to see, correct or delete the information we hold about you by contacting us on {site.contact.phone}
          {site.contact.email ? ` or ${site.contact.email}` : ""}.
        </p>
      </div>
    </section>
  );
}
