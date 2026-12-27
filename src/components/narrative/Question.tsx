import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A question for the reader to think about before reading on. There is nothing
 * to pick, so it has no white panel; for one, use `PredictBeforeReveal`.
 *
 * ```mdx
 * <Question>
 *   Does adding more error correction always help a noisy quantum computer?
 * </Question>
 * ```
 */
export function Question({ children, className }: { children: ReactNode; className?: string }) {
  return (
    // `div`, not `p`: MDX wraps a block of prose in its own `<p>`.
    <div
      className={cn(
        "not-prose my-8 max-w-measure space-y-4 text-balance font-sans text-t4 font-medium leading-tight",
        className,
      )}
    >
      {children}
    </div>
  );
}
