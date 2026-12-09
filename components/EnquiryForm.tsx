"use client";

import { Suspense, useEffect, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { brands } from "@/content/brands";
import { site } from "@/content/site";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; to: string } | { kind: "fallback"; to: string; email: string | null } | { kind: "error"; message: string };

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

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ kind: "sent", to: routeLabel });
        form.reset();
        setRoute(route);
      } else if (res.status === 503) {
        setStatus({ kind: "fallback", to: routeLabel, email: json.email ?? null });
      } else {
        setStatus({ kind: "error", message: json.error || "Something went wrong. Please try again." });
      }
    } catch {
      setStatus({ kind: "error", message: "We couldn't reach the server. Please check your connection and try again." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="form-done" role="status">
        <p className="form-done__title">Thank you — your enquiry is on its way to {status.to}.</p>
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
          Your message goes straight to <strong>{routeLabel}</strong>.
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
      <div className="hp" aria-hidden>
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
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
        {status.kind === "error" && (
          <p className="form-msg form-msg--error" role="alert">
            {status.message}
          </p>
        )}
        {status.kind === "fallback" && (
          <div className="form-msg" role="alert">
            Online enquiries aren&apos;t switched on yet. Please reach {status.to} directly:{" "}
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
