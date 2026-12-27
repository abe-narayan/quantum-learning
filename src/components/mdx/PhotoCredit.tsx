export type PhotoCreditProps = {
  /** The work's title, as its source page gives it. Licences up to CC 3.0 require it. */
  title?: string;
  /** Who made it, in the source page's own words. */
  credit: string;
  /** The page the picture came from. */
  creditUrl?: string;
  license: string;
  /** The licence's own text, or the source's usage notice. */
  licenseUrl?: string;
  /** What we changed, for example "resized". CC licences require this to be said. */
  changes?: string;
};

function External({ href, children }: { href: string; children: React.ReactNode }) {
  // A link to our own page (the LANL notice) stays in this tab.
  if (href.startsWith("/")) return <a href={href}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** The line under a photograph: title, author, licence and what was changed. */
export function PhotoCredit({ title, credit, creditUrl, license, licenseUrl, changes }: PhotoCreditProps) {
  const name = title ? `\u201C${title}\u201D` : credit;
  return (
    <p className="photo-credit">
      Image: {creditUrl ? <External href={creditUrl}>{name}</External> : name}
      {title ? `, ${credit}` : null}, {licenseUrl ? <External href={licenseUrl}>{license}</External> : license}
      {changes ? `, ${changes}` : null}.
    </p>
  );
}
