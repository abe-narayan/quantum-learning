import type { ReactNode } from "react";

/** A definition, set between two rules. `TheoremBox` is its sibling. */
export function DefinitionBox({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="stm">
      <p className="stm-head">
        Definition
        {title ? <span>{title}</span> : null}
      </p>
      {children}
    </div>
  );
}
