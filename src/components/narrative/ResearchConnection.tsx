import type { ReactNode } from "react";

/** A published result, with its citation. Further papers go in `more`, one link each. */
export function ResearchConnection({
  title,
  source,
  url,
  more = [],
  children,
}: {
  title: string;
  source: string;
  url?: string;
  more?: { source: string; url: string }[];
  children: ReactNode;
}) {
  return (
    <div className="note">
      <p>In research</p>
      <p>
        <strong>{title}</strong>
      </p>
      {children}
      {[{ source, url }, ...more].map((paper) => (
        <p key={paper.source} className="note-source">
          {paper.url ? (
            <a href={paper.url} target="_blank" rel="noopener noreferrer">
              {paper.source}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            paper.source
          )}
        </p>
      ))}
    </div>
  );
}
