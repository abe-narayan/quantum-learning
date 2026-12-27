import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { cn } from "@/lib/utils";

export type PipelineStep = {
  /** Words. Write a variable as `<var>` and program code as `<code>`. */
  label: ReactNode;
  detail?: ReactNode;
  /** Sets the label of this step in bold. */
  highlight?: boolean;
};

/**
 * The steps of a procedure as a numbered, ruled list: a compilation flow, a
 * classical and quantum loop, a gate sequence read in order.
 */
export function PipelineDiagram({
  steps,
  ariaLabel,
  loop = false,
}: {
  steps: PipelineStep[];
  ariaLabel: string;
  loop?: boolean;
}) {
  return (
    <Figure className="not-prose @container max-w-measure">
      <ol
        aria-label={ariaLabel}
        className="border-y border-ink font-sans text-t2 [&_code]:font-mono [&_code]:text-[max(16px,0.86em)] [&_var]:font-serif [&_var]:text-[1.08em]"
      >
        {steps.map((step, i) => (
          <li
            key={i}
            className="grid grid-cols-[1.5rem_1fr] gap-x-3 border-t border-rule py-2 leading-snug first:border-t-0 @xl:grid-cols-[1.5rem_17rem_1fr]"
          >
            <span aria-hidden className="font-semibold">
              {i + 1}
            </span>
            <span className={cn(step.highlight && "font-semibold")}>{step.label}</span>
            {step.detail && (
              <span className="col-start-2 min-w-0 break-words font-serif @xl:col-start-auto">{step.detail}</span>
            )}
          </li>
        ))}
      </ol>
      {loop && <p className="mt-2 font-sans text-t1">Repeat from step 1.</p>}
    </Figure>
  );
}
