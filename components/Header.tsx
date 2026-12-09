"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/content/site";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // pick light/dark text from whatever sits under the header; hide on scroll down
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const check = () => {
      raf = 0;
      const h = ref.current?.offsetHeight ?? 70;
      const el = (document.elementsFromPoint(window.innerWidth / 2, h / 2 + 1) as HTMLElement[]).find((n) => !ref.current?.contains(n)) ?? null;
      let t: "light" | "dark" = "light";
      const marked = el?.closest<HTMLElement>("[data-header-theme]");
      if (marked) t = (marked.dataset.headerTheme as "light" | "dark") || "light";
      if (document.documentElement.dataset.heroTheme === "dark" && el?.closest(".universe")) t = "dark";
      setTheme(t);
      const y = window.scrollY;
      const inUniverse = !!el?.closest(".universe");
      setHidden(!inUniverse && y > 400 && y > lastY + 2);
      setSolid(!inUniverse && y > 8);
      if (Math.abs(y - lastY) > 2) lastY = y;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", on, { passive: true });
    const t = window.setInterval(on, 600); // catches hero colour changes that happen without scrolling
    return () => {
      window.removeEventListener("scroll", on);
      window.clearInterval(t);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <header ref={ref} className={`site-header theme-${open ? "dark" : theme} ${hidden && !open ? "is-hidden" : ""} ${open ? "is-open" : ""} ${solid && !open ? "is-solid" : ""}`}>
      <div className="site-header__inner">
        <Link href="/" className="site-header__logo" aria-label="Patrons Group International — home">
          <Logo />
        </Link>
        <nav className="site-nav" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__end">
          <Link href="/contact" className="btn btn--pill">
            Contact
          </Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <i />
            <i />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className="mobile-menu" inert={!open}>
        <nav aria-label="Mobile">
          {[...nav, { href: "/contact", label: "Contact" }].map((n, i) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} style={{ transitionDelay: `${open ? 0.08 + i * 0.05 : 0}s` }}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
