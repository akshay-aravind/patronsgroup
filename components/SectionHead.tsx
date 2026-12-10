export function SectionHead({
  n,
  label,
  title,
  children,
  id,
  as: Heading = "h2",
}: {
  n: string;
  label: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
  /** "h1" when the section head is the page's main heading (pages without a hero). */
  as?: "h1" | "h2";
}) {
  return (
    <header className="section-head" data-reveal>
      <p className="section-label">
        <span className="n">{n}</span>
        <span className="rule" />
        <span>{label}</span>
      </p>
      <Heading className="section-title" id={id}>
        {title}
      </Heading>
      {children && <div className="section-intro">{children}</div>}
    </header>
  );
}
