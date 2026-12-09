import type { Metadata } from "next";
import { BrandIndex } from "@/components/home/BrandIndex";
import { SectionHead } from "@/components/SectionHead";
import { Reveals } from "@/components/Reveals";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Our brands",
  description: `The seven specialised brands of ${site.name}: Patro Pack, Patro Build, Patro Forms, Stockeom, Inoorah, Propannet and Kashmirah.`,
  alternates: { canonical: "/brands" },
};

export default function BrandsPage() {
  return (
    <section className="section page-top">
      <Reveals />
      <div className="wrap">
        <SectionHead n="—" label="Brand directory" title={<>Seven independent brands, one group.</>}>
          <p>Every business keeps its own identity, customers and enquiry route. Open a brand to learn more or to contact its team.</p>
        </SectionHead>
        <BrandIndex />
      </div>
    </section>
  );
}
