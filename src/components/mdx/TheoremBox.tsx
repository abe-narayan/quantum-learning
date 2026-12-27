import type { ReactNode } from "react";

/** Whether the lesson proves the theorem or takes it from elsewhere. */
const PROVENANCE = {
  cited: "Cited, not derived here",
  derived: "Derived here",
  partly: "Partly derived; the rest cited",
};

/** Hypotheses or remarks inside a `TheoremBox`, set upright so that only the
 *  statement is in italic. */
export function TheoremNote({ children }: { children: ReactNode }) {
  return <div className="stm-note">{children}</div>;
}

/** A theorem, set between two rules, its statement in italic. */
export function TheoremBox({
  title,
  provenance,
  children,
}: {
  title?: string;
  provenance?: keyof typeof PROVENANCE;
  children: ReactNode;
}) {
  return (
    <div className="stm stm-theorem">
      <p className="stm-head">
        Theorem
        {title ? <span>{title}</span> : null}
        {provenance ? <span className="stm-by">{PROVENANCE[provenance]}</span> : null}
      </p>
      {children}
    </div>
  );
}
