import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * What is wrong with a field, under it, with the drawn cross so that it is not
 * told by position alone. Point the field at `id` with `aria-describedby`.
 * The region stays mounted when empty, or the first message is not announced.
 */
export function FieldError({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} role="alert" className={cn("mt-2 flex items-baseline gap-2 font-semibold empty:mt-0", className)}>
      {children ? (
        <>
          <svg width="12" height="12" viewBox="0 0 28 28" aria-hidden="true" className="shrink-0">
            <path d="M5.5 5.5L22.5 22.5M22.5 5.5L5.5 22.5" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
          <span className="min-w-0">{children}</span>
        </>
      ) : null}
    </p>
  );
}
