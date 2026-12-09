"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { brands, imageSrc } from "@/content/brands";
import { Wordmark } from "@/components/Wordmark";

/** The portfolio as an index: hover a row and that brand's photograph follows the cursor. */
export function BrandIndex() {
  const listRef = useRef<HTMLOListElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const list = listRef.current;
    const float = floatRef.current;
    if (!list || !float) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const move = (e: PointerEvent) => {
      const r = list.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      float.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${(tx - x) * 0.03}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    list.addEventListener("pointermove", move);
    return () => {
      list.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="brand-index">
      <ol ref={listRef} onPointerLeave={() => setActive(-1)}>
        {brands.map((b, i) => (
          <li key={b.slug} data-reveal style={{ "--i": i, "--accent": b.palette.accent, "--world": b.palette.world } as CSSProperties}>
            <Link href={`/brands/${b.slug}`} className={`brand-row ${active === i ? "is-on" : ""}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(-1)}>
              <span className="brand-row__n">{b.index}</span>
              <span className="brand-row__name">
                <Wordmark brand={b} />
              </span>
              <span className="brand-row__sector">{b.sector}</span>
              <span className="brand-row__tag">{b.tagline}</span>
              <span className="brand-row__thumb" aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc(b.images[0], 800)} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="brand-row__go" aria-hidden>
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div ref={floatRef} className={`brand-float ${active >= 0 ? "is-on" : ""}`} aria-hidden>
        {brands.map((b, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={b.slug} src={imageSrc(b.images[0], 800)} alt="" className={active === i ? "is-on" : ""} loading="lazy" decoding="async" />
        ))}
      </div>
    </div>
  );
}
