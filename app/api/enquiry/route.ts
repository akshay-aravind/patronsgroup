import { NextResponse } from "next/server";
import { brands } from "@/content/brands";
import { site } from "@/content/site";

/**
 * Enquiry routing. Each enquiry goes to the team that owns it:
 *   ENQUIRY_TO_<SLUG>  e.g. ENQUIRY_TO_PATRO_PACK=sales@…   (falls back to the brand's enquiryEmail)
 *   ENQUIRY_TO_PARTNERSHIP, ENQUIRY_TO_GROUP                 (group-level routes)
 * Mail is sent through Resend when RESEND_API_KEY and ENQUIRY_FROM are set; until then
 * the endpoint answers 503 and the form shows direct contact details instead.
 */

const MAX = { name: 120, company: 160, email: 200, phone: 40, message: 4000 };
const recent = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 5;
}

function recipientFor(route: string) {
  const key = `ENQUIRY_TO_${route.toUpperCase().replace(/-/g, "_")}`;
  const brand = brands.find((b) => b.slug === route);
  return process.env[key] || brand?.enquiryEmail || process.env.ENQUIRY_TO_GROUP || site.contact.email || null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const str = (k: keyof typeof MAX) => String(body[k] ?? "").trim().slice(0, MAX[k]);
  const route = String(body.route ?? "group");
  const validRoute = route === "group" || route === "partnership" || brands.some((b) => b.slug === route);
  const data = { name: str("name"), company: str("company"), email: str("email"), phone: str("phone"), message: str("message") };

  if (body.website) return NextResponse.json({ ok: true }); // honeypot: pretend success
  if (!validRoute) return NextResponse.json({ error: "Please choose who you'd like to reach." }, { status: 400 });
  if (!data.name || !data.message) return NextResponse.json({ error: "Please add your name and a message." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!body.consent) return NextResponse.json({ error: "Please confirm you agree to be contacted." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many enquiries — please try again in a few minutes." }, { status: 429 });

  const to = recipientFor(route);
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM;
  if (!to || !key || !from) {
    return NextResponse.json({ error: "Enquiries are not configured yet.", email: to }, { status: 503 });
  }

  const label = brands.find((b) => b.slug === route)?.name || (route === "partnership" ? "Partnership" : "Group");
  const rows = Object.entries(data)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#667"><b>${k}</b></td><td>${esc(v || "—").replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: `[${label}] Website enquiry from ${data.name}${data.company ? ` — ${data.company}` : ""}`,
      html: `<p>New enquiry via the ${esc(site.name)} website, routed to <b>${esc(label)}</b>.</p><table>${rows}</table>`,
    }),
  });
  if (!res.ok) return NextResponse.json({ error: "We couldn't send your enquiry just now. Please try again or contact us directly." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
