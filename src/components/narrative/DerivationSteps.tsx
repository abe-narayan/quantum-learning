import { Children, isValidElement, type ReactNode } from "react";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns } from "@/components/problems/renderProblemMath";

/**
 * One line of a derivation. A string `annotation` is typeset like prose, with
 * its math between `$` signs.
 */
export function DerivationStep({ annotation, children }: { annotation?: ReactNode; children: ReactNode }) {
  return (
    <li>
      {/* The number comes from a CSS counter that runs through the lesson. */}
      <span aria-hidden="true" className="dv-n" />
      <div className="dv-math">{children}</div>
      {annotation ? (
        <p className="dv-why">
          <span className="sr-only">Reason: </span>
          {typeof annotation === "string" ? (
            <RenderedScrollableMathText runs={renderMathRuns(annotation)} />
          ) : (
            annotation
          )}
        </p>
      ) : null}
    </li>
  );
}

/**
 * A numbered derivation. The reason for each line sits beside it where there is
 * room and under it where there is not.
 */
export function DerivationSteps({ children }: { children: ReactNode }) {
  const items = Children.toArray(children)
    .filter(isValidElement)
    .map((child) =>
      // A line of prose between two steps stays where the author put it,
      // unnumbered.
      child.type === DerivationStep ? child : <li key={child.key}>{child}</li>
    );

  // The explicit role keeps the list semantics that WebKit drops from a list
  // without markers.
  return (
    <ol role="list" className="dv not-prose">
      {items}
    </ol>
  );
}
