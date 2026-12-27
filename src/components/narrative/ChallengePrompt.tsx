import type { ReactNode } from "react";
import { glueUnicodeMath } from "@/lib/math/glue.mjs";
import { cn } from "@/lib/utils";

/**
 * A task at the end of a lesson. `children` adds detail under the task.
 *
 * ```mdx
 * <ChallengePrompt prompt="Work out the ground-state energy for a well twice this wide.">
 *   You already have every piece you need from this lesson.
 * </ChallengePrompt>
 * ```
 */
export function ChallengePrompt({
  prompt,
  children,
  className,
}: {
  prompt: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "not-prose panel my-8 px-(--panel-pad) py-7 font-serif text-t3 leading-[1.5] text-pretty max-[700px]:py-5",
        className,
      )}
    >
      <p className="mb-1.5 font-sans text-t2 font-semibold">Challenge</p>
      <p className="max-w-measure">{typeof prompt === "string" ? glueUnicodeMath(prompt) : prompt}</p>
      {children ? <div className="mt-3 max-w-measure space-y-3">{children}</div> : null}
    </div>
  );
}
