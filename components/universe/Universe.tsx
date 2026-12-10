"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { brands, atlas, imageSrc, imageSrcSet } from "@/content/brands";
import { site } from "@/content/site";
import { scrollToTarget } from "@/lib/scroll";
import { Wordmark } from "@/components/Wordmark";
import type { UniverseEngine } from "./engine";

// Scroll choreography, in viewport heights: globe → one stop per brand → globe again.
const INTRO = 0.55;
const PER_BRAND = 0.9;
const OUTRO = 0.75;
const TOTAL = INTRO + PER_BRAND * brands.length + OUTRO;
const IVORY = "#F5F3EE";

type Phase = { dive: boolean; brand: number; outro: boolean };

export function Universe() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<UniverseEngine | null>(null);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>({ dive: false, brand: 0, outro: false });
  const [hover, setHover] = useState(-1);
  // phones and tablets: no hover, so the copy and the brand chip work by taps
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const sync = () => setTouch(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const [preview, setPreview] = useState(-1);
  const phaseRef = useRef(phase);

  // ---- engine lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const probe = document.createElement("canvas");
    const ok = !!probe.getContext("webgl2");
    setWebgl(ok);
    if (!ok) {
      setReady(true);
      return;
    }
    let disposed = false;
    let io: IntersectionObserver | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the banners on the globe are set in the same web fonts as the page's wordmarks
    const css = getComputedStyle(document.documentElement);
    const font = (v: string, fallback: string) => css.getPropertyValue(v).trim() || fallback;
    const fonts = {
      sans: font("--font-sans", "sans-serif"),
      grotesk: font("--font-grotesk", "sans-serif"),
      playfair: font("--font-playfair", "serif"),
      couture: font("--font-couture", "serif"),
    };
    import("./engine").then(({ UniverseEngine }) => {
      if (disposed) return;
      const engine = new UniverseEngine({
        canvas,
        baseBg: IVORY,
        reducedMotion,
        fonts,
        atlas: { size: atlas.size, lo: atlas.files.lo, hi: atlas.files.hi },
        brands: brands.map((b) => ({
          slug: b.slug,
          world: b.palette.world,
          heroSrc: imageSrc(b.images[0], 1600),
          heroAspect: b.images[0].w / b.images[0].h,
          heroRect: b.images[0].rect ?? [0, 0, 1, 1],
          photos: b.images.filter((i) => i.globe && i.rect).map((i) => ({ rect: i.rect!, shape: i.globe! })),
          tile: { name: b.name, index: b.index, sector: b.sector, wordmark: b.wordmark, palette: b.palette },
        })),
        onReady: () => {
          setReady(true);
          window.setTimeout(() => engine.playIntro(), 250);
        },
        onHover: (_tile, brand) => setHover(brand),
        onSelect: (brand) => goToBrand(brand),
      });
      engineRef.current = engine;
      if (process.env.NODE_ENV !== "production") (window as unknown as { __universe: unknown }).__universe = engine;
      engine.start();
      io = new IntersectionObserver(([entry]) => engine.setVisible(entry.isIntersecting), { rootMargin: "100px" });
      if (sectionRef.current) io.observe(sectionRef.current);
    });
    return () => {
      disposed = true;
      io?.disconnect();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- scroll → phase
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;
      const top = section.getBoundingClientRect().top;
      const scrollable = section.offsetHeight - stage.offsetHeight;
      const unit = scrollable / TOTAL; // px per viewport-height unit of choreography
      const y = -top / unit;
      let next: Phase;
      if (y < INTRO) next = { dive: false, brand: phaseRef.current.brand, outro: false };
      else if (y < INTRO + PER_BRAND * brands.length) next = { dive: true, outro: false, brand: Math.min(brands.length - 1, Math.floor((y - INTRO) / PER_BRAND)) };
      else next = { dive: false, brand: brands.length - 1, outro: true };
      const prev = phaseRef.current;
      if (prev.dive !== next.dive || prev.brand !== next.brand || prev.outro !== next.outro) {
        phaseRef.current = next;
        setPhase(next);
      }
      const inHero = top < 10 && top > -scrollable - 10;
      const dark = next.dive && brands[next.brand].palette.theme === "dark" && inHero;
      document.documentElement.dataset.heroTheme = dark ? "dark" : "light";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete document.documentElement.dataset.heroTheme;
    };
  }, []);

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.setFocusBrand(phase.brand);
    e.setDive(phase.dive ? 1 : 0);
    if (phase.dive) setPreview(-1);
  }, [phase, ready]);

  useEffect(() => {
    engineRef.current?.setPreviewBrand(preview);
  }, [preview]);

  const goToBrand = useCallback((i: number) => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const scrollable = section.offsetHeight - stage.offsetHeight;
    const unit = scrollable / TOTAL;
    const y = section.offsetTop + unit * (INTRO + (i + 0.35) * PER_BRAND);
    scrollToTarget(y, { immediate: true });
  }, []);

  // hover chip follows the pointer without re-rendering
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const move = (e: PointerEvent) => {
      const chip = chipRef.current;
      if (!chip) return;
      const r = stage.getBoundingClientRect();
      const w = chip.offsetWidth || 220;
      const h = chip.offsetHeight || 60;
      let x = e.clientX - r.left + 18;
      let y = e.clientY - r.top + 18;
      // a finger covers what is under it: show the chip above the tap, kept on screen
      if (e.pointerType !== "mouse") y = e.clientY - r.top - h - 28;
      x = Math.max(12, Math.min(x, r.width - w - 12));
      y = Math.max(12, Math.min(y, r.height - h - 12));
      chip.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", move);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", move);
    };
  }, []);

  const active = brands[phase.brand];
  const style = useMemo(
    () =>
      ({
        "--u-bg": phase.dive ? active.palette.world : IVORY,
        "--u-ink": phase.dive ? active.palette.ink : "#14283D",
        "--u-accent": phase.dive ? active.palette.accent : "#C6AE80",
        "--u-total": `${(TOTAL + 1) * 100}svh`,
      }) as CSSProperties,
    [phase, active],
  );
  const hovered = hover >= 0 ? brands[hover] : null;

  return (
    <section
      ref={sectionRef}
      id="top"
      className={`universe ${ready ? "is-ready" : ""} ${phase.dive ? "is-diving" : ""} ${phase.outro ? "is-outro" : ""} ${webgl === false ? "no-webgl" : ""} theme-${phase.dive ? active.palette.theme : "light"}`}
      style={style}
      aria-label="The Patrons Business Universe"
    >
      <div ref={stageRef} className="universe__stage">
        <canvas ref={canvasRef} className="universe__canvas" aria-hidden />

        {webgl === false && (
          <div className="universe__fallback" aria-hidden>
            {brands.flatMap((b) => b.images.slice(0, 4)).map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={imageSrc(img, 800)} alt="" loading="lazy" />
            ))}
          </div>
        )}

        {/* ---------- globe state ---------- */}
        <div className="universe__intro" inert={phase.dive || phase.outro}>
          <p className="u-eyebrow u-reveal" style={{ "--d": "0.1s" } as CSSProperties}>
            <span className="dot" /> The Patrons Business Universe
          </p>
          <h1 className="u-headline">
            <span className="u-line u-line--1">
              <span className="u-mask"><span className="u-reveal-up" style={{ "--d": "0.15s" } as CSSProperties}>One Group.</span></span>
            </span>
            <span className="u-line u-line--2">
              <span className="u-mask"><span className="u-reveal-up" style={{ "--d": "0.25s" } as CSSProperties}>Diverse Businesses.</span></span>
            </span>
            <span className="u-line u-line--3">
              <span className="u-mask"><span className="u-reveal-up" style={{ "--d": "0.35s" } as CSSProperties}>Boundless</span></span>
              <span className="u-mask"><span className="u-reveal-up serif" style={{ "--d": "0.45s" } as CSSProperties}>Possibilities.</span></span>
            </span>
          </h1>

          <div className="u-lede u-reveal" style={{ "--d": "0.6s" } as CSSProperties}>
            <p>
              Seven specialised brands across packaging, construction, uniforms, stationery, fashion and B2B
              commerce — each independent, all one group.
            </p>
            <div className="u-actions">
              <button type="button" className="btn btn--solid" onClick={() => goToBrand(0)}>
                Explore the brands <span aria-hidden>↓</span>
              </button>
              <span className="u-hint">{touch ? "Swipe to turn · Tap a card" : "Drag to turn · Click a card"}</span>
            </div>
          </div>

          <nav className="u-index u-reveal" style={{ "--d": "0.5s" } as CSSProperties} aria-label="Brands in the universe">
            <p className="u-index__label">Seven brands</p>
            <ol>
              {brands.map((b, i) => (
                <li key={b.slug}>
                  <button
                    type="button"
                    className={hover === i || preview === i ? "is-on" : ""}
                    onMouseEnter={() => setPreview(i)}
                    onMouseLeave={() => setPreview(-1)}
                    onFocus={() => setPreview(i)}
                    onBlur={() => setPreview(-1)}
                    onClick={() => goToBrand(i)}
                  >
                    <span className="n">{b.index}</span>
                    <span className="name">{b.name}</span>
                    <span className="sector">{b.sector}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="u-scroll u-reveal" style={{ "--d": "0.8s" } as CSSProperties} aria-hidden>
            <span>Scroll</span>
            <i />
          </div>
        </div>

        {/* ---------- after the last brand: the globe closes again ---------- */}
        <div className="universe__outro" aria-hidden={!phase.outro}>
          <p className="u-outro__k">Seven brands</p>
          <p className="u-outro__v">
            One <em className="serif">group.</em>
          </p>
        </div>

        {/* ---------- dive state: one panel per brand ---------- */}
        <div className="universe__dive" inert={!phase.dive}>
          {brands.map((b, i) => (
            <article key={b.slug} className={`u-brand ${phase.dive && phase.brand === i ? "is-active" : ""}`} aria-hidden={!(phase.dive && phase.brand === i)}>
              <p className="u-brand__meta">
                <span>{b.index}</span>
                <span className="bar" />
                <span>{String(brands.length).padStart(2, "0")}</span>
                <span className="sector">{b.sector}</span>
              </p>
              <h2 className="u-brand__name">
                <Wordmark brand={b} />
              </h2>
              <p className="u-brand__tagline">{b.tagline}</p>
              <p className="u-brand__summary">{b.summary}</p>
              <div className="u-brand__actions">
                <Link href={`/brands/${b.slug}`} className="btn btn--solid" tabIndex={phase.dive && phase.brand === i ? 0 : -1}>
                  Discover {b.name} <span aria-hidden>→</span>
                </Link>
                <Link href={`/contact?brand=${b.slug}`} className="btn btn--ghost" tabIndex={phase.dive && phase.brand === i ? 0 : -1}>
                  Enquire
                </Link>
              </div>
              {/* mobile: the hero photo as a plain image for crispness and SEO */}
              <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc(b.images[0], 1600)} srcSet={imageSrcSet(b.images[0])} alt={b.images[0].alt} />
              </noscript>
            </article>
          ))}

          <nav className="u-rail" aria-label="Jump to a brand">
            {brands.map((b, i) => (
              <button
                key={b.slug}
                type="button"
                className={phase.brand === i ? "is-on" : ""}
                onClick={() => goToBrand(i)}
                tabIndex={phase.dive ? 0 : -1}
                aria-current={phase.dive && phase.brand === i ? "true" : undefined}
              >
                <span className="n">{b.index}</span>
                <span className="name">{b.name}</span>
              </button>
            ))}
          </nav>

          <div className="u-progress" aria-hidden>
            <i style={{ transform: `scaleX(${(phase.brand + 1) / brands.length})` }} />
          </div>
          <a className="u-skip" href="#group" tabIndex={phase.dive ? 0 : -1}>
            Skip to the group <span aria-hidden>↓</span>
          </a>
        </div>

        <div ref={chipRef} className={`u-chip ${hovered && !phase.dive ? "is-on" : ""}`} aria-hidden>
          {hovered && (
            <>
              <span className="u-chip__dot" style={{ background: hovered.palette.accent }} />
              <span className="u-chip__name">{hovered.name}</span>
              <span className="u-chip__sector">{hovered.sector}</span>
              {touch && <span className="u-chip__cta">Tap again to open →</span>}
            </>
          )}
        </div>

        <div className={`u-loader ${ready ? "is-done" : ""}`} aria-hidden>
          <span className="u-loader__mark">{site.name}</span>
          <span className="u-loader__bar" />
        </div>
      </div>
    </section>
  );
}
