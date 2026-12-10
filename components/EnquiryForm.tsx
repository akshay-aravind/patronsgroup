"use client";

import { Suspense, useEffect, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { brands } from "@/content/brands";
import { forms, site } from "@/content/site";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; to: string } | { kind: "failed"; to: string; message: string; email: string | null };

export const ROUTES = [
  { value: "group", label: "Patrons Group International — general" },
  { value: "partnership", label: "Partnership — suppliers, manufacturers, distributors" },
  ...brands.map((b) => ({ value: b.slug, label: `${b.name} — ${b.sector}` })),
];

type Props = { initialRoute?: string; compact?: boolean };

export function EnquiryForm(props: Props) {
  return (
    <Suspense fallback={<Form {...props} />}>
      <FormWithParams {...props} />
    </Suspense>
  );
}

function FormWithParams(props: Props) {
  const params = useSearchParams();
  return <Form {...props} brandParam={params.get("brand")} typeParam={params.get("type")} />;
}

function Form({ initialRoute = "group", compact = false, brandParam = null, typeParam = null }: Props & { brandParam?: string | null; typeParam?: string | null }) {
  const id = useId();
  const [route, setRoute] = useState(initialRoute);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // pick up ?brand=… or ?type=partnership from the URL
  useEffect(() => {
    if (brandParam && brands.some((x) => x.slug === brandParam)) setRoute(brandParam);
    else if (typeParam === "partnership") setRoute("partnership");
  }, [brandParam, typeParam]);

  const brand = brands.find((b) => b.slug === route);
  const routeLabel = brand ? `the ${brand.name} team` : route === "partnership" ? "our partnerships team" : "the group office";
  // the business named in the email's subject line, so the inbox can be sorted at a glance
  const subjectLabel = brand?.name ?? (route === "partnership" ? "Partnership" : "Patrons Group");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = new FormData(form);
    const get = (k: string) => String(input.get(k) ?? "").trim();
    // a bot filled the hidden field: act as if it worked and send nothing
    if (input.get("botcheck")) {
      setStatus({ kind: "sent", to: routeLabel });
      return;
    }
    const name = get("name");
    const company = get("company");
    const body = new FormData();
    body.append("access_key", forms.brandKeys[route] ?? forms.key);
    body.append("subject", `[${subjectLabel}] Website enquiry from ${name}${company ? ` — ${company}` : ""}`);
    body.append("from_name", `${site.shortName} website`);
    body.append("Enquiry for", ROUTES.find((r) => r.value === route)?.label ?? subjectLabel);
    body.append("name", name);
    body.append("email", get("email"));
    body.append("company", company || "—");
    body.append("phone", get("phone") || "—");
    body.append("message", get("message"));
    body.append("Page", window.location.href);
    body.append("Consent", "Agreed to be contacted (privacy notice)");

    setStatus({ kind: "sending" });
    const failed = (message: string) => setStatus({ kind: "failed", to: routeLabel, message, email: brand?.enquiryEmail ?? site.contact.email });
    try {
      const res = await fetch(forms.endpoint, { method: "POST", headers: { Accept: "application/json" }, body });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (res.ok && json.success) {
        setStatus({ kind: "sent", to: routeLabel });
        form.reset();
        setRoute(route);
      } else {
        failed("We couldn't send your enquiry just now.");
      }
    } catch {
      failed("We couldn't reach our mail service — please check your connection.");
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="form-done" role="status">
        <p className="form-done__title">Thank you — your enquiry for {status.to} has been sent.</p>
        <p>We reply to every enquiry, usually within one working day.</p>
        <button type="button" className="btn btn--ghost" onClick={() => setStatus({ kind: "idle" })}>
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form className={`enquiry ${compact ? "enquiry--compact" : ""}`} onSubmit={onSubmit} noValidate={false}>
      <div className="field field--full">
        <label htmlFor={`${id}-route`}>Who would you like to reach?</label>
        <div className="select">
          <select id={`${id}-route`} name="route" value={route} onChange={(e) => setRoute(e.target.value)}>
            {ROUTES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <p className="field__hint">
          Your enquiry is marked for <strong>{routeLabel}</strong>.
        </p>
      </div>
      <div className="field">
        <label htmlFor={`${id}-name`}>Full name</label>
        <input id={`${id}-name`} name="name" required autoComplete="name" maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={160} />
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`}>Email</label>
        <input id={`${id}-email`} name="email" type="email" required autoComplete="email" maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor={`${id}-phone`}>Phone / WhatsApp</label>
        <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </div>
      <div className="field field--full">
        <label htmlFor={`${id}-message`}>How can we help?</label>
        <textarea id={`${id}-message`} name="message" required rows={compact ? 4 : 5} maxLength={4000} />
      </div>
      {/* spam trap: hidden from people, ticked by bots (Web3Forms also rejects it server-side) */}
      <div className="hp" aria-hidden>
        <label htmlFor={`${id}-botcheck`}>Leave this unticked</label>
        <input id={`${id}-botcheck`} type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field field--full field--consent">
        <label className="check">
          <input type="checkbox" name="consent" required />
          <span>
            I agree that Patrons Group International may use these details to respond to my enquiry, as described in the{" "}
            <a href="/privacy">privacy notice</a>.
          </span>
        </label>
      </div>
      <div className="enquiry__foot">
        <button type="submit" className="btn btn--solid" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send enquiry"} <span aria-hidden>→</span>
        </button>
        {status.kind === "failed" && (
          <div className="form-msg form-msg--error" role="alert">
            {status.message} Please try again, or reach {status.to} directly:{" "}
            <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            {" · "}
            <a href={site.contact.phoneHref}>{site.contact.phone}</a>
            {status.email && (
              <>
                {" · "}
                <a href={`mailto:${status.email}`}>{status.email}</a>
              </>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
