import { Fragment, type ReactNode } from "react";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns } from "@/components/problems/renderProblemMath";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";

export type EquationTerm = {
  id: string;
  /** `"$\\hat H$"`, typeset as the equation is. In the lesson's JavaScript
   *  string a TeX backslash is written twice (`mdxHazards.test.ts`). */
  symbol: string;
  /** What the symbol stands for, with any math between `$` signs. */
  gloss: string;
};

/**
 * An equation with a "where" list under it that says what each symbol is.
 *
 * ```mdx
 * <EquationReveal terms={[{ id: "H", symbol: "$\\hat H$", gloss: "The Hamiltonian." }]}>
 *
 * $$
 * \hat{H}\psi = E\psi
 * $$
 *
 * </EquationReveal>
 * ```
 */
export function EquationReveal({ terms, children }: { terms: EquationTerm[]; children: ReactNode }) {
  return (
    <div className="eq-where">
      {children}
      {terms.length > 0 ? (
        <>
          <p>where</p>
          <dl>
            {terms.map((term) => (
              <Fragment key={term.id}>
                <dt>
                  <RenderedScrollableMathText runs={renderMathRuns(term.symbol)} />
                </dt>
                <dd>
                  <RenderedScrollableMathText runs={renderMathRuns(curlQuotes(term.gloss))} />
                </dd>
              </Fragment>
            ))}
          </dl>
        </>
      ) : null}
    </div>
  );
}
