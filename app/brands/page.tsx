import type { Metadata } from "next";
import { BrandIndex } from "@/components/home/BrandIndex";
import { SectionHead } from "@/components/SectionHead";
import { Reveals } from "@/components/Reveals";
import { site } from "@/content/site";
import { brands } from "@/content/brands";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/brands",
  title: "Our brands",
  description: `The seven specialised brands of ${site.name}: ${brands.map((b) => b.name).join(", ").replace(/, ([^,]*)$/, " and $1")} — packaging, construction products, uniforms, stationery, fashion and B2B commerce.`,
});

export default function BrandsPage() {
  return (
    <section className="section page-top">
      <Reveals />
      <div className="wrap">
        <SectionHead as="h1" n="—" label="Brand directory" title={<>Seven independent brands, one group.</>}>
          <p>Every business keeps its own identity, customers and enquiry route. Open a brand to learn more or to contact its team.</p>
        </SectionHead>
        <BrandIndex />
      </div>
    </section>
  );
}
