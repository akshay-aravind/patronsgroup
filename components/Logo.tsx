/** Group mark + wordmark. A placeholder until the approved mother-brand logo is supplied. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden className="logo-mark">
      <circle cx="16" cy="16" r="14.25" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="6.4" ry="14.25" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2.2 16h27.6" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="26.2" cy="6.4" r="2.6" fill="var(--gold, #C6AE80)" />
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
