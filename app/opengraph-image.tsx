import { ImageResponse } from "next/og";
import { brands } from "@/content/brands";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card for links to the group site (brand pages use their own photograph instead). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F5F3EE", color: "#14283D", padding: 72, fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 72, height: 72, borderRadius: 16, background: "#14283D", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="46" height="46" viewBox="0 0 64 64">
              <path d="M14.5 10 27.5 1 46.5 11V32L30.5 41V19Z" fill="#E2AB71" />
              <path d="M13.5 34 28.5 25V50L13.5 59Z" fill="#E2AB71" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 34, letterSpacing: 6, textTransform: "uppercase", fontFamily: "sans-serif" }}>{site.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1.02, letterSpacing: -2 }}>
          <div>One Group.</div>
          <div>Diverse Businesses.</div>
          <div style={{ color: "#B9783F", fontStyle: "italic" }}>Boundless Possibilities.</div>
        </div>
        <div style={{ display: "flex", fontSize: 19, letterSpacing: 2, textTransform: "uppercase", fontFamily: "sans-serif", borderTop: "1px solid #C9C3B6", paddingTop: 24, color: "#4A5866" }}>
          {brands.map((b) => b.name).join("  ·  ")}
        </div>
      </div>
    ),
    size,
  );
}
