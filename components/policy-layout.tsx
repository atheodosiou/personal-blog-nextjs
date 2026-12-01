export function PolicyLayout({ title, intro, updated = "2026-11-01", children }: {
  title: string;
  intro: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="shell">
      <header className="page-intro"><h1>{title}</h1><p>{intro}</p></header>
      <article className="legal-content">
        <p className="legal-updated">Last updated: <time dateTime={updated}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(updated))}</time></p>
        {children}
      </article>
    </div>
  );
}
