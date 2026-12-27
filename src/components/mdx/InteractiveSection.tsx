import type { ReactNode } from "react";
import { RenderedMathText, RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns } from "@/components/problems/renderProblemMath";
import { glueUnicodeMath } from "@/lib/math/glue.mjs";

/**
 * A simulator or interactive drawing inside a lesson, with what it shows and
 * what to try. The embed draws its own frame, or none. Above a simulator the
 * text reads as prose, because the frame has its own sentence and units under
 * it; under a drawing it is the caption (globals.css). The MDX pipeline does not
 * read props, so `$...$` in the title and description is typeset here.
 *
 * ```mdx
 * <InteractiveSection title="Watch the packet spread" description="Raise the spread in momentum.">
 *   <LazyWavePacketSimulator />
 * </InteractiveSection>
 * ```
 */
export function InteractiveSection({
  title,
  description,
  children,
}: {
  title?: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <figure className="interactive not-prose">
      <figcaption>
        {title ? (
          <b>
            <RenderedMathText runs={typeset(/[.?!]$/.test(title) ? title : `${title}.`)} />
          </b>
        ) : null}{" "}
        <RenderedScrollableMathText runs={typeset(description)} />
      </figcaption>
      {children}
    </figure>
  );
}

function typeset(text: string) {
  // Split first: the glue must not reach TeX.
  return renderMathRuns(text).map((run) => ("text" in run ? { text: glueUnicodeMath(run.text) } : run));
}
