export function SectionHead({ n, label, title, children, id }: { n: string; label: string; title: React.ReactNode; children?: React.ReactNode; id?: string }) {
  return (
    <header className="section-head" data-reveal>
      <p className="section-label">
        <span className="n">{n}</span>
        <span className="rule" />
        <span>{label}</span>
      </p>
      <h2 className="section-title" id={id}>
        {title}
      </h2>
      {children && <div className="section-intro">{children}</div>}
    </header>
  );
}
