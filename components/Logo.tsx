import { useId } from "react";
import { P_MARK_BOX, P_MARK_COPPER, P_MARK_PATHS } from "./pMark";

/** Group mark: the faceted copper "P" shared with Patro Pack. */
export function LogoMark({ size = 30 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${P_MARK_BOX} ${P_MARK_BOX}`} fill="none" aria-hidden className="logo-mark">
      <defs>
        <linearGradient id={`pm-${id}`} x1="48" y1="2" x2="12" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P_MARK_COPPER.from} />
          <stop offset="0.5" stopColor={P_MARK_COPPER.mid} />
          <stop offset="1" stopColor={P_MARK_COPPER.to} />
        </linearGradient>
      </defs>
      {P_MARK_PATHS.map((d) => (
        <path key={d} d={d} fill={`url(#pm-${id})`} />
      ))}
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-type">
        <span className="logo-type__main">Patrons</span>
        <span className="logo-type__sub">Group International</span>
      </span>
    </span>
  );
}
